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
import { get_current_account } from "./account_manager";
import {
  extract_username_from_email,
  get_recipient_public_key,
} from "./api/keys";
import { find_own_recipients } from "./calendar/own_addresses";
import { is_internal_recipient } from "./recipient_classification";
import { has_session } from "./saved_session";
import { create_error } from "./send_queue_types";
import {
  check_owner_key_pin,
  flag_recipient_untrusted,
  is_entry_owner_key_unproven,
  is_offered_owner_key_unproven,
  is_owner_key_awaiting_review,
  is_owner_key_evidence_readable,
  is_owner_key_held,
  is_recipient_flagged_untrusted,
  lookup_identity_pin_record,
  lookup_owner_key_pin,
} from "./crypto/ratchet_identity_pin";
import {
  did_prekey_bundle_lookup_fail,
  is_prekey_bundle_absent,
} from "./crypto/ratchet_prekey_bundle";
import { get_peer_identity_event } from "./crypto/ratchet_verification_status";
import { read_identity_history } from "./crypto/sender_identity_authentication";

import {
  is_ghost_email,
  looks_like_unregistered_ghost_email,
} from "@/stores/ghost_alias_store";
import { get_active_translations } from "@/lib/i18n/translations";
import { derive_own_public_key } from "@/utils/email_crypto";

export function plain_text_to_html(text: string): string {
  return text
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");
}

export async function resolve_username_for_key_lookup(
  email: string,
): Promise<string | null> {
  if (is_ghost_email(email)) {
    const account = await get_current_account();

    if (account?.user?.username) {
      return account.user.username;
    }
  }

  return extract_username_from_email(email);
}

export async function resolve_own_username_for_key_lookup(
  email: string,
): Promise<string | null> {
  if (is_ghost_email(email) || looks_like_unregistered_ghost_email(email)) {
    const account = await get_current_account();

    if (account?.user?.username) {
      return account.user.username;
    }
  }

  return extract_username_from_email(email);
}

export async function assert_owner_key_trusted(
  recipient: string,
  armored_public_key: string,
  opens_contact: boolean = false,
  reuses_session: boolean = false,
): Promise<void> {
  const pin_id = recipient.trim().toLowerCase();

  const owner_changed =
    (await check_owner_key_pin(
      pin_id,
      armored_public_key,
      true,
      true,
      undefined,
      opens_contact,
      reuses_session,
    )) === "changed";

  if (!owner_changed && !(await is_recipient_flagged_untrusted(pin_id))) {
    return;
  }

  await flag_recipient_untrusted(pin_id);

  throw create_error(
    "encryption_failed",
    get_active_translations().errors.recipient_key_untrusted,
  );
}

export type IdentityPinPresence = "absent" | "present" | "unreadable";

export async function owner_key_pinned_before_send(
  recipient: string,
): Promise<boolean> {
  const found = await lookup_owner_key_pin(
    recipient.trim().toLowerCase(),
    true,
  );

  if (found === "unreadable") {
    throw create_error(
      "encryption_failed",
      get_active_translations().errors.key_trust_check_failed,
    );
  }

  return found !== null;
}

export async function identity_pin_before_send(
  recipient: string,
): Promise<IdentityPinPresence> {
  const found = await lookup_identity_pin_record(
    recipient.trim().toLowerCase(),
  );

  if (found === "unreadable") return "unreadable";

  return found ? "present" : "absent";
}

export type SenderHistory = "none" | "known" | "unreadable";

export async function sender_history_before_send(
  recipient: string,
  sender_email: string | null,
): Promise<SenderHistory> {
  const history = await read_identity_history(recipient.trim().toLowerCase());

  if (history === null) return "unreadable";

  if (history.length > 0) return "known";

  return sender_email !== null && (await has_session(recipient, sender_email))
    ? "known"
    : "none";
}

export async function known_sender_history(
  recipient: string,
  sender_email: string | null,
): Promise<SenderHistory> {
  if (await owner_key_pinned_before_send(recipient)) return "none";
  if ((await identity_pin_before_send(recipient)) !== "absent") return "none";

  return sender_history_before_send(recipient, sender_email);
}

export async function refuse_known_sender(
  recipient: string,
  history: SenderHistory,
): Promise<void> {
  if (history === "none") return;

  const { errors } = get_active_translations();

  if (history === "unreadable") {
    throw create_error("encryption_failed", errors.key_trust_check_failed);
  }

  await flag_recipient_untrusted(recipient.trim().toLowerCase());

  throw create_error("encryption_failed", errors.recipient_key_untrusted);
}

async function is_contact_history_readable(
  recipient: string,
): Promise<boolean> {
  return (
    (await sender_history_before_send(recipient, null)) !== "unreadable" &&
    (await is_owner_key_evidence_readable(recipient.trim().toLowerCase()))
  );
}

