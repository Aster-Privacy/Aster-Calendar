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
import {
  ACCEPTED_BUNDLE_PREFIX,
  IDENTITY_CHANGE_PREFIX,
  IDENTITY_PIN_PREFIX,
  IDENTITY_UNTRUSTED_PREFIX,
  OWNER_KEY_PIN_PREFIX,
  scoped_delete,
  scoped_entry_exists,
  scoped_get,
  scoped_set,
} from "./storage_key_names";
import { account_keys_fully_loaded } from "./account_key_events";
import { get_derived_encryption_key } from "./memory_key_store";
import { base64_to_array, compute_hash } from "./key_manager_core";
import {
  dismiss_peer_identity_event,
  record_peer_identity_event,
} from "./ratchet_verification_status";
import { KeyPinUnavailableError } from "./ratchet_types";
import {
  newest_named_owner,
  owner_key_proof,
  prove_owner_key,
  read_owner_key_evidence,
  store_owner_key_evidence,
  type OwnerKeyProof,
} from "./owner_key_evidence";

import { load_openpgp } from "@/services/crypto/openpgp_loader";
import { zero_uint8_array } from "@/services/crypto/secure_memory";

export type OwnerKeyPinStatus = "first" | "ok" | "changed" | "unknown";

interface StoredOwnerKeyPin {
  fingerprint: string;
  pinned_at: number;
  hosted?: boolean;
  held?: true;
  late?: true;
  from_entry?: true;
  settled_owner?: string;
}

interface StoredUntrustedFlag {
  flagged_at: number;
}

interface StoredAcceptedBundle {
  fingerprint: string;
  accepted_at: number;
}

export interface RecipientBundleBinding {
  kem_identity_key: string;
  signed_prekey: string;
  signed_prekey_signature: string;
  pq_kem_public_key?: string | null;
}

export type IdentityPinStatus =
  "first" | "ok" | "rotated" | "drift" | "unknown";

interface StoredIdentityPin {
  fingerprint: string;
  verified: boolean;
  pinned_at: number;
  pq_seen?: boolean;
  pq_signed_seen?: boolean;
  x3dh_seen?: number;
  rotated?: boolean;
  address_rooted?: boolean;
}

export interface IdentityPinRecord {
  fingerprint: string;
  rotated: boolean;
  address_rooted: boolean;
}

export type IdentityPinLookup = IdentityPinRecord | "unreadable" | null;

function rooted_field(address_rooted: boolean): { address_rooted?: true } {
  return address_rooted ? { address_rooted: true } : {};
}

function hosted_field(hosted: boolean | undefined): { hosted?: true } {
  return hosted ? { hosted: true } : {};
}

function settled_field(named_owner: string | null | undefined): {
  settled_owner?: string;
} {
  return named_owner ? { settled_owner: named_owner } : {};
}

function signed_pq_field(signed: boolean | undefined): {
  pq_signed_seen?: true;
} {
  return signed ? { pq_signed_seen: true } : {};
}

export interface IdentityChangeRecord {
  previous_fingerprint: string;
  fingerprint: string;
  changed_at: number;
}

async function current_account_uid(): Promise<string | null> {
  try {
    const { get_current_account_id } =
      await import("@/services/account_manager");

    return await get_current_account_id();
  } catch {
    return null;
  }
}

async function get_pin_storage_key(): Promise<CryptoKey> {
  const key_bytes = get_derived_encryption_key();

  if (!key_bytes) {
    throw new Error("pin storage key unavailable");
  }

  const crypto_key = await crypto.subtle.importKey(
    "raw",
    key_bytes,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );

  zero_uint8_array(key_bytes);

  return crypto_key;
}

