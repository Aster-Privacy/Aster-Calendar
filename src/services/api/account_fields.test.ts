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
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  array_to_base64,
  base64_to_array,
  decrypt_alias,
  encrypt_alias_field,
} from "./aliases/crypto";
import { decrypt_contact, encrypt_contact_data } from "./contacts";

const state = vi.hoisted(() => ({
  owner: "alice",
  epoch: 1,
  key: null as CryptoKey | null,
}));

vi.mock("@/services/crypto/memory_key_store", async (original) => ({
  ...(await original<typeof import("@/services/crypto/memory_key_store")>()),
  get_vault_owner_id: () => state.owner,
  get_vault_account_epoch: () => state.epoch,
  get_or_create_derived_encryption_crypto_key: async () => state.key,
  get_derived_encryption_key: () => new Uint8Array(32).fill(7),
}));

const bytes = (text: string) => new TextEncoder().encode(text);

async function seal(text: string, context = "") {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const prefix = context === "marked" ? "ASTERR02" : "";
  const additionalData = bytes(
    prefix ? "aster-resealed-field-v2:ASTERR02" : context,
  );
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData },
    state.key!,
    bytes(text),
  );

  return [
    array_to_base64(
      new Uint8Array([...bytes(prefix), ...new Uint8Array(data)]),
    ),
    array_to_base64(iv),
  ];
}

describe("account field reads", () => {
  beforeEach(async () => {
    state.owner = "alice";
    state.key = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  });

  it.each([
    "",
    "marked",
    "aster-field-v2|kind=contact|field=data|record=alice/one",
  ])("reads contact %s", async (context) => {
    const [encrypted_data, data_nonce] = await seal(
      JSON.stringify({ first_name: "Ada" }),
      context,
    );
    const row = { id: "one", encrypted_data, data_nonce } as Parameters<
      typeof decrypt_contact
    >[0];

    expect((await decrypt_contact(row)).first_name).toBe("Ada");
    if (context.startsWith("aster")) {
      await expect(decrypt_contact({ ...row, id: "two" })).rejects.toThrow();
      state.owner = "bob";
      await expect(decrypt_contact(row)).rejects.toThrow();
    }
  });

  it("uses both alias field names", async () => {
    const [encrypted_local_part, local_part_nonce] = await seal(
      "inbox",
      "aster-field-v2|kind=alias|field=local_part|record=alice/one",
    );
    const [encrypted_display_name, display_name_nonce] = await seal(
      "Ada",
      "aster-field-v2|kind=alias|field=display_name|record=alice/one",
    );
    const row = {
      id: "one",
      encrypted_local_part,
      local_part_nonce,
      encrypted_display_name,
      display_name_nonce,
    } as Parameters<typeof decrypt_alias>[0];

    expect(await decrypt_alias(row)).toMatchObject({
      local_part: "inbox",
      display_name: "Ada",
    });
    expect(
      (
        await decrypt_alias({
          ...row,
          encrypted_display_name: encrypted_local_part,
          display_name_nonce: local_part_nonce,
        })
      ).display_name,
    ).toBeUndefined();
  });

  it("reads generated names only without a local part nonce", async () => {
    const [encrypted_local_part, local_part_nonce] = await seal(
      "inbox",
      "aster-field-v2|kind=alias|field=local_part|record=alice/one",
    );
    const row = {
      id: "one",
      is_random: true,
      encrypted_local_part,
      local_part_nonce,
    } as Parameters<typeof decrypt_alias>[0];

    expect((await decrypt_alias(row)).local_part).toBe("inbox");
    expect(
      (
        await decrypt_alias({
          ...row,
          local_part_nonce: "",
          encrypted_local_part: btoa("generated"),
        })
      ).local_part,
    ).toBe("generated");
  });

  async function open_with(context: string, encrypted: string, nonce: string) {
    const plaintext = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: base64_to_array(nonce),
        additionalData: bytes(context),
      },
      state.key!,
      base64_to_array(encrypted),
    );

    return new TextDecoder().decode(plaintext);
  }

  it("keeps a bound contact bound when it is saved again", async () => {
    const context = "aster-field-v2|kind=contact|field=data|record=alice/kept";
    const [encrypted_data, data_nonce] = await seal(
      JSON.stringify({ first_name: "Ada" }),
      context,
    );
    const contact = await decrypt_contact({
      id: "kept",
      encrypted_data,
      data_nonce,
    } as Parameters<typeof decrypt_contact>[0]);
    const saved = await encrypt_contact_data(contact, "kept");

    expect(
      JSON.parse(
        await open_with(context, saved.encrypted_data, saved.data_nonce),
      ).first_name,
    ).toBe("Ada");
  });

  it("keeps bound alias fields bound and older ones unbound", async () => {
    const context =
      "aster-field-v2|kind=alias|field=display_name|record=alice/kept";
    const [encrypted_local_part, local_part_nonce] = await seal("inbox");
    const [encrypted_display_name, display_name_nonce] = await seal(
      "Ada",
      context,
    );

    await decrypt_alias({
      id: "kept",
      encrypted_local_part,
      local_part_nonce,
      encrypted_display_name,
      display_name_nonce,
    } as Parameters<typeof decrypt_alias>[0]);

    const name = await encrypt_alias_field("Grace", "kept", "display_name");
    const local = await encrypt_alias_field("inbox", "kept", "local_part");

    expect(await open_with(context, name.encrypted, name.nonce)).toBe("Grace");
    expect(await open_with("", local.encrypted, local.nonce)).toBe("inbox");
  });

  it("discards a read if the account changes and returns", async () => {
    const [encrypted_data, data_nonce] = await seal("{}");
    const result = decrypt_contact({
      id: "one",
      encrypted_data,
      data_nonce,
    } as Parameters<typeof decrypt_contact>[0]);

    state.epoch++;
    await expect(result).rejects.toThrow();
  });
});