export async function find_first_contacts(
  recipients: string[],
): Promise<Set<string>> {
  const found = new Set<string>();

  for (const recipient of recipients.filter(is_internal_recipient)) {
    if (
      (await identity_pin_before_send(recipient)) === "absent" &&
      !(await owner_key_pinned_before_send(recipient)) &&
      (await is_contact_history_readable(recipient))
    ) {
      found.add(recipient.trim().toLowerCase());
    }
  }

  return found;
}

const waiting_file_keys = new Set<string>();

export function take_waiting_file_key(recipient: string): boolean {
  return waiting_file_keys.delete(recipient.trim().toLowerCase());
}

async function refuse_unreviewed_file_key(
  recipient: string,
  armored_public_key: string,
  opens_contact: boolean,
): Promise<void> {
  const { errors } = get_active_translations();
  const pin_id = recipient.trim().toLowerCase();
  const is_saved = await owner_key_pinned_before_send(recipient);
  const presence = await identity_pin_before_send(recipient);

  if (
    presence === "unreadable" ||
    !(await is_contact_history_readable(recipient))
  ) {
    throw create_error("encryption_failed", errors.key_trust_check_failed);
  }

  const needs_review = is_saved
    ? await is_owner_key_awaiting_review(pin_id)
    : (presence === "present" && !opens_contact) ||
      (await is_offered_owner_key_unproven(pin_id, armored_public_key));

  if (!needs_review) return;

  waiting_file_keys.add(pin_id);

  throw create_error("encryption_failed", errors.recipient_key_unconfirmed);
}

async function refuse_held_account_key(recipient: string): Promise<void> {
  const pin_id = recipient.trim().toLowerCase();

  if (!(await is_owner_key_held(pin_id))) return;

  const { errors } = get_active_translations();
  const username = await resolve_username_for_key_lookup(recipient);

  if (!username || did_prekey_bundle_lookup_fail(username, recipient)) {
    throw create_error("encryption_failed", errors.key_trust_check_failed);
  }

  await flag_recipient_untrusted(pin_id);

  throw create_error("encryption_failed", errors.recipient_key_untrusted);
}

export async function assert_pgp_fallback_allowed(
  recipient: string,
  owner_pinned_before_send?: boolean,
  identity_before_send?: IdentityPinPresence,
  history_before_send?: SenderHistory,
): Promise<void> {
  const owner_pinned =
    owner_pinned_before_send ?? (await owner_key_pinned_before_send(recipient));

  if (
    owner_pinned &&
    !(await is_entry_owner_key_unproven(recipient.trim().toLowerCase()))
  ) {
    return refuse_held_account_key(recipient);
  }

  const presence =
    identity_before_send ?? (await identity_pin_before_send(recipient));

  if (presence === "absent") {
    return refuse_known_sender(
      recipient,
      history_before_send ??
        (await sender_history_before_send(recipient, null)),
    );
  }

  const pin_id = recipient.trim().toLowerCase();

  const username = await resolve_username_for_key_lookup(recipient);

  if (
    presence === "present" &&
    (get_peer_identity_event(pin_id)?.event === "downgraded" ||
      (username && is_prekey_bundle_absent(username, recipient)))
  ) {
    await flag_recipient_untrusted(pin_id);
  }

  const { errors } = get_active_translations();

  throw create_error(
    "encryption_failed",
    presence === "present"
      ? errors.recipient_key_untrusted
      : errors.key_trust_check_failed,
  );
}

export async function fetch_internal_public_keys(
  recipients: string[],
  first_contacts: ReadonlySet<string> = new Set(),
  sender_email: string | null = null,
): Promise<string[]> {
  const internal_recipients = recipients.filter(is_internal_recipient);
  const public_keys: string[] = [];

  if (internal_recipients.length === 0) return public_keys;

  const own_recipients = await find_own_recipients(
    internal_recipients,
    sender_email,
  );

  if (own_recipients.size > 0) {
    const own_key = await derive_own_public_key();

    if (!own_key) {
      throw create_error(
        "encryption_failed",
        get_active_translations().errors.cannot_send_no_recipient_keys,
      );
    }

    public_keys.push(own_key);
  }

  for (const recipient of internal_recipients) {
    if (own_recipients.has(recipient.trim().toLowerCase())) continue;

    const username = await resolve_username_for_key_lookup(recipient);

    if (!username) {
      throw create_error(
        "encryption_failed",
        get_active_translations().errors.cannot_send_no_recipient_keys,
      );
    }

    const key_response = await get_recipient_public_key(username, recipient);

    if (key_response.error || !key_response.data) {
      throw create_error(
        "encryption_failed",
        get_active_translations().errors.cannot_send_no_recipient_keys,
      );
    }

    const opens_contact = first_contacts.has(recipient.trim().toLowerCase());

    await refuse_unreviewed_file_key(
      recipient,
      key_response.data.public_key,
      opens_contact,
    );
    await assert_owner_key_trusted(
      recipient,
      key_response.data.public_key,
      opens_contact,
      sender_email !== null && (await has_session(recipient, sender_email)),
    );
    public_keys.push(key_response.data.public_key);
  }

  return public_keys;
}