async function load_openable_pin<T>(
  prefix: string,
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<T | null> {
  return scoped_get<T>(prefix, uid, pin_id, storage_key);
}

async function load_saved_pin<T>(
  prefix: string,
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<T | null> {
  const was_saved = await scoped_entry_exists(prefix, uid, pin_id);
  const pin = await scoped_get<T>(prefix, uid, pin_id, storage_key);

  if (was_saved && !pin) throw new KeyPinUnavailableError(pin_id);

  return pin;
}

async function load_pin(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<StoredIdentityPin | null> {
  return load_saved_pin<StoredIdentityPin>(
    IDENTITY_PIN_PREFIX,
    storage_key,
    uid,
    pin_id,
  );
}

async function load_replaceable_pin<T>(
  prefix: string,
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<T | null> {
  try {
    return await load_saved_pin<T>(prefix, storage_key, uid, pin_id);
  } catch (caught) {
    if (
      caught instanceof KeyPinUnavailableError &&
      account_keys_fully_loaded()
    ) {
      return null;
    }

    throw caught;
  }
}

export async function check_and_pin_identity(
  pin_id: string,
  kem_identity_key: string,
  verified: boolean = false,
  advertises_pq: boolean = false,
  advertised_x3dh: number | null = null,
  address_rooted: boolean = false,
  signs_pq: boolean = false,
): Promise<IdentityPinStatus> {
  try {
    if (!pin_id || !kem_identity_key) {
      return "ok";
    }

    const fingerprint = await compute_hash(base64_to_array(kem_identity_key));
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);
    const pq_seen = Boolean(existing?.pq_seen) || advertises_pq;
    const pq_signed_seen = Boolean(existing?.pq_signed_seen) || signs_pq;
    const x3dh_seen = highest_x3dh_seen(
      existing?.x3dh_seen,
      advertised_x3dh,
    );
    const rooted = Boolean(existing?.address_rooted) || address_rooted;

    if (!existing) {
      await scoped_set(
        IDENTITY_PIN_PREFIX,
        uid,
        pin_id,
        {
          fingerprint,
          verified,
          pinned_at: Date.now(),
          pq_seen,
          ...signed_pq_field(pq_signed_seen),
          x3dh_seen,
          ...rooted_field(rooted),
        } satisfies StoredIdentityPin,
        storage_key,
      );

      return "first";
    }

    if (existing.fingerprint !== fingerprint) {
      if (!verified || (!address_rooted && (await is_owner_key_held(pin_id)))) {
        return "drift";
      }

      await scoped_set(
        IDENTITY_PIN_PREFIX,
        uid,
        pin_id,
        {
          fingerprint,
          verified,
          pinned_at: Date.now(),
          pq_seen,
          ...signed_pq_field(pq_signed_seen),
          x3dh_seen,
          rotated: true,
          ...rooted_field(rooted),
        } satisfies StoredIdentityPin,
        storage_key,
      );

      await scoped_set(
        IDENTITY_CHANGE_PREFIX,
        uid,
        pin_id,
        {
          previous_fingerprint: existing.fingerprint,
          fingerprint,
          changed_at: Date.now(),
        } satisfies IdentityChangeRecord,
        storage_key,
      );

      record_peer_identity_event(pin_id, "rotated");

      return "rotated";
    }

    if (
      (verified && !existing.verified) ||
      pq_seen !== Boolean(existing.pq_seen) ||
      pq_signed_seen !== Boolean(existing.pq_signed_seen) ||
      x3dh_seen !== highest_x3dh_seen(existing.x3dh_seen, null) ||
      rooted !== Boolean(existing.address_rooted)
    ) {
      await scoped_set(
        IDENTITY_PIN_PREFIX,
        uid,
        pin_id,
        {
          ...existing,
          verified: existing.verified || verified,
          pq_seen,
          ...signed_pq_field(pq_signed_seen),
          x3dh_seen,
          ...rooted_field(rooted),
        } satisfies StoredIdentityPin,
        storage_key,
      );
    }

    return "ok";
  } catch {
    return "unknown";
  }
}

async function store_untrusted_flag(pin_id: string): Promise<void> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();

    await scoped_set(
      IDENTITY_UNTRUSTED_PREFIX,
      uid,
      pin_id,
      { flagged_at: Date.now() } satisfies StoredUntrustedFlag,
      storage_key,
    );
  } catch {
    return;
  }
}

export async function flag_recipient_untrusted(pin_id: string): Promise<void> {
  await store_untrusted_flag(pin_id);
  record_peer_identity_event(pin_id, "untrusted");
}

export async function is_recipient_flagged_untrusted(
  pin_id: string,
): Promise<boolean> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const flag = await scoped_get<StoredUntrustedFlag>(
      IDENTITY_UNTRUSTED_PREFIX,
      uid,
      pin_id,
      storage_key,
    );

    return flag !== null && flag !== undefined;
  } catch {
    throw new KeyPinUnavailableError(pin_id);
  }
}

