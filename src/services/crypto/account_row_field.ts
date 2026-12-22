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
  get_legacy_crypto_keys,
  decrypt_aes_gcm_with_fallback,
} from "./legacy_keks";
import {
  get_vault_account_epoch,
  get_vault_owner_id,
} from "./memory_key_store";
import { decrypt_with_candidates } from "./reencrypt_shared";
import { has_resealed_prefix } from "./resealed_field";

export type AccountField = "local_part" | "display_name" | "data";

export interface OpenedAccountRecord {
  plaintext: ArrayBuffer;
  additional_data?: Uint8Array;
}

const encoder = new TextEncoder();
const bound_rows = new Set<string>();
let bound_owner: string | null = null;
let bound_epoch = -1;

export function account_row_aad(
  owner: string | null | undefined,
  id: string | undefined,
  field: AccountField,
): Uint8Array | undefined {
  if (!owner || !id || /[|/]/.test(owner + id)) return undefined;

  const kind = field === "data" ? "contact" : "alias";

  return encoder.encode(
    `aster-field-v2|kind=${kind}|field=${field}|record=${owner}/${id}`,
  );
}

function is_bound(id: string | undefined, field: AccountField): boolean {
  return (
    !!id &&
    bound_owner !== null &&
    bound_owner === get_vault_owner_id() &&
    bound_epoch === get_vault_account_epoch() &&
    bound_rows.has(`${field}/${id}`)
  );
}

function remember_bound(id: string, field: AccountField): void {
  const owner = get_vault_owner_id();
  const epoch = get_vault_account_epoch();

  if (bound_owner !== owner || bound_epoch !== epoch) {
    bound_rows.clear();
    bound_owner = owner;
    bound_epoch = epoch;
  }

  bound_rows.add(`${field}/${id}`);
}

function account_snapshot() {
  const epoch = get_vault_account_epoch();
  const owner = get_vault_owner_id();

  function current(): boolean {
    return (
      epoch === get_vault_account_epoch() && owner === get_vault_owner_id()
    );
  }

  return { owner, current };
}

export function account_field_reader() {
  const { owner, current } = account_snapshot();

  function checked(data: ArrayBuffer) {
    if (current()) return data;

    new Uint8Array(data).fill(0);
    throw new Error("Account changed");
  }

  return async function read(
    key: CryptoKey,
    ciphertext: Uint8Array,
    iv: Uint8Array,
    id: string | undefined,
    field: AccountField,
  ): Promise<ArrayBuffer> {
    if (!current()) throw new Error("Account changed");

    const additional_data = account_row_aad(owner, id, field);

    if (!is_bound(id, field)) {
      try {
        return checked(
          await decrypt_aes_gcm_with_fallback(key, ciphertext, iv),
        );
      } catch (error) {
        if (
          !current() ||
          !additional_data ||
          has_resealed_prefix(ciphertext)
        ) {
          throw error;
        }
      }
    }

    if (!id || !additional_data) throw new Error("Cannot read account field");

    for (const candidate of [key, ...get_legacy_crypto_keys()]) {
      if (!current()) throw new Error("Account changed");

      try {
        const opened = checked(
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv, additionalData: additional_data },
            candidate,
            ciphertext,
          ),
        );

        remember_bound(id, field);

        return opened;
      } catch (error) {
        if (!current()) throw error;
      }
    }

    throw new Error("Cannot read account field");
  };
}

export async function write_account_field(
  load_key: () => Promise<CryptoKey>,
  plaintext: Uint8Array,
  id: string | undefined,
  field: AccountField,
): Promise<{ ciphertext: ArrayBuffer; nonce: Uint8Array }> {
  const { owner, current } = account_snapshot();
  const key = await load_key();
  const bound = is_bound(id, field);
  const sealed = await seal_account_record(key, {
    plaintext: plaintext.slice().buffer,
    additional_data: bound ? account_row_aad(owner, id, field) : undefined,
  });

  if (id && (!current() || bound !== is_bound(id, field))) {
    throw new Error("Account changed");
  }

  return sealed;
}

export async function open_account_record(
  candidates: CryptoKey[],
  ciphertext: Uint8Array,
  iv: Uint8Array,
  additional_data: Uint8Array | undefined,
): Promise<OpenedAccountRecord> {
  try {
    return {
      plaintext: await decrypt_with_candidates(candidates, ciphertext, iv),
    };
  } catch (error) {
    if (!additional_data) throw error;

    for (const candidate of candidates) {
      try {
        const plaintext = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv, additionalData: additional_data },
          candidate,
          ciphertext,
        );

        return { plaintext, additional_data };
      } catch {
        continue;
      }
    }

    throw error;
  }
}

export async function seal_account_record(
  key: CryptoKey,
  { plaintext, additional_data }: OpenedAccountRecord,
): Promise<{ ciphertext: ArrayBuffer; nonce: Uint8Array }> {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: nonce,
      ...(additional_data && { additionalData: additional_data }),
    },
    key,
    plaintext,
  );

  return { ciphertext, nonce };
}
