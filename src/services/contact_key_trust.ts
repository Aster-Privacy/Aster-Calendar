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
import type { DirectoryEntry } from "./crypto/address_identity_directory";

import {
  resolve_recipient_bundle,
  resolve_recipient_identity,
} from "./crypto/address_identity_directory";
import { get_current_account_id } from "./account_manager";
import { verify_ratchet_prekey_bundle_detailed } from "./crypto/key_manager_pgp_signing";
import {
  clear_ratchet_lookup_misses,
  is_address_identity_absent,
} from "./crypto/ratchet_prekey_bundle";
import { is_entry_signed_by_owner } from "./crypto/address_entry_owner_binding";
import { base64_to_array, compute_hash } from "./crypto/key_manager_core";
import {
  has_unopenable_saved_key,
  is_owner_key_disputed,
  is_recipient_flagged_untrusted,
  lookup_identity_pin_record,
  lookup_owner_key_pin,
  owner_key_fingerprint,
  trust_recipient_keys,
  type RecipientBundleBinding,
} from "./crypto/ratchet_identity_pin";
import { load_openpgp } from "./crypto/openpgp_loader";
import { KeyPinUnavailableError } from "./crypto/ratchet_types";
import { get_recipient_public_key } from "./api/keys";
import { read_identity_history } from "./crypto/sender_identity_authentication";
import { resolve_username_for_key_lookup } from "./send_queue_recipients";

export interface ContactKeyFingerprint {
  prior: string | null;
  current: string;
}

export interface ContactKeyChange {
  email: string;
  saved_key_unreadable: boolean;
  removes_saved_key: boolean;
  unsigned?: boolean;
  account_only?: boolean;
  unconfirmed?: boolean;
  first_files?: boolean;
  fingerprints: ContactKeyFingerprint[];
}

export type ContactKeyPromptHandler = (
  change: ContactKeyChange,
) => Promise<boolean>;

export type ContactKeyReview = "trusted" | "declined" | "failed";

interface PublishedContactKeys {
  bundle: RecipientBundleBinding | null;
  address_rooted: boolean;
  owner_public_key: string | null;
  owner_signed: boolean;
}

let prompt_handler: ContactKeyPromptHandler | null = null;

export function set_contact_key_prompt_handler(
  handler: ContactKeyPromptHandler | null,
): void {
  prompt_handler = handler;
}

async function is_signed_by_owner(
  pin_id: string,
  { entry, scoped }: { entry: DirectoryEntry; scoped: boolean },
  owner_public_key: string,
): Promise<boolean> {
  if (scoped) return is_entry_signed_by_owner(pin_id, entry, owner_public_key);

  const { verdict } = await verify_ratchet_prekey_bundle_detailed(
    entry.signed_prekey_signature,
    entry.kem_identity_key,
    entry.signed_prekey,
    owner_public_key,
    entry.pq_kem_public_key ?? null,
  );

  return verdict === "verified";
}

async function fetch_published_keys(
  username: string,
  pin_id: string,
): Promise<PublishedContactKeys> {
  clear_ratchet_lookup_misses();

  const published =
    (await resolve_recipient_bundle(username, pin_id)) ??
    (await resolve_recipient_identity(username, pin_id));

  if (!published && !is_address_identity_absent(username, pin_id)) {
    throw new Error("contact key lookup failed");
  }

  const owner = await get_recipient_public_key(username, pin_id);
  const owner_absent = owner.code === "NOT_FOUND" || owner.status === 404;
  const owner_public_key = owner.data?.public_key ?? null;

  if (!owner_public_key && !owner_absent) {
    throw new Error("contact key lookup failed");
  }

  return {
    bundle: published && {
      kem_identity_key: published.entry.kem_identity_key,
      signed_prekey: published.entry.signed_prekey,
      signed_prekey_signature: published.entry.signed_prekey_signature,
      pq_kem_public_key: published.entry.pq_kem_public_key ?? null,
    },
    address_rooted: published?.scoped ?? false,
    owner_public_key,
    owner_signed:
      published !== null &&
      owner_public_key !== null &&
      (await is_signed_by_owner(pin_id, published, owner_public_key)),
  };
}