async function bundle_binding_fingerprint(
  bundle: RecipientBundleBinding,
): Promise<string> {
  return compute_hash(
    new TextEncoder().encode(
      [
        bundle.kem_identity_key,
        bundle.signed_prekey,
        bundle.signed_prekey_signature,
        bundle.pq_kem_public_key ?? "",
      ].join("."),
    ),
  );
}

export async function is_recipient_bundle_accepted(
  pin_id: string,
  bundle: RecipientBundleBinding,
): Promise<boolean> {
  try {
    if (!pin_id) return false;

    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const accepted = await scoped_get<StoredAcceptedBundle>(
      ACCEPTED_BUNDLE_PREFIX,
      uid,
      pin_id,
      storage_key,
    );

    if (!accepted) return false;

    return accepted.fingerprint === (await bundle_binding_fingerprint(bundle));
  } catch {
    return false;
  }
}

export async function owner_key_fingerprint(
  armored_public_key: string,
): Promise<string> {
  const openpgp = await load_openpgp();

  const key = await openpgp.readKey({ armoredKey: armored_public_key });

  return key.getFingerprint().toLowerCase();
}

export async function note_owner_key_evidence(
  peer: string,
  identity_key: string | null | undefined,
  owner_fingerprint: string | undefined,
): Promise<void> {
  if (!identity_key || !owner_fingerprint) return;

  try {
    await store_owner_key_evidence(
      await get_pin_storage_key(),
      await current_account_uid(),
      peer.trim().toLowerCase(),
      identity_key,
      owner_fingerprint,
    );
  } catch {
    return;
  }
}

