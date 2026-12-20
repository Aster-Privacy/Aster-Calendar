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

const encoder = new TextEncoder();
const prefix = encoder.encode("ASTERR02");
const resealed = encoder.encode("aster-resealed-field-v2:ASTERR02");

export function account_field_reader() {
  const epoch = get_vault_account_epoch();
  const owner = get_vault_owner_id();

  function current() {
    return (
      epoch === get_vault_account_epoch() && owner === get_vault_owner_id()
    );
  }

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
    field: "local_part" | "display_name" | "data",
  ): Promise<ArrayBuffer> {
    if (!current()) throw new Error("Account changed");

    const marked = prefix.every((byte, index) => ciphertext[index] === byte);
    let additionalData = resealed;

    if (!marked) {
      try {
        return checked(
          await decrypt_aes_gcm_with_fallback(key, ciphertext, iv),
        );
      } catch (error) {
        if (!current() || !owner || !id || /[|/]/.test(owner + id)) throw error;

        const kind = field === "data" ? "contact" : "alias";

        additionalData = encoder.encode(
          `aster-field-v2|kind=${kind}|field=${field}|record=${owner}/${id}`,
        );
      }
    }

    const data = marked ? ciphertext.subarray(prefix.length) : ciphertext;

    for (const candidate of [key, ...get_legacy_crypto_keys()]) {
      if (!current()) throw new Error("Account changed");

      try {
        return checked(
          await crypto.subtle.decrypt(
            { name: "AES-GCM", iv, additionalData },
            candidate,
            data,
          ),
        );
      } catch (error) {
        if (!current()) throw error;
      }
    }

    throw new Error("Cannot read account field");
  };
}
