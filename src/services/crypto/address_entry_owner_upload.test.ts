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

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  clear_address_identity_directory_state,
  ensure_address_entry,
} from "./address_identity_directory";
import vectors from "./address_identity_vectors.json";
import { base64_to_array } from "./base64";
import {
  generate_identity_keypair,
  verify_prekey_signature,
} from "./key_manager_pgp";
import { reset_published_signing_key_cache } from "./published_signing_key";

const h = vi.hoisted(() => ({
  passphrase: null as string | null,
  vault_in_memory: null as unknown,
  published_key: "",
  uploads: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => ({ user: { email: "jo@astermail.org" } }),
}));

vi.mock("@/services/api/keys", () => ({
  get_recipient_public_key: async () => ({
    data: { public_key: h.published_key },
  }),
}));

vi.mock("./memory_key_store", async (import_original) => ({
  ...(await import_original<typeof import("./memory_key_store")>()),
  get_passphrase_from_memory: () => h.passphrase,
  get_vault_from_memory: () => h.vault_in_memory,
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    put: async (_url: string, body: Record<string, unknown>) => {
      h.uploads.push(body);

      return { data: { success: true, active: true }, status: 200 };
    },
  },
}));

const PASSPHRASE = "entry owner passphrase";
const REFRESH_MS = 6 * 60 * 60 * 1000;
const ENTRY_ADDRESS = vectors.entry.address;
const SIGNED_TEXT =
  "aster/ratchet/address-owner/v1\n914b8805ff4f790b2896a150df0c010247950e15eb74f331973106b82f176af3";

function entry_uploads(): Array<Record<string, unknown>> {
  return h.uploads.filter((upload) => upload.address === ENTRY_ADDRESS);
}

async function is_signed_by_account(
  upload: Record<string, unknown>,
): Promise<boolean> {
  if (typeof upload.owner_signature !== "string") return false;

  return verify_prekey_signature(
    SIGNED_TEXT,
    new TextDecoder().decode(base64_to_array(upload.owner_signature)),
    h.published_key,
  );
}

describe("address entry upload", () => {
  let vault: EncryptedVault;

  beforeAll(async () => {
    const account_key = await generate_identity_keypair(
      "Jo",
      "jo@astermail.org",
      PASSPHRASE,
    );

    h.published_key = account_key.public_key;
    vault = {
      ...vectors.vault,
      identity_key: account_key.secret_key,
    } as unknown as EncryptedVault;
  }, 120_000);

  beforeEach(() => {
    h.passphrase = PASSPHRASE;
    h.vault_in_memory = vault;
    h.uploads.length = 0;
    clear_address_identity_directory_state();
    reset_published_signing_key_cache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("carries a signature made with the account key", async () => {
    expect(await ensure_address_entry(vault, vectors.address)).toBe(true);

    const [upload] = entry_uploads();

    expect(upload).toMatchObject(vectors.entry);
    expect(await is_signed_by_account(upload)).toBe(true);
  });

  it("still uploads when the vault has no account key", async () => {
    const keyless_vault = { ...vault, identity_key: "" };

    expect(await ensure_address_entry(keyless_vault, vectors.address)).toBe(
      true,
    );
    expect(entry_uploads()).toEqual([
      { ...vectors.entry, owner_signature: null },
    ]);
  });

  it("still uploads when the account key cannot be unlocked", async () => {
    h.passphrase = "wrong passphrase";

    expect(await ensure_address_entry(vault, vectors.address)).toBe(true);
    expect(entry_uploads()).toEqual([
      { ...vectors.entry, owner_signature: null },
    ]);
  });

  it("does not sign after another account's vault is loaded", async () => {
    h.vault_in_memory = { ...vault, identity_key: "another account key" };

    expect(await ensure_address_entry(vault, vectors.address)).toBe(true);
    expect(entry_uploads()).toEqual([
      { ...vectors.entry, owner_signature: null },
    ]);
  });

  it("adds the signature on the next refresh", async () => {
    const started_at = Date.now();

    h.passphrase = null;
    expect(await ensure_address_entry(vault, vectors.address)).toBe(true);

    h.passphrase = PASSPHRASE;
    vi.spyOn(Date, "now").mockReturnValue(started_at + REFRESH_MS + 60_000);
    expect(await ensure_address_entry(vault, vectors.address)).toBe(true);

    const uploads = entry_uploads();

    expect(uploads).toHaveLength(2);
    expect(uploads[0].owner_signature).toBeNull();
    expect(await is_signed_by_account(uploads[1])).toBe(true);
  });
});
