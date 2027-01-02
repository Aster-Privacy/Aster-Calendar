//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the AGPLv3 as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// AGPLv3 for more details.
//
// You should have received a copy of the AGPLv3
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//
import { hexToBytes } from "@noble/hashes/utils.js";

import { address_receiver_key_sets } from "./address_identity_entry";
import { is_own_address_identity_key } from "./address_sender_identity";
import { base64_to_array } from "./base64";
import {
  DoubleRatchet,
  type EncryptedMessage,
  type SerializedState,
} from "./double_ratchet";
import { type EncryptedVault } from "./key_manager";
import { type RatchetKeySet } from "./key_manager_core";
import { private_key_ids } from "./private_key_copies";
import {
  fetch_from_escrow,
  fetch_verified_from_escrow,
  upload_to_escrow,
} from "./message_escrow";
import {
  derive_conversation_id,
  get_sync_encryption_key,
  run_serialized_for_conversation,
} from "./ratchet_conversation";
import {
  jwk_to_ratchet_keypair,
  resolve_pq_identity_secret,
} from "./ratchet_keys";
import {
  get_cached_ratchet_plaintext,
  get_cached_ratchet_sender_key,
  set_cached_ratchet_plaintext,
  type PlaintextBinding,
} from "./ratchet_plaintext_cache";
import { detect_identity_pin_drift } from "./ratchet_prekey_bundle";
import {
  has_peer_advertised_pq,
  lookup_owner_key_pin,
  note_owner_key_evidence,
  owner_key_fingerprint,
} from "./ratchet_identity_pin";
import { select_published_signing_key } from "./published_signing_key";
import { is_identity_bound_by_current_bundle } from "./ratchet_encrypt";
import {
  clear_unauthenticated_plaintext,
  clear_unconfirmed_sender_plaintext,
  is_unauthenticated_plaintext,
  mark_unauthenticated_plaintext,
  is_unconfirmed_sender_plaintext,
  mark_unconfirmed_sender_plaintext,
  record_message_sender_identity,
  record_peer_identity_event,
  type SenderIdentityStatus,
} from "./ratchet_verification_status";
import {
  open_recovery_lane,
  recovery_lane_sent_at,
  recovery_lane_transcript,
} from "./ratchet_recovery_lane";
import {
  decrypt_with_peer_session,
  peer_conversation_ids,
} from "./ratchet_peer_session_fallback";
import {
  archive_ratchet_state,
  load_archived_ratchet_states,
  load_ratchet_state,
  save_ratchet_state,
} from "./ratchet_state_store";
import { merge_skipped_message_keys } from "./ratchet_state_merge";
import {
  load_ratchet_from_server,
  sync_ratchet_to_server,
} from "./ratchet_sync";
import {
  type RatchetEnvelope,
  type RatchetRecipientData,
} from "./ratchet_types";
import { adopt_refreshed_vault, fetch_refreshed_vault } from "./vault_refresh";
import { recover_ratchet_keys_from_history } from "./vault_key_recovery";
import { is_authenticated_ratchet_enforced } from "./crypto_enforcement_policy";
import {
  AccountBindingRefusedError,
  authenticate_sender_identity,
  check_sender_identity_continuity,
  is_sender_identity_published,
  note_message_sender_identity,
  type SenderIdentityContinuity,
  SenderIdentityUnverifiedError,
} from "./sender_identity_authentication";
import {
  remember_session_owner,
  session_belongs_to_sender,
} from "./session_owner";
import {
  compute_signed_prekey_id,
  type HandshakeBinding,
  ML_KEM_768_EK_LEN,
  receive_handshake,
  X3DH_VERSION_ACCOUNT_BOUND,
  X3DH_VERSION_ONE_TIME_BOUND,
} from "./x3dh";

import { zero_uint8_array } from "@/services/crypto/secure_memory";
import { ignore_error } from "@/lib/ignore_error";
import {
  extract_username_from_email,
  get_recipient_public_key,
} from "@/services/api/keys";
import { is_own_address } from "@/services/calendar/own_addresses";
import { same_address_ignoring_dots } from "@/utils/address_dots";

export class AmbiguousRatchetMessageError extends Error {
  constructor() {
    super("Message opens under more than one key");
    this.name = "AmbiguousRatchetMessageError";
  }
}

interface ResolvedRecipientData {
  address: string;
  data: RatchetRecipientData;
}

function resolve_recipient_data(
  our_email: string,
  envelope: RatchetEnvelope,
): ResolvedRecipientData | null {
  const our_lower = our_email.toLowerCase();
  const direct = envelope.recipients[our_lower];

  if (direct) return { address: our_lower, data: direct };

  for (const key of Object.keys(envelope.recipients)) {
    if (key.toLowerCase() === our_lower) {
      return { address: key, data: envelope.recipients[key] };
    }
  }

  for (const key of Object.keys(envelope.recipients)) {
    if (same_address_ignoring_dots(key, our_email)) {
      return { address: key, data: envelope.recipients[key] };
    }
  }

  return null;
}

const MAX_ALIAS_RECIPIENT_ATTEMPTS = 8;

function alias_recipient_candidates(
  our_email: string,
  sender_email: string,
  envelope: RatchetEnvelope,
): string[] {
  const our_lower = our_email.toLowerCase();
  const sender_lower = sender_email.toLowerCase();

  return Object.keys(envelope.recipients)
    .filter((key) => {
      const lower = key.toLowerCase();

      return lower !== our_lower && lower !== sender_lower;
    })
    .slice(0, MAX_ALIAS_RECIPIENT_ATTEMPTS);
}

