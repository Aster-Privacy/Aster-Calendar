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
import { beforeAll, describe, expect, it } from "vitest";

import { decrypt_aes_gcm_with_fallback } from "./legacy_keks";
import { decrypt_with_candidates } from "./reencrypt_shared";

const encoder = new TextEncoder();
const iv = new Uint8Array(12).fill(7);
let key: CryptoKey;
let other_key: CryptoKey;

async function new_key() {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
    "encrypt",
    "decrypt",
  ]);
}

async function seal(context: string, prefix = "ASTERR02") {
  const sealed = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(context) },
    key,
    encoder.encode("kept text"),
  );

  return new Uint8Array([
    ...encoder.encode(prefix),
    ...new Uint8Array(sealed),
  ]);
}

function read_text(data: ArrayBuffer) {
  return new TextDecoder().decode(data);
}

describe("resealed fields", () => {
  beforeAll(async () => {
    key = await new_key();
    other_key = await new_key();
  });

  it("opens a resealed field with the current key", async () => {
    const field = await seal("aster-resealed-field-v2:ASTERR02");

    expect(read_text(await decrypt_aes_gcm_with_fallback(key, field, iv))).toBe(
      "kept text",
    );
  });

  it("opens a resealed field with any candidate key", async () => {
    const field = await seal("aster-resealed-field-v2:ASTERR02");

    expect(
      read_text(await decrypt_with_candidates([other_key, key], field, iv)),
    ).toBe("kept text");
  });

  it("still opens a field without the prefix", async () => {
    expect(
      read_text(
        await decrypt_aes_gcm_with_fallback(key, await seal("", ""), iv),
      ),
    ).toBe("kept text");
  });

  it("rejects a prefix on a field sealed for something else", async () => {
    await expect(
      decrypt_with_candidates([key], await seal("something else"), iv),
    ).rejects.toThrow();
  });
});