function same_published_keys(
  shown: PublishedContactKeys,
  current: PublishedContactKeys,
): boolean {
  return (
    shown.owner_public_key === current.owner_public_key &&
    shown.address_rooted === current.address_rooted &&
    shown.owner_signed === current.owner_signed &&
    shown.bundle?.kem_identity_key === current.bundle?.kem_identity_key &&
    shown.bundle?.signed_prekey === current.bundle?.signed_prekey &&
    shown.bundle?.signed_prekey_signature ===
      current.bundle?.signed_prekey_signature &&
    shown.bundle?.pq_kem_public_key === current.bundle?.pq_kem_public_key
  );
}

function base64_to_hex(value: string): string {
  return Array.from(base64_to_array(value), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function lacks_known_account_signature(
  owner_signed: boolean,
  saved_owner_key: string | null,
  owner_changed: boolean,
  identity_changed: boolean,
): boolean {
  if (!saved_owner_key) return false;
  if (owner_changed) return true;

  return identity_changed && !owner_signed;
}

async function describe_change(
  pin_id: string,
  published: PublishedContactKeys,
): Promise<ContactKeyChange> {
  const saved_key_unreadable = await has_unopenable_saved_key(pin_id);
  const saved_identity = await lookup_identity_pin_record(pin_id);
  const saved_owner = await lookup_owner_key_pin(pin_id, true);

  if (
    !saved_key_unreadable &&
    (saved_identity === "unreadable" || saved_owner === "unreadable")
  ) {
    throw new KeyPinUnavailableError(pin_id);
  }

  const saved_owner_key = saved_owner === "unreadable" ? null : saved_owner;
  let owner_changed = false;
  let identity_changed = false;
  const fingerprints: ContactKeyFingerprint[] = [];
  const add_fingerprint = (saved: string | null, current: string) => {
    fingerprints.push({ prior: saved === current ? null : saved, current });
  };

  if (published.owner_public_key) {
    await load_openpgp();
    const current = await owner_key_fingerprint(published.owner_public_key);

    add_fingerprint(saved_owner_key, current);
    owner_changed = saved_owner_key !== current;
  }

  if (published.bundle) {
    const current = await compute_hash(
      base64_to_array(published.bundle.kem_identity_key),
    );

    identity_changed =
      saved_identity === null ||
      saved_identity === "unreadable" ||
      saved_identity.fingerprint !== current;
    add_fingerprint(
      saved_identity && saved_identity !== "unreadable"
        ? base64_to_hex(saved_identity.fingerprint)
        : null,
      base64_to_hex(current),
    );
  }

  const account_only =
    !published.bundle &&
    saved_identity === null &&
    saved_owner === null &&
    ((await read_identity_history(pin_id))?.length ?? 0) > 0;

  const unsigned = lacks_known_account_signature(
    published.owner_signed,
    saved_owner_key,
    owner_changed,
    identity_changed,
  );
  const unconfirmed =
    published.owner_public_key !== null &&
    !saved_key_unreadable &&
    !account_only &&
    !unsigned &&
    fingerprints.every(({ prior }) => prior === null) &&
    !(await is_recipient_flagged_untrusted(pin_id));
  const first_files =
    unconfirmed &&
    !(await is_owner_key_disputed(pin_id, published.owner_public_key!));

  return {
    email: pin_id,
    saved_key_unreadable,
    removes_saved_key:
      (saved_identity === "unreadable" && !published.bundle) ||
      (saved_owner === "unreadable" && !published.owner_public_key),
    ...(unsigned ? { unsigned: true } : {}),
    ...(unconfirmed ? { unconfirmed: true } : {}),
    ...(first_files ? { first_files: true } : {}),
    ...(account_only ? { account_only: true } : {}),
    fingerprints,
  };
}

export async function review_contact_key(
  email: string,
): Promise<ContactKeyReview> {
  const pin_id = email.trim().toLowerCase();

  try {
    const username = await resolve_username_for_key_lookup(pin_id);

    if (!username || !prompt_handler) return "failed";

    const account_id = await get_current_account_id();
    const shown = await fetch_published_keys(username, pin_id);
    const change = await describe_change(pin_id, shown);

    if (change.fingerprints.length === 0 && !change.removes_saved_key) {
      return "failed";
    }

    if (!(await prompt_handler(change))) return "declined";

    const current = await fetch_published_keys(username, pin_id);

    if (!same_published_keys(shown, current)) return "failed";
    if ((await get_current_account_id()) !== account_id) return "failed";

    await trust_recipient_keys(
      pin_id,
      shown.bundle?.kem_identity_key ?? null,
      shown.owner_public_key,
      shown.bundle,
      shown.address_rooted,
    );

    return "trusted";
  } catch {
    return "failed";
  }
}