function build_dedupe_key(
  message_id: string,
  data: RatchetRecipientData | null,
): string {
  if (!data) return message_id;

  return `${message_id}:${data.header.dh_public}:${data.header.message_number}`;
}

interface RatchetDecryptAttempt {
  plaintext: string | null;
  error: unknown;
}

const MAX_ESCROW_UPGRADE_MISSES = 2048;
const escrow_upgrade_misses = new Set<string>();

function note_escrow_upgrade_miss(dedupe_key: string): void {
  escrow_upgrade_misses.add(dedupe_key);

  while (escrow_upgrade_misses.size > MAX_ESCROW_UPGRADE_MISSES) {
    const oldest = escrow_upgrade_misses.values().next();

    if (oldest.done) return;

    escrow_upgrade_misses.delete(oldest.value);
  }
}

async function prefer_escrowed_plaintext(
  plaintext: string,
  dedupe_key: string,
  message_id: string | undefined,
  sender_email: string,
  binding: PlaintextBinding,
): Promise<string> {
  if (!is_unauthenticated_plaintext(plaintext)) return plaintext;
  if (escrow_upgrade_misses.has(dedupe_key)) return plaintext;

  const escrowed = await fetch_verified_from_escrow(dedupe_key, binding).catch(
    () => null,
  );

  if (escrowed === null) {
    note_escrow_upgrade_miss(dedupe_key);

    return plaintext;
  }

  clear_unauthenticated_plaintext(escrowed, dedupe_key);

  if (is_unconfirmed_sender_plaintext(escrowed)) {
    record_message_sender_identity(message_id ?? dedupe_key, "unverified");
  } else {
    note_message_sender_identity(message_id ?? dedupe_key, sender_email);
  }

  return escrowed;
}

interface RatchetSessionPlaintext {
  plaintext: string;
  sender_identity_key: string | null;
  archived: boolean;
  unconfirmed_owner?: boolean;
}

function is_own_sender_address(
  sender_email: string,
  our_email: string,
): boolean {
  const sender = sender_email.trim();

  if (sender.length === 0) return false;
  if (same_address_ignoring_dots(sender, our_email.trim())) return true;

  return is_own_address(sender, our_email);
}

async function sender_continuity(
  our_email: string,
  sender_email: string,
  sender_identity_key: string,
  vault: EncryptedVault,
  session_bound: boolean,
): Promise<SenderIdentityContinuity> {
  if (
    session_bound &&
    is_own_sender_address(sender_email, our_email) &&
    (is_own_identity_key(vault, sender_identity_key) ||
      is_own_address_identity_key(vault, [sender_email], sender_identity_key))
  ) {
    return "known";
  }

  return check_sender_identity_continuity(
    sender_email,
    sender_identity_key,
  ).catch(() => "changed" as const);
}

async function session_sender_identity_key(
  conversation_id: string,
  envelope_identity_key: string,
): Promise<string | null> {
  const ratchet = await load_ratchet_state(conversation_id).catch(() => null);
  const identity_key = ratchet?.get_remote_identity_key() ?? null;

  return identity_key === envelope_identity_key ? identity_key : null;
}

async function bind_session_sender_identity_key(
  conversation_id: string,
  sender_identity_key: string,
): Promise<void> {
  const ratchet = await load_ratchet_state(conversation_id).catch(() => null);

  if (!ratchet || ratchet.get_remote_identity_key()) return;

  ratchet.set_remote_identity_key(sender_identity_key);
  await save_ratchet_state(ratchet);
}

async function settle_cached_plaintext(
  our_email: string,
  cached: string,
  dedupe_key: string,
  message_id: string | undefined,
  sender_email: string,
  vault: EncryptedVault,
  binding: PlaintextBinding,
  envelope_identity_key: string,
): Promise<RatchetDecryptAttempt> {
  const plaintext = await prefer_escrowed_plaintext(
    cached,
    dedupe_key,
    message_id,
    sender_email,
    binding,
  );

  if (
    is_unconfirmed_sender_plaintext(plaintext) &&
    !is_unauthenticated_plaintext(plaintext)
  ) {
    const judged_key =
      (await get_cached_ratchet_sender_key(dedupe_key, binding)) ??
      (await session_sender_identity_key(
        binding.conversation_id,
        envelope_identity_key,
      ));
    const continuity = judged_key
      ? await sender_continuity(
          our_email,
          sender_email,
          judged_key,
          vault,
          true,
        )
      : "changed";

    if (continuity === "known") {
      clear_unconfirmed_sender_plaintext(plaintext, dedupe_key);
      note_message_sender_identity(message_id ?? dedupe_key, sender_email);
      await set_cached_ratchet_plaintext(
        dedupe_key,
        plaintext,
        false,
        binding,
        false,
        judged_key ?? undefined,
      );
    }
  }

  return { plaintext, error: null };
}