async function has_identity_pin(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<boolean> {
  return load_pin(storage_key, uid, pin_id).then(
    (pin) => pin !== null && pin !== undefined,
    () => true,
  );
}

async function first_owner_key_proof(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
  identity_key: string | undefined,
  owner_fingerprint: string,
  opens_contact: boolean,
  reuses_session: boolean,
): Promise<OwnerKeyProof> {
  const { read_identity_history } =
    await import("./sender_identity_authentication");
  const received = await read_identity_history(pin_id);
  const keys = identity_key ? [identity_key] : (received ?? []);
  const proof = await prove_owner_key(
    storage_key,
    uid,
    pin_id,
    await Promise.all(keys.map((key) => compute_hash(base64_to_array(key)))),
    owner_fingerprint,
  );

  if (proof !== "unproven") return proof;

  if (received?.length !== 0 || reuses_session) return "unproven";
  if (opens_contact) return "new";

  return (await has_identity_pin(storage_key, uid, pin_id))
    ? "unproven"
    : "new";
}

async function received_identities(pin_id: string): Promise<string[]> {
  const { read_identity_history } =
    await import("./sender_identity_authentication");

  return Promise.all(
    ((await read_identity_history(pin_id)) ?? []).map((key) =>
      compute_hash(base64_to_array(key)),
    ),
  );
}

async function named_owner_key(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<string | null> {
  const identity = await load_pin(storage_key, uid, pin_id);

  return newest_named_owner(
    storage_key,
    uid,
    pin_id,
    identity ? [identity.fingerprint] : await received_identities(pin_id),
  );
}

async function load_unproven_owner_key(
  pin_id: string,
  every_saved_key: boolean = false,
): Promise<{
  owner: StoredOwnerKeyPin;
  has_open_conflict: boolean;
} | null> {
  const storage_key = await get_pin_storage_key();
  const uid = await current_account_uid();
  const owner = await load_saved_pin<StoredOwnerKeyPin>(
    OWNER_KEY_PIN_PREFIX,
    storage_key,
    uid,
    pin_id,
  );

  if (!owner) return null;
  if (!every_saved_key && !owner.held && !owner.late && !owner.from_entry) {
    return null;
  }

  const named = await named_owner_key(storage_key, uid, pin_id);
  const proof = owner_key_proof(named, owner.fingerprint);

  return proof === "matched"
    ? null
    : {
        owner,
        has_open_conflict:
          proof === "conflict" && owner.settled_owner !== named,
      };
}

export async function is_owner_key_held(pin_id: string): Promise<boolean> {
  return (await load_unproven_owner_key(pin_id))?.owner.held === true;
}

export async function is_owner_key_awaiting_review(
  pin_id: string,
): Promise<boolean> {
  const found = await load_unproven_owner_key(pin_id, true);

  return found?.owner.late === true || found?.has_open_conflict === true;
}

export async function is_entry_owner_key_unproven(
  pin_id: string,
): Promise<boolean> {
  return (await load_unproven_owner_key(pin_id))?.owner.from_entry === true;
}

async function prove_offered_owner_key(
  pin_id: string,
  armored_public_key: string,
): Promise<OwnerKeyProof> {
  const storage_key = await get_pin_storage_key();
  const uid = await current_account_uid();

  return owner_key_proof(
    await named_owner_key(storage_key, uid, pin_id),
    await owner_key_fingerprint(armored_public_key),
  );
}

export async function is_offered_owner_key_unproven(
  pin_id: string,
  armored_public_key: string,
): Promise<boolean> {
  return (
    (await has_received_mail(pin_id)) &&
    (await prove_offered_owner_key(pin_id, armored_public_key)) === "unproven"
  );
}

export async function is_owner_key_disputed(
  pin_id: string,
  armored_public_key: string,
): Promise<boolean> {
  return (
    (await prove_offered_owner_key(pin_id, armored_public_key)) === "conflict"
  );
}

async function has_received_mail(pin_id: string): Promise<boolean> {
  const { read_identity_history } =
    await import("./sender_identity_authentication");

  return (await read_identity_history(pin_id))?.length !== 0;
}

export async function is_owner_key_evidence_readable(
  pin_id: string,
): Promise<boolean> {
  try {
    await read_owner_key_evidence(
      await get_pin_storage_key(),
      await current_account_uid(),
      pin_id,
    );

    return true;
  } catch {
    return false;
  }
}

export async function check_owner_key_pin(
  pin_id: string,
  armored_public_key: string,
  commit: boolean = true,
  hosted: boolean = false,
  identity_key?: string,
  opens_contact: boolean = false,
  reuses_session: boolean = false,
  from_entry: boolean = false,
): Promise<OwnerKeyPinStatus> {
  if (!pin_id || !armored_public_key) return "unknown";

  let storage_key: CryptoKey;
  let uid: string | null;
  let existing: StoredOwnerKeyPin | null | undefined;

  try {
    storage_key = await get_pin_storage_key();
    uid = await current_account_uid();
    existing = await load_saved_pin<StoredOwnerKeyPin>(
      OWNER_KEY_PIN_PREFIX,
      storage_key,
      uid,
      pin_id,
    );
  } catch {
    throw new KeyPinUnavailableError(pin_id);
  }

  await load_openpgp();

  let fingerprint: string;

  try {
    fingerprint = await owner_key_fingerprint(armored_public_key);
  } catch {
    return existing ? "changed" : "unknown";
  }

  if (existing) {
    if (existing.fingerprint !== fingerprint) return "changed";
    if (!commit || !hosted || existing.hosted) return "ok";
  }

  const proof = existing
    ? null
    : await first_owner_key_proof(
        storage_key,
        uid,
        pin_id,
        identity_key,
        fingerprint,
        opens_contact,
        reuses_session,
      );

  if (proof === "conflict") return "changed";
  if (!commit) return "first";

  const is_late =
    !existing &&
    proof === "unproven" &&
    ((await has_received_mail(pin_id)) ||
      (!opens_contact && (await has_identity_pin(storage_key, uid, pin_id))));

  try {
    await scoped_set(
      OWNER_KEY_PIN_PREFIX,
      uid,
      pin_id,
      {
        fingerprint,
        pinned_at: existing?.pinned_at ?? Date.now(),
        ...hosted_field(hosted),
        ...(existing?.held || proof === "unproven"
          ? { held: true as const }
          : {}),
        ...(existing?.late || is_late ? { late: true as const } : {}),
        ...((existing ? existing.from_entry : from_entry)
          ? { from_entry: true as const }
          : {}),
        ...settled_field(existing?.settled_owner),
      } satisfies StoredOwnerKeyPin,
      storage_key,
    );
  } catch {
    throw new KeyPinUnavailableError(pin_id);
  }

  return existing ? "ok" : "first";
}

export async function get_pinned_owner_key_fingerprint(
  pin_id: string,
): Promise<string | null> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await scoped_get<StoredOwnerKeyPin>(
      OWNER_KEY_PIN_PREFIX,
      uid,
      pin_id,
      storage_key,
    );

    return existing?.fingerprint ?? null;
  } catch {
    return null;
  }
}

