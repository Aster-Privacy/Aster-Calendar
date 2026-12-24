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
import type { EncryptedVault } from "./key_manager_core";

import { sha256 } from "@noble/hashes/sha2.js";

import { array_to_base64, base64_to_array } from "./base64";
import { zero_uint8_array } from "./secure_memory";

const RETIRED_STORAGE_KEK_DOMAIN = "aster-retired-storage-kek-v1";

export function retired_storage_kek_id(raw: Uint8Array): string {
  const domain = new TextEncoder().encode(RETIRED_STORAGE_KEK_DOMAIN);
  const input = new Uint8Array(domain.length + 1 + raw.length);

  input.set(domain, 0);
  input.set(raw, domain.length + 1);

  try {
    return array_to_base64(sha256(input));
  } finally {
    zero_uint8_array(input);
  }
}

function encoded_id(encoded: string): string | null {
  let raw: Uint8Array;

  try {
    raw = base64_to_array(encoded);
  } catch {
    return null;
  }

  try {
    return raw.length > 0 ? retired_storage_kek_id(raw) : null;
  } finally {
    zero_uint8_array(raw);
  }
}

export function merge_retired_storage_kek_ids(
  ...lists: (readonly string[] | undefined)[]
): string[] {
  return [...new Set(lists.flatMap((list) => list ?? []))];
}

export function strip_retired_storage_keks(
  vault: EncryptedVault,
): EncryptedVault {
  const retired = new Set(vault.retired_storage_kek_ids ?? []);

  if (retired.size === 0 || !vault.legacy_keks) return vault;

  const legacy_keks = vault.legacy_keks.filter((entry) => {
    const id = encoded_id(entry.k);

    return id === null || !retired.has(id);
  });

  if (legacy_keks.length === vault.legacy_keks.length) return vault;

  return { ...vault, legacy_keks };
}