async function attempt_ratchet_decrypt(
  our_email: string,
  sender_email: string,
  envelope: RatchetEnvelope,
  vault: EncryptedVault,
  data: RatchetRecipientData | null,
  message_id?: string,
): Promise<RatchetDecryptAttempt> {
  const dedupe_key = message_id
    ? build_dedupe_key(message_id, data)
    : undefined;
  const conversation_id = await derive_conversation_id(our_email, sender_email);
  const binding: PlaintextBinding = { sender: sender_email, conversation_id };

  if (dedupe_key) {
    const cached = await get_cached_ratchet_plaintext(dedupe_key, binding);

    if (cached !== null) {
      return settle_cached_plaintext(
        our_email,
        cached,
        dedupe_key,
        message_id,
        sender_email,
        vault,
        binding,
        envelope.sender_identity_key,
      );
    }
  }

  return run_serialized_for_conversation(conversation_id, async () => {
    if (dedupe_key) {
      const cached = await get_cached_ratchet_plaintext(dedupe_key, binding);

      if (cached !== null) {
        return settle_cached_plaintext(
          our_email,
          cached,
          dedupe_key,
          message_id,
          sender_email,
          vault,
          binding,
          envelope.sender_identity_key,
        );
      }
    }

    let decrypted: RatchetSessionPlaintext | null = null;
    let decrypt_error: unknown = null;

    if (data) {
      try {
        decrypted = await decrypt_ratchet_for_recipient(
          our_email,
          sender_email,
          data,
          envelope.sender_identity_key,
          vault,
          dedupe_key ?? "",
        );
      } catch (err) {
        decrypt_error = err;
      }
    }

    if (decrypted !== null) {
      let plaintext = decrypted.plaintext;
      const lane_plaintext = is_unauthenticated_plaintext(plaintext);
      const bound_identity_key = lane_plaintext
        ? null
        : decrypted.sender_identity_key;
      const identity_key =
        bound_identity_key ?? envelope.sender_identity_key;
      const continuity = await sender_continuity(
        our_email,
        sender_email,
        identity_key,
        vault,
        bound_identity_key !== null,
      );

      await authenticate_sender_identity(sender_email, identity_key).catch(
        () => "unverified" as const,
      );

      if (
        !lane_plaintext &&
        !bound_identity_key &&
        !decrypted.archived &&
        continuity === "known"
      ) {
        await bind_session_sender_identity_key(conversation_id, identity_key);
      }

      if (
        bound_identity_key &&
        decrypted.unconfirmed_owner === undefined &&
        continuity === "known"
      ) {
        await remember_session_owner(conversation_id, sender_email);
      }

      void detect_identity_pin_drift(sender_email.toLowerCase(), identity_key);

      if (continuity === "changed") {
        record_peer_identity_event(sender_email, "rotated");
      }

      if (dedupe_key && lane_plaintext) {
        plaintext = await prefer_escrowed_plaintext(
          plaintext,
          dedupe_key,
          message_id,
          sender_email,
          binding,
        );
      }

      const unauthenticated = is_unauthenticated_plaintext(plaintext);
      const from_escrow = lane_plaintext && !unauthenticated;
      const unconfirmed_sender = from_escrow
        ? is_unconfirmed_sender_plaintext(plaintext)
        : continuity === "changed" || decrypted.unconfirmed_owner === true;

      if (unconfirmed_sender) {
        mark_unconfirmed_sender_plaintext(
          plaintext,
          dedupe_key ?? message_id ?? "",
        );
      }

      if (unauthenticated || unconfirmed_sender) {
        record_message_sender_identity(
          message_id ?? dedupe_key ?? "",
          "unverified",
        );
      } else {
        note_message_sender_identity(
          message_id ?? dedupe_key ?? "",
          sender_email,
        );
      }

      if (dedupe_key && unauthenticated) {
        await set_cached_ratchet_plaintext(
          dedupe_key,
          plaintext,
          true,
          binding,
        );
      } else if (dedupe_key && from_escrow) {
        await set_cached_ratchet_plaintext(
          dedupe_key,
          plaintext,
          false,
          binding,
          unconfirmed_sender,
        );
      } else if (dedupe_key) {
        await set_cached_ratchet_plaintext(
          dedupe_key,
          plaintext,
          false,
          binding,
          unconfirmed_sender,
          decrypted.unconfirmed_owner ? undefined : identity_key,
        );
        void upload_to_escrow(
          dedupe_key,
          plaintext,
          binding,
          unconfirmed_sender,
        ).catch((caught) =>
          ignore_error(
            "services/crypto/ratchet_decrypt:attempt_ratchet_decrypt",
            caught,
          ),
        );
      }

      return { plaintext, error: null };
    }

    if (decrypt_error instanceof AmbiguousRatchetMessageError) {
      return { plaintext: null, error: decrypt_error };
    }

    if (dedupe_key) {
      const escrowed = await fetch_from_escrow(dedupe_key, binding).catch(
        () => null,
      );

      if (escrowed !== null) {
        if (escrowed.verified && !escrowed.unconfirmed_sender) {
          clear_unauthenticated_plaintext(escrowed.plaintext, dedupe_key);
          note_message_sender_identity(message_id ?? dedupe_key, sender_email);
        } else if (escrowed.verified) {
          clear_unauthenticated_plaintext(escrowed.plaintext, dedupe_key);
          record_message_sender_identity(
            message_id ?? dedupe_key,
            "unverified",
          );
        } else {
          mark_unauthenticated_plaintext(escrowed.plaintext, dedupe_key);
          record_message_sender_identity(
            message_id ?? dedupe_key,
            "unverified",
          );
        }

        return { plaintext: escrowed.plaintext, error: null };
      }
    }

    return { plaintext: null, error: decrypt_error };
  });
}

