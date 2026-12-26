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

import * as openpgp from "openpgp";
import { describe, expect, it, vi } from "vitest";

import owner_vector from "./__fixtures__/address_entry_owner_vector.json";
import {
  address_owner_binding_text,
  sign_entry_owner,
} from "./address_entry_owner_binding";
import { base64_to_array } from "./base64";

const h = vi.hoisted(() => ({ vault: null as EncryptedVault | null }));

vi.mock("./memory_key_store", async (import_original) => ({
  ...(await import_original<typeof import("./memory_key_store")>()),
  get_passphrase_from_memory: () => "binding passphrase",
  get_vault_from_memory: () => h.vault,
}));

vi.mock("./published_signing_key", () => ({
  select_published_signing_key: async (vault: EncryptedVault) =>
    vault.identity_key,
}));

const ADDRESS = "shop@astermail.org";

function b64(byte: number, length: number): string {
  return btoa(String.fromCharCode(...new Uint8Array(length).fill(byte)));
}

const ENTRY_KEYS = {
  kem_identity_key: b64(1, 65),
  signed_prekey: b64(2, 65),
  pq_kem_public_key: b64(3, 16),
};

const ENTRY = {
  ...ENTRY_KEYS,
  address: ADDRESS,
  signed_prekey_signature: "",
};

const MAIL_SIGNATURE_TYPES = [0, 1];
const MAIL_HASH_ALGORITHMS = [8, 9, 10, 12, 14];

async function passes_mail_owner_check(
  entry: typeof ENTRY,
  owner_signature: string,
  owner_public_key: string,
): Promise<boolean> {
  const now = new Date();
  const owner_key = await openpgp.readKey({ armoredKey: owner_public_key });

  if (await owner_key.isRevoked(undefined, undefined, now)) return false;
  await owner_key.verifyPrimaryKey(now);

  const message = await openpgp.readCleartextMessage({
    cleartextMessage: new TextDecoder().decode(
      base64_to_array(owner_signature),
    ),
  });
  const { signatures } = await openpgp.verify({
    message,
    verificationKeys: owner_key,
    date: now,
  });

  if (signatures.length === 0) return false;

  for (const signature of signatures) {
    if ((await signature.verified) !== true) return false;

    const packet = (await signature.signature).packets[0];
    const created = packet.created?.getTime() ?? 0;

    if (created <= 0 || created > now.getTime()) return false;
    if (packet.isExpired(now)) return false;
    if (!MAIL_SIGNATURE_TYPES.includes(Number(packet.signatureType))) {
      return false;
    }
    if (!MAIL_HASH_ALGORITHMS.includes(Number(packet.hashAlgorithm))) {
      return false;
    }
  }

  return message.getText() === address_owner_binding_text(entry.address, entry);
}

describe("address owner binding text", () => {
  it("equals the text Aster Mail signs for the same entry", () => {
    expect(address_owner_binding_text(ADDRESS, ENTRY_KEYS)).toBe(
      "aster/ratchet/address-owner/v1\n5187a47eedf576834adfba9a5441753d39207c6cf23222be15c2eeefa24a1d1e",
    );
    expect(
      address_owner_binding_text(ADDRESS, {
        ...ENTRY_KEYS,
        pq_kem_public_key: null,
      }),
    ).toBe(
      "aster/ratchet/address-owner/v1\n048d60390195f76f3bc11fe5329908c6ad27da7e226756f9beeef2181cb152b6",
    );
  });

  it("accepts a fixed entry and owner signature", async () => {
    const { entry, owner_signature, owner_public_key } = owner_vector;

    expect(entry).toEqual(ENTRY);
    expect(
      await passes_mail_owner_check(entry, owner_signature, owner_public_key),
    ).toBe(true);
    expect(
      await passes_mail_owner_check(
        { ...entry, signed_prekey: b64(9, 65) },
        owner_signature,
        owner_public_key,
      ),
    ).toBe(false);
  });

  it("produces a signature that the check in Aster Mail accepts", async () => {
    const owner_key = await openpgp.generateKey({
      type: "ecc",
      curve: "ed25519Legacy",
      userIDs: [{ name: "owner", email: "owner@example.com" }],
      passphrase: "binding passphrase",
      format: "armored",
    });

    h.vault = { identity_key: owner_key.privateKey } as EncryptedVault;

    const signature = await sign_entry_owner(h.vault, ENTRY);

    expect(signature).not.toBeNull();
    expect(
      await passes_mail_owner_check(ENTRY, signature!, owner_key.publicKey),
    ).toBe(true);
  });
});
