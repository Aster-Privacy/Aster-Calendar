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
  get_derived_encryption_key,
  has_vault_in_memory,
} from "./memory_key_store";
import { lookup_owner_key_pin } from "./ratchet_identity_pin";
import { SESSION_OWNER_PREFIX, scoped_get, scoped_set } from "./storage_key_names";

import { ignore_error } from "@/lib/ignore_error";
import { zero_uint8_array } from "@/services/crypto/secure_memory";

async function owner_storage_key(): Promise<CryptoKey | null> {
  if (!has_vault_in_memory()) return null;

  const raw = get_derived_encryption_key();

  if (!raw) return null;

  try {
    return await crypto.subtle.importKey(
      "raw",
      raw,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    zero_uint8_array(raw);
  }
}

async function current_uid(): Promise<string | null> {
  const { get_current_account_id } = await import("@/services/account_manager");

  return get_current_account_id();
}

async function pinned_owner(sender_email: string): Promise<string | null> {
  const pin = await lookup_owner_key_pin(sender_email.toLowerCase());

  return pin === "unreadable" ? null : pin;
}

function read_owner(
  conversation_id: string,
  uid: string | null,
  storage_key: CryptoKey,
): Promise<string | null> {
  return scoped_get<string>(
    SESSION_OWNER_PREFIX,
    uid,
    conversation_id,
    storage_key,
    { include_unscoped: false },
  );
}

export async function remember_session_owner(
  conversation_id: string,
  sender_email: string,
): Promise<void> {
  try {
    const owner = await pinned_owner(sender_email);
    const storage_key = owner ? await owner_storage_key() : null;

    if (!storage_key) return;

    const uid = await current_uid();

    if ((await read_owner(conversation_id, uid, storage_key)) === owner) return;

    await scoped_set(
      SESSION_OWNER_PREFIX,
      uid,
      conversation_id,
      owner,
      storage_key,
    );
  } catch (caught) {
    ignore_error("services/crypto/session_owner:remember", caught);
  }
}

export async function session_belongs_to_sender(
  conversation_id: string,
  sender_email: string,
): Promise<boolean> {
  try {
    const owner = await pinned_owner(sender_email);
    const storage_key = owner ? await owner_storage_key() : null;

    if (!storage_key) return false;

    return (
      (await read_owner(conversation_id, await current_uid(), storage_key)) ===
      owner
    );
  } catch {
    return false;
  }
}