export async function decrypt_ratchet_message(
  our_email: string,
  sender_email: string,
  envelope: RatchetEnvelope,
  vault: EncryptedVault,
  message_id?: string,
): Promise<string | null> {
  const our_match = resolve_recipient_data(our_email, envelope);
  const our_data = our_match?.data ?? null;

  const primary = await attempt_ratchet_decrypt(
    our_match?.address ?? our_email,
    sender_email,
    envelope,
    vault,
    our_data,
    message_id,
  );

  if (primary.plaintext !== null) return primary.plaintext;
  if (primary.error instanceof AmbiguousRatchetMessageError) {
    throw primary.error;
  }

  if (!our_data && sender_email.toLowerCase() !== our_email.toLowerCase()) {
    const alias_self_match = resolve_recipient_data(sender_email, envelope);

    if (alias_self_match) {
      const fallback = await attempt_ratchet_decrypt(
        alias_self_match.address,
        sender_email,
        envelope,
        vault,
        alias_self_match.data,
        message_id,
      );

      if (fallback.plaintext !== null) return fallback.plaintext;
      if (fallback.error instanceof AmbiguousRatchetMessageError) {
        throw fallback.error;
      }
    }
  }

  if (!our_data) {
    for (const address of alias_recipient_candidates(
      our_email,
      sender_email,
      envelope,
    )) {
      const alias_data = envelope.recipients[address];

      if (!alias_data) continue;

      try {
        const alias_attempt = await attempt_ratchet_decrypt(
          address,
          sender_email,
          envelope,
          vault,
          alias_data,
          message_id,
        );

        if (alias_attempt.plaintext !== null) return alias_attempt.plaintext;
        if (alias_attempt.error instanceof AmbiguousRatchetMessageError) {
          throw alias_attempt.error;
        }
      } catch (caught) {
        if (caught instanceof AmbiguousRatchetMessageError) throw caught;
        ignore_error(
          "services/crypto/ratchet_decrypt:decrypt_ratchet_message",
          caught,
        );
      }
    }
  }

  if (primary.error) {
    throw primary.error;
  }

  return null;
}

function key_set_fingerprint(keys: RatchetKeySet): string {
  return [
    keys.ratchet_identity_public,
    keys.ratchet_signed_prekey_public,
    keys.ratchet_pq_identity_public ?? "",
    ...private_key_ids(keys),
  ].join(":");
}

function is_own_identity_key(
  vault: EncryptedVault,
  identity_key: string | undefined,
): boolean {
  if (!identity_key) return false;
  if (vault.ratchet_identity_public === identity_key) return true;

  return (vault.ratchet_previous_keys ?? []).some(
    (previous) => previous.ratchet_identity_public === identity_key,
  );
}

function receiver_key_sets(
  vault: EncryptedVault,
  address = "",
): RatchetKeySet[] {
  const sets: RatchetKeySet[] = [];

  if (
    vault.ratchet_identity_key &&
    vault.ratchet_identity_public &&
    vault.ratchet_signed_prekey &&
    vault.ratchet_signed_prekey_public
  ) {
    sets.push({
      ratchet_identity_key: vault.ratchet_identity_key,
      ratchet_identity_public: vault.ratchet_identity_public,
      ratchet_signed_prekey: vault.ratchet_signed_prekey,
      ratchet_signed_prekey_public: vault.ratchet_signed_prekey_public,
      ratchet_pq_identity_key: vault.ratchet_pq_identity_key,
      ratchet_pq_identity_public: vault.ratchet_pq_identity_public,
      ratchet_pq_identity_seed: vault.ratchet_pq_identity_seed,
    });
  }

  for (const previous of vault.ratchet_previous_keys ?? []) {
    if (
      previous.ratchet_identity_key &&
      previous.ratchet_identity_public &&
      previous.ratchet_signed_prekey &&
      previous.ratchet_signed_prekey_public
    ) {
      sets.push(previous);
    }
  }

  if (sets.length > 0 && address) {
    sets.push(...address_receiver_key_sets(vault, address));
  }

  return sets;
}

function names_one_time_prekeys(data: RatchetRecipientData): boolean {
  return (
    data.x3dh_v === X3DH_VERSION_ONE_TIME_BOUND ||
    data.x3dh_v === X3DH_VERSION_ACCOUNT_BOUND
  );
}

async function order_key_sets_for_signed_prekey(
  key_sets: RatchetKeySet[],
  data: RatchetRecipientData,
): Promise<RatchetKeySet[]> {
  if (
    !names_one_time_prekeys(data) ||
    typeof data.spk_id !== "string" ||
    key_sets.length < 2
  ) {
    return key_sets;
  }

  const matching: RatchetKeySet[] = [];
  const others: RatchetKeySet[] = [];

  for (const keys of key_sets) {
    let matches = false;

    try {
      matches =
        !!keys.ratchet_signed_prekey_public &&
        (await compute_signed_prekey_id(
          base64_to_array(keys.ratchet_signed_prekey_public),
        )) === data.spk_id;
    } catch {
      matches = false;
    }

    (matches ? matching : others).push(keys);
  }

  return [...matching, ...others];
}