export async function lookup_owner_key_pin(
  pin_id: string,
  refuse_unopenable: boolean = false,
): Promise<string | null | "unreadable"> {
  if (!pin_id) return null;

  try {
    const load = refuse_unopenable ? load_saved_pin : load_openable_pin;
    const existing = await load<StoredOwnerKeyPin>(
      OWNER_KEY_PIN_PREFIX,
      await get_pin_storage_key(),
      await current_account_uid(),
      pin_id,
    );

    return existing?.fingerprint ?? null;
  } catch {
    return "unreadable";
  }
}

export async function has_unopenable_saved_key(
  recipient: string,
): Promise<boolean> {
  const pin_id = recipient.trim().toLowerCase();

  if (!pin_id || !account_keys_fully_loaded()) return false;

  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();

    await load_pin(storage_key, uid, pin_id);
    await load_saved_pin<StoredOwnerKeyPin>(
      OWNER_KEY_PIN_PREFIX,
      storage_key,
      uid,
      pin_id,
    );

    return false;
  } catch (caught) {
    return caught instanceof KeyPinUnavailableError;
  }
}

export async function has_hosted_owner_key(pin_id: string): Promise<boolean> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_saved_pin<StoredOwnerKeyPin>(
      OWNER_KEY_PIN_PREFIX,
      storage_key,
      uid,
      pin_id,
    );

    return existing?.hosted === true;
  } catch {
    return true;
  }
}

export async function trust_recipient_keys(
  pin_id: string,
  kem_identity_key: string | null,
  armored_public_key: string | null,
  accepted_bundle: RecipientBundleBinding | null = null,
  address_rooted: boolean = false,
): Promise<void> {
  const storage_key = await get_pin_storage_key();
  const uid = await current_account_uid();
  const existing = await load_replaceable_pin<StoredIdentityPin>(
    IDENTITY_PIN_PREFIX,
    storage_key,
    uid,
    pin_id,
  );
  const existing_owner = await load_replaceable_pin<StoredOwnerKeyPin>(
    OWNER_KEY_PIN_PREFIX,
    storage_key,
    uid,
    pin_id,
  );

  if (accepted_bundle) {
    await scoped_set(
      ACCEPTED_BUNDLE_PREFIX,
      uid,
      pin_id,
      {
        fingerprint: await bundle_binding_fingerprint(accepted_bundle),
        accepted_at: Date.now(),
      } satisfies StoredAcceptedBundle,
      storage_key,
    );
  } else {
    await scoped_delete(ACCEPTED_BUNDLE_PREFIX, uid, pin_id);
  }

  if (kem_identity_key) {
    await scoped_set(
      IDENTITY_PIN_PREFIX,
      uid,
      pin_id,
      {
        fingerprint: await compute_hash(base64_to_array(kem_identity_key)),
        verified: false,
        pinned_at: Date.now(),
        pq_seen: Boolean(existing?.pq_seen),
        ...signed_pq_field(existing?.pq_signed_seen),
        x3dh_seen: existing?.x3dh_seen,
        ...rooted_field(address_rooted),
      } satisfies StoredIdentityPin,
      storage_key,
    );
  } else if (!existing) {
    await scoped_delete(IDENTITY_PIN_PREFIX, uid, pin_id);
  }

  if (armored_public_key) {
    const named = await named_owner_key(storage_key, uid, pin_id);

    await scoped_set(
      OWNER_KEY_PIN_PREFIX,
      uid,
      pin_id,
      {
        fingerprint: await owner_key_fingerprint(armored_public_key),
        pinned_at: Date.now(),
        ...hosted_field(existing_owner?.hosted),
        ...settled_field(named),
      } satisfies StoredOwnerKeyPin,
      storage_key,
    );
  } else if (!existing_owner) {
    await scoped_delete(OWNER_KEY_PIN_PREFIX, uid, pin_id);
  }

  await scoped_delete(IDENTITY_CHANGE_PREFIX, uid, pin_id);
  await scoped_delete(IDENTITY_UNTRUSTED_PREFIX, uid, pin_id);
  dismiss_peer_identity_event(pin_id);
}

