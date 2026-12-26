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
import type { EncryptedVault } from "./key_manager";

import { bytesToHex } from "@noble/hashes/utils.js";

import {
  entry_digest,
  type SignedAddressEntry,
} from "./address_identity_entry";
import { sign_cleartext } from "./key_manager_pgp_signing";
import {
  get_passphrase_from_memory,
  get_vault_from_memory,
} from "./memory_key_store";
import { select_bundle_signing_key } from "./ratchet_prekey_bundle";

const OWNER_BINDING_LABEL = "aster/ratchet/address-owner/v1";

type EntryKeys = Omit<
  SignedAddressEntry,
  "address" | "signed_prekey_signature"
>;

export function address_owner_binding_text(
  form: string,
  keys: EntryKeys,
): string {
  return `${OWNER_BINDING_LABEL}\n${bytesToHex(entry_digest(OWNER_BINDING_LABEL, form, keys))}`;
}

export async function sign_entry_owner(
  vault: EncryptedVault,
  entry: SignedAddressEntry,
): Promise<string | null> {
  const passphrase = get_passphrase_from_memory();

  if (!passphrase || !vault.identity_key) return null;
  if (get_vault_from_memory()?.identity_key !== vault.identity_key) return null;

  try {
    return await sign_cleartext(
      await select_bundle_signing_key(vault),
      passphrase,
      address_owner_binding_text(entry.address, entry),
    );
  } catch {
    return null;
  }
}