async function discard_used_one_time_prekey(
  data: RatchetRecipientData,
): Promise<void> {
  if (!names_one_time_prekeys(data) || data.opk_id === undefined) return;

  try {
    const { delete_ec_one_time_secret } = await import("./ec_prekey_store");

    await delete_ec_one_time_secret(data.opk_id);
  } catch (caught) {
    ignore_error(
      "services/crypto/ratchet_decrypt:discard_used_one_time_prekey",
      caught,
    );
  }
}

interface RecoveryLaneCandidate {
  identity_jwk: string;
  identity_public: string;
  pq_identity_secret: string;
  pq_identity_public: string;
  address_form: string | null;
}

function recovery_lane_key_candidates(
  vault: EncryptedVault,
  address: string,
): RecoveryLaneCandidate[] {
  const candidates: RecoveryLaneCandidate[] = [];

  const push = (source: {
    address_form?: string;
    ratchet_identity_key?: string;
    ratchet_identity_public?: string;
    ratchet_pq_identity_key?: string;
    ratchet_pq_identity_public?: string;
    ratchet_pq_identity_seed?: string;
  }) => {
    if (source.ratchet_identity_key && source.ratchet_identity_public) {
      candidates.push({
        identity_jwk: source.ratchet_identity_key,
        identity_public: source.ratchet_identity_public,
        pq_identity_secret:
          resolve_pq_identity_secret(
            source.ratchet_pq_identity_key,
            source.ratchet_pq_identity_seed,
          ) ?? "",
        pq_identity_public: source.ratchet_pq_identity_public ?? "",
        address_form: source.address_form ?? null,
      });
    }
  };

  push(vault);

  for (const previous of vault.ratchet_previous_keys ?? []) {
    push(previous);
  }

  if (address) {
    for (const derived of address_receiver_key_sets(vault, address)) {
      push(derived);
    }
  }

  return candidates;
}

async function try_recovery_lanes(
  data: RatchetRecipientData,
  conversation_ids: string[],
  sender_identity_key: string,
  vault: EncryptedVault,
  address: string,
): Promise<string | null> {
  let opened: string | null = null;

  for (const lane_conversation_id of conversation_ids) {
    const recovered = await try_recovery_lane(
      data,
      lane_conversation_id,
      sender_identity_key,
      vault,
      address,
    );

    if (recovered === null) continue;

    if (opened === null) {
      opened = recovered;
    } else if (opened !== recovered) {
      throw new AmbiguousRatchetMessageError();
    }
  }

  return opened;
}

async function try_recovery_lane(
  data: RatchetRecipientData,
  conversation_id: string,
  sender_identity_key: string,
  vault: EncryptedVault,
  address: string,
): Promise<string | null> {
  const message_key_base64 = await open_recovery_lane_message_key(
    data,
    conversation_id,
    sender_identity_key,
    vault,
    address,
  );

  if (message_key_base64 === null) return null;

  const message_key = base64_to_array(message_key_base64);

  try {
    return await DoubleRatchet.decrypt_with_message_key(
      {
        header: data.header,
        ciphertext: data.ciphertext,
        nonce: data.nonce,
        kc: data.kc,
      },
      message_key,
    );
  } catch {
    return null;
  } finally {
    zero_uint8_array(message_key);
  }
}

async function open_recovery_lane_message_key(
  data: RatchetRecipientData,
  conversation_id: string,
  sender_identity_key: string,
  vault: EncryptedVault,
  address: string,
): Promise<string | null> {
  if (!data.recovery) return null;

  const candidates = recovery_lane_key_candidates(vault, address);

  const ordered = [
    ...candidates.filter((c) => c.identity_public === data.recovery?.rid),
    ...candidates.filter((c) => c.identity_public !== data.recovery?.rid),
  ];

  const sent_at = recovery_lane_sent_at(data.recovery);
  const transcript =
    sent_at === null ? null : recovery_lane_transcript(data, sent_at);

  let opened: string | null = null;

  for (const candidate of ordered) {
    const message_key = await open_recovery_lane(
      data.recovery,
      conversation_id,
      sender_identity_key,
      {
        identity_jwk: candidate.identity_jwk,
        identity_public: candidate.identity_public,
        pq_identity_secret: candidate.pq_identity_secret,
        address_form: candidate.address_form,
      },
      candidate.pq_identity_public,
      transcript,
    );

    if (message_key === null) continue;

    if (opened === null) {
      opened = message_key;
    } else if (opened !== message_key) {
      throw new AmbiguousRatchetMessageError();
    }
  }

  return opened;
}

type AccountFingerprints = Pick<
  HandshakeBinding,
  "initiator_fingerprint" | "responder_fingerprint"
>;

function fingerprint_from_hex(value: unknown): Uint8Array | null {
  return typeof value === "string" &&
    /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(value)
    ? hexToBytes(value)
    : null;
}

async function published_owner_fingerprint(
  peer: string,
): Promise<string | null> {
  const username = extract_username_from_email(peer);
  const published = username
    ? (await get_recipient_public_key(username, peer)).data?.public_key
    : null;

  return published ? owner_key_fingerprint(published) : null;
}

async function is_sender_owner_fingerprint(
  peer: string,
  fingerprint: string,
): Promise<boolean> {
  const pinned = await lookup_owner_key_pin(peer);

  if (pinned === "unreadable") return false;

  return (pinned ?? (await published_owner_fingerprint(peer))) === fingerprint;
}