function highest_x3dh_seen(
  stored: number | null | undefined,
  advertised: number | null | undefined,
): number {
  let highest = 1;

  for (const value of [stored, advertised]) {
    if (typeof value === "number" && Number.isFinite(value)) {
      highest = Math.max(highest, Math.floor(value));
    }
  }

  return highest;
}

export async function remembered_peer_x3dh_version(
  pin_id: string,
): Promise<number> {
  try {
    if (!pin_id) return 1;

    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    return highest_x3dh_seen(existing?.x3dh_seen, null);
  } catch {
    return 1;
  }
}

export async function has_peer_signed_pq(pin_id: string): Promise<boolean> {
  try {
    if (!pin_id) return false;

    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    return existing?.pq_signed_seen === true;
  } catch {
    return false;
  }
}

export async function has_peer_advertised_pq(pin_id: string): Promise<boolean> {
  try {
    if (!pin_id) return false;

    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    return existing?.pq_seen === true;
  } catch {
    return false;
  }
}

export async function get_pinned_identity_fingerprint(
  pin_id: string,
): Promise<string | null> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    return existing?.fingerprint ?? null;
  } catch {
    return null;
  }
}

export async function get_identity_pin_record(
  pin_id: string,
): Promise<IdentityPinRecord | null> {
  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    if (!existing) return null;

    return {
      fingerprint: existing.fingerprint,
      rotated: existing.rotated === true,
      address_rooted: existing.address_rooted === true,
    };
  } catch {
    return null;
  }
}

export async function lookup_identity_pin_record(
  pin_id: string,
): Promise<IdentityPinLookup> {
  if (!pin_id) return null;

  try {
    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();
    const existing = await load_pin(storage_key, uid, pin_id);

    if (!existing) return null;

    return {
      fingerprint: existing.fingerprint,
      rotated: existing.rotated === true,
      address_rooted: existing.address_rooted === true,
    };
  } catch {
    return "unreadable";
  }
}

export async function get_identity_change(
  pin_id: string,
): Promise<IdentityChangeRecord | null> {
  try {
    if (!pin_id) return null;

    const storage_key = await get_pin_storage_key();
    const uid = await current_account_uid();

    return await scoped_get<IdentityChangeRecord>(
      IDENTITY_CHANGE_PREFIX,
      uid,
      pin_id,
      storage_key,
    );
  } catch {
    return null;
  }
}

export async function acknowledge_identity_change(
  pin_id: string,
): Promise<void> {
  if (!pin_id) return;

  const uid = await current_account_uid();

  await scoped_delete(IDENTITY_CHANGE_PREFIX, uid, pin_id);
  dismiss_peer_identity_event(pin_id);
  await accept_rotated_pin(uid, pin_id);
}

async function accept_rotated_pin(uid: string | null, pin_id: string): Promise<void> {
  try {
    const storage_key = await get_pin_storage_key();
    const pin = await load_pin(storage_key, uid, pin_id);
    if (!pin?.rotated) return;
    await scoped_set(
      IDENTITY_PIN_PREFIX,
      uid,
      pin_id,
      {
        fingerprint: pin.fingerprint,
        verified: pin.verified,
        pinned_at: pin.pinned_at,
        pq_seen: pin.pq_seen,
        ...signed_pq_field(pin.pq_signed_seen),
        x3dh_seen: pin.x3dh_seen,
        ...rooted_field(pin.address_rooted === true),
      } satisfies StoredIdentityPin,
      storage_key,
    );
  } catch {
    return;
  }
}

export async function reset_identity_pin(pin_id: string): Promise<void> {
  try {
    const uid = await current_account_uid();

    await scoped_delete(IDENTITY_PIN_PREFIX, uid, pin_id);
    await scoped_delete(IDENTITY_CHANGE_PREFIX, uid, pin_id);
    await scoped_delete(OWNER_KEY_PIN_PREFIX, uid, pin_id);
    await scoped_delete(IDENTITY_UNTRUSTED_PREFIX, uid, pin_id);
    await scoped_delete(ACCEPTED_BUNDLE_PREFIX, uid, pin_id);

    if (uid) {
      await scoped_delete(IDENTITY_PIN_PREFIX, null, pin_id);
    }
  } catch {
    /* best-effort */
  }
}