async function sender_account_fingerprints(
  data: RatchetRecipientData,
  sender_email: string,
  vault: EncryptedVault,
): Promise<AccountFingerprints | null> {
  if ((data.x3dh_v ?? 0) < X3DH_VERSION_ACCOUNT_BOUND) return null;

  const peer = sender_email.trim().toLowerCase();
  const initiator_fingerprint = fingerprint_from_hex(data.ifp);

  if (
    !initiator_fingerprint ||
    !data.ifp ||
    !(await is_sender_owner_fingerprint(peer, data.ifp))
  ) {
    throw new AccountBindingRefusedError(peer);
  }

  const own_key =
    (await select_published_signing_key(vault)) ?? vault.identity_key;

  return {
    initiator_fingerprint,
    responder_fingerprint: hexToBytes(await owner_key_fingerprint(own_key)),
  };
}

function handshake_binding(
  accounts: AccountFingerprints | null,
  keys: RatchetKeySet,
): HandshakeBinding | null {
  if (!accounts) return null;

  const pq_identity = keys.ratchet_pq_identity_public
    ? base64_to_array(keys.ratchet_pq_identity_public)
    : null;

  return {
    ...accounts,
    responder_pq_identity:
      pq_identity?.length === ML_KEM_768_EK_LEN ? pq_identity : null,
  };
}

async function init_receiver_from_bootstrap(
  data: RatchetRecipientData,
  sender_identity_key: string,
  keys: RatchetKeySet,
  conversation_id: string,
  sender_email: string,
  accounts: AccountFingerprints | null,
): Promise<DoubleRatchet | null> {
  if (
    !keys.ratchet_identity_key ||
    !keys.ratchet_signed_prekey ||
    !keys.ratchet_signed_prekey_public ||
    !data.ephemeral_key
  ) {
    return null;
  }

  const receiver_identity_jwk: JsonWebKey = JSON.parse(
    keys.ratchet_identity_key,
  );
  const receiver_signed_prekey_jwk: JsonWebKey = JSON.parse(
    keys.ratchet_signed_prekey,
  );

  const sender_identity_raw = base64_to_array(sender_identity_key);
  const sender_ephemeral_raw = base64_to_array(data.ephemeral_key);

  const pq_input =
    data.pq_ciphertext && data.pq_key_id !== undefined
      ? {
          pq_ciphertext: base64_to_array(data.pq_ciphertext),
          pq_key_id: data.pq_key_id,
        }
      : null;

  if (!pq_input && keys.ratchet_pq_identity_public) {
    console.warn(
      "ratchet receiver: PQ-capable identity received a non-PQ bootstrap, proceeding classically",
    );

    if (await has_peer_advertised_pq(sender_email.toLowerCase())) {
      record_peer_identity_event(sender_email, "downgraded");
    }
  }

  const { shared_secret, session_binding } = await receive_handshake(
    receiver_identity_jwk,
    receiver_signed_prekey_jwk,
    sender_identity_raw,
    sender_ephemeral_raw,
    pq_input,
    resolve_pq_identity_secret(
      keys.ratchet_pq_identity_key,
      keys.ratchet_pq_identity_seed,
    ),
    data.x3dh_v,
    data.opk_id,
    handshake_binding(accounts, keys),
  );

  const own_keypair = await jwk_to_ratchet_keypair(
    keys.ratchet_signed_prekey,
    keys.ratchet_signed_prekey_public,
  );

  const ratchet = await DoubleRatchet.init_receiver(
    shared_secret,
    own_keypair,
    conversation_id,
    sender_identity_key,
    session_binding,
  );

  shared_secret.fill(0);
  own_keypair.secret_key.fill(0);

  return ratchet;
}

async function snapshot_ratchet_state(
  ratchet: DoubleRatchet,
): Promise<SerializedState> {
  return JSON.parse(
    JSON.stringify(await ratchet.serialize()),
  ) as SerializedState;
}

async function carry_forward_skipped_keys(
  ratchet: DoubleRatchet,
  previous: SerializedState,
): Promise<void> {
  const previous_skipped = previous.state.skipped_message_keys ?? [];

  if (previous_skipped.length === 0) return;

  const current = await snapshot_ratchet_state(ratchet);

  current.state.skipped_message_keys = merge_skipped_message_keys(
    previous_skipped,
    current.state.skipped_message_keys ?? [],
  );

  ratchet.adopt_state(current);
}

async function bootstrap_may_replace_session(
  our_email: string,
  sender_email: string,
  vault: EncryptedVault,
  established_identity_key: string | null,
  bootstrap_identity_key: string | null,
  identity_status: SenderIdentityStatus,
): Promise<boolean> {
  if (!bootstrap_identity_key) return false;

  if (
    established_identity_key !== null &&
    established_identity_key === bootstrap_identity_key
  ) {
    return true;
  }

  const continuity = await sender_continuity(
    our_email,
    sender_email,
    bootstrap_identity_key,
    vault,
    true,
  );

  if (continuity === "known") return true;
  if (continuity === "new") return identity_status === "verified";

  const published = await is_sender_identity_published(
    sender_email,
    bootstrap_identity_key,
  ).catch(() => false);

  if (!published) return false;

  const owner_pin = await lookup_owner_key_pin(sender_email.toLowerCase());

  if (owner_pin === "unreadable") return false;
  if (owner_pin === null) return true;

  return is_identity_bound_by_current_bundle(
    sender_email,
    bootstrap_identity_key,
  );
}

async function server_session_holds_chain(
  conversation_id: string,
  dh_public: string,
): Promise<boolean> {
  const sync_key = await get_sync_encryption_key();

  if (!sync_key) return false;

  try {
    const server = await load_ratchet_from_server(conversation_id, sync_key);

    if (!server) return false;

    const { state } = await server.ratchet.serialize();

    return (
      state.dh_remote_public === dh_public ||
      (state.received_chains ?? []).some((c) => c.dh_public === dh_public) ||
      state.skipped_message_keys.some((k) => k.dh_public === dh_public)
    );
  } catch (caught) {
    ignore_error(
      "services/crypto/ratchet_decrypt:server_session_holds_chain",
      caught,
    );

    return false;
  }
}

async function decrypt_ratchet_for_recipient(
  our_email: string,
  sender_email: string,
  data: RatchetRecipientData,
  sender_identity_key: string,
  vault: EncryptedVault,
  message_key = "",
): Promise<RatchetSessionPlaintext | null> {
  const key_sets = receiver_key_sets(vault, our_email);

  if (key_sets.length === 0) {
    const refreshed = await fetch_refreshed_vault();

    if (!refreshed || receiver_key_sets(refreshed.vault).length === 0) {
      return null;
    }

    await adopt_refreshed_vault(refreshed);

    return decrypt_ratchet_for_recipient(
      our_email,
      sender_email,
      data,
      sender_identity_key,
      refreshed.vault,
      message_key,
    );
  }

  const conversation_id = await derive_conversation_id(our_email, sender_email);

  const is_first_chain_bootstrap =
    !!data.ephemeral_key && data.header.previous_chain_length === 0;

  const message: EncryptedMessage = {
    header: data.header,
    ciphertext: data.ciphertext,
    nonce: data.nonce,
    kc: data.kc,
  };

  const loaded_ratchet = await load_ratchet_state(conversation_id);
  const loaded_snapshot = loaded_ratchet
    ? await snapshot_ratchet_state(loaded_ratchet)
    : null;
  const established_identity_key =
    loaded_ratchet?.get_remote_identity_key() ?? null;

  let ratchet = loaded_ratchet;
  let ratchet_origin: "loaded" | "archived" | "replacement" | "bootstrap" =
    "loaded";
  let identity_status: SenderIdentityStatus = "unverified";

  let plaintext: string | null = null;

  if (ratchet) {
    try {
      plaintext = await ratchet.decrypt(message);
    } catch {
      plaintext = null;
    }
  }

  if (plaintext === null) {
    identity_status = await authenticate_sender_identity(
      sender_email,
      sender_identity_key,
    );

    const identity_unverified =
      is_authenticated_ratchet_enforced() && identity_status === "mismatch";

    for (const archived of await load_archived_ratchet_states(
      conversation_id,
    ).catch(() => [])) {
      try {
        plaintext = await archived.decrypt(message);
        ratchet = archived;
        ratchet_origin = "archived";
        break;
      } catch (caught) {
        ignore_error(
          "services/crypto/ratchet_decrypt:archived_state_fallback",
          caught,
        );
      }
    }

    let last_error: unknown = null;

    if (plaintext !== null && ratchet_origin === "archived") {
      const archived_snapshot = await snapshot_ratchet_state(ratchet!);
      const archived_epoch = archived_snapshot.state.epoch ?? 0;
      const primary_epoch = loaded_snapshot
        ? (loaded_snapshot.state.epoch ?? 0)
        : -1;

      if (archived_epoch > primary_epoch) {
        if (loaded_snapshot) {
          await archive_ratchet_state(loaded_snapshot);
        }

        await save_ratchet_state(ratchet!);
      } else {
        await archive_ratchet_state(archived_snapshot);
      }

      return {
        plaintext,
        sender_identity_key: ratchet!.get_remote_identity_key(),
        archived: true,
      };
    }

    if (identity_unverified) {
      throw new SenderIdentityUnverifiedError(sender_email, identity_status);
    }

    const accounts = await sender_account_fingerprints(
      data,
      sender_email,
      vault,
    );

    const open_single_bootstrap = async (
      sets: RatchetKeySet[],
      on_failure: (err: unknown) => void,
    ): Promise<boolean> => {
      let opened: { candidate: DoubleRatchet; text: string } | null = null;

      for (const keys of sets) {
        let candidate: DoubleRatchet | null = null;
        let text: string;

        try {
          candidate = await init_receiver_from_bootstrap(
            data,
            sender_identity_key,
            keys,
            conversation_id,
            sender_email,
            accounts,
          );

          if (!candidate) continue;

          text = await candidate.decrypt(message);
        } catch (err) {
          if (opened === null) on_failure(err);
          continue;
        }

        if (opened === null) {
          opened = { candidate, text };
        } else if (opened.text !== text) {
          throw new AmbiguousRatchetMessageError();
        }
      }

      if (opened === null) return false;

      plaintext = opened.text;
      ratchet = opened.candidate;

      if (accounts) {
        await note_owner_key_evidence(
          sender_email,
          sender_identity_key,
          data.ifp,
        );
      }

      return true;
    };

    const primary_open = await open_single_bootstrap(
      await order_key_sets_for_signed_prekey(key_sets, data),
      (err) => {
        last_error = err;
      },
    );

    if (primary_open) ratchet_origin = "bootstrap";

    if (plaintext === null || !ratchet) {
      const server_sync_key = await get_sync_encryption_key();

      if (server_sync_key) {
        try {
          const server_state = await load_ratchet_from_server(
            conversation_id,
            server_sync_key,
          );

          if (server_state) {
            try {
              plaintext = await server_state.ratchet.decrypt(message);
              ratchet = server_state.ratchet;
              ratchet_origin = "replacement";
            } catch {
              /* server state also cannot decrypt */
            }
          }
        } catch {
          /* best-effort */
        }
      }
    }

    if ((plaintext === null || !ratchet) && is_first_chain_bootstrap) {
      const refreshed = await fetch_refreshed_vault();

      if (refreshed) {
        const tried = new Set(key_sets.map(key_set_fingerprint));

        const refreshed_open = await open_single_bootstrap(
          receiver_key_sets(refreshed.vault, our_email).filter(
            (keys) => !tried.has(key_set_fingerprint(keys)),
          ),
          (caught) =>
            ignore_error(
              "services/crypto/ratchet_decrypt:decrypt_ratchet_for_recipient",
              caught,
            ),
        );

        if (refreshed_open) {
          ratchet_origin = "bootstrap";
          await adopt_refreshed_vault(refreshed);
        }
      }
    }

    if ((plaintext === null || !ratchet) && is_first_chain_bootstrap) {
      const recovered_vault = await recover_ratchet_keys_from_history();

      if (recovered_vault) {
        const recovered_open = await open_single_bootstrap(
          receiver_key_sets(recovered_vault, our_email),
          (caught) =>
            ignore_error(
              "services/crypto/ratchet_decrypt:recovered_key_bootstrap",
              caught,
            ),
        );

        if (recovered_open) ratchet_origin = "bootstrap";
      }
    }

    if ((plaintext === null || !ratchet) && identity_status === "verified") {
      const peer_session = await decrypt_with_peer_session(
        conversation_id,
        sender_identity_key,
        message,
      ).catch(() => null);

      if (peer_session) {
        const peer_sync_key = await get_sync_encryption_key();

        if (peer_sync_key) {
          await sync_ratchet_to_server(peer_session.ratchet, peer_sync_key).catch(
            (caught) =>
              ignore_error(
                "services/crypto/ratchet_decrypt:peer_session_sync",
                caught,
              ),
          );
        }

        return {
          plaintext: peer_session.plaintext,
          sender_identity_key: peer_session.peer_identity_key,
          archived: false,
          unconfirmed_owner: !(await session_belongs_to_sender(
            peer_session.conversation_id,
            sender_email,
          )),
        };
      }
    }

    if (plaintext === null || !ratchet) {
      const lane_conversation_ids =
        data.recovery && identity_status === "verified"
          ? [
              conversation_id,
              ...(await peer_conversation_ids(
                conversation_id,
                sender_identity_key,
              ).catch(() => [] as string[])),
            ]
          : [conversation_id];
      const recovered = await try_recovery_lanes(
        data,
        lane_conversation_ids,
        sender_identity_key,
        vault,
        our_email,
      );

      if (recovered !== null) {
        mark_unauthenticated_plaintext(recovered, message_key);

        return lane_plaintext(recovered);
      }

      if (data.recovery) {
        const refreshed = await fetch_refreshed_vault();

        if (refreshed) {
          const recovered_refreshed = await try_recovery_lanes(
            data,
            lane_conversation_ids,
            sender_identity_key,
            refreshed.vault,
            our_email,
          );

          if (recovered_refreshed !== null) {
            mark_unauthenticated_plaintext(recovered_refreshed, message_key);
            await adopt_refreshed_vault(refreshed);

            return lane_plaintext(recovered_refreshed);
          }
        }
      }

      if (last_error) {
        throw last_error;
      }

      return null;
    }
  }

  if (!ratchet) {
    return null;
  }

  if (
    ratchet_origin === "bootstrap" &&
    loaded_snapshot &&
    !(await bootstrap_may_replace_session(
      our_email,
      sender_email,
      vault,
      established_identity_key,
      ratchet.get_remote_identity_key(),
      identity_status,
    ))
  ) {
    return {
      plaintext,
      sender_identity_key: ratchet.get_remote_identity_key(),
      archived: false,
    };
  }

  if (
    (ratchet_origin === "replacement" || ratchet_origin === "bootstrap") &&
    loaded_snapshot
  ) {
    await carry_forward_skipped_keys(ratchet, loaded_snapshot);
    await archive_ratchet_state(loaded_snapshot);
  }

  const held_on_server =
    ratchet_origin === "bootstrap" &&
    !loaded_snapshot &&
    (await server_session_holds_chain(conversation_id, data.header.dh_public));

  if (!held_on_server) await save_ratchet_state(ratchet);

  const sync_key_recv = await get_sync_encryption_key();

  if (sync_key_recv && !held_on_server) {
    try {
      await sync_ratchet_to_server(ratchet, sync_key_recv);
    } catch {
      /* best-effort */
    }
  }

  if (ratchet_origin === "bootstrap") {
    await discard_used_one_time_prekey(data);
  }

  return {
    plaintext,
    sender_identity_key: ratchet.get_remote_identity_key(),
    archived: false,
  };
}

function lane_plaintext(plaintext: string): RatchetSessionPlaintext {
  return { plaintext, sender_identity_key: null, archived: false };
}
