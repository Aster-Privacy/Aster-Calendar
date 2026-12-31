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

import { beforeEach, describe, expect, it, vi } from "vitest";

const backed_up = vi.fn();
const written = vi.fn();
const pushed = vi.fn();
let server_vault: EncryptedVault;

vi.mock("../api/account_key", () => ({
  get_account_key_capabilities: () => Promise.resolve({ key_escrow: true }),
}));

vi.mock("../api/recovery", () => ({
  get_codes_status: () => Promise.resolve({ data: { verifier_salts: [] } }),
  get_recovery_escrow_state: () =>
    Promise.resolve({
      data: { escrow_public_key: null, token_versions: [] },
    }),
  put_recovery_escrow_public_key: () => Promise.resolve({ data: {} }),
  put_recovery_escrow_key: () => Promise.resolve({ data: {} }),
  save_recovery_backup: () => Promise.resolve({ data: { success: true } }),
}));

vi.mock("./account_key_token", () => ({
  open_account_key_token: () => Promise.resolve(new Uint8Array(32).fill(4)),
}));

vi.mock("./backup_unlocked_keys", () => ({
  build_backup_vault: (vault: EncryptedVault) => {
    backed_up(vault);

    return Promise.resolve(vault);
  },
}));

vi.mock("./recovery_key", () => ({
  clear_recovery_key: () => undefined,
  generate_recovery_key: () => new Uint8Array(32),
  encrypt_vault_backup: () =>
    Promise.resolve({ encrypted_data: "data", nonce: "nonce", salt: "salt" }),
  generate_all_recovery_shares: () => Promise.resolve([]),
}));

vi.mock("./vault_cas_write", () => ({
  read_latest_vault: () =>
    Promise.resolve({
      vault: server_vault,
      encrypted_vault: "cipher",
      vault_nonce: "nonce",
      vault_sha256: "digest",
    }),
  write_vault_merged: (input: { next: EncryptedVault }) => {
    written(input.next);

    return Promise.resolve({ status: "written", vault: input.next });
  },
}));

vi.mock("./vault_generation", () => ({
  is_rolled_back_vault: () => false,
}));

vi.mock("./memory_key_store", () => ({
  get_vault_from_memory: () => null,
  get_vault_owner_id: () => "5a1c3e7b-0d42-4f6a-8b19-7c2e9d4f0a63",
  get_vault_account_epoch: () => 1,
  is_vault_owned_by: () => true,
}));

vi.mock("./vault_write_lock", () => ({
  with_vault_write_lock: <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("./ensure_ratchet_keys", () => ({
  verify_vault_roundtrip: () => Promise.resolve(true),
  push_vault_to_server: (...args: unknown[]) => {
    pushed(args[4]);

    return Promise.resolve(args[4]);
  },
}));

vi.mock("./key_manager", async (import_original) => ({
  ...((await import_original()) as object),
  encrypt_vault: () =>
    Promise.resolve({ encrypted_vault: "cipher", vault_nonce: "nonce" }),
}));

import { sync_recovery_escrow } from "./recovery_escrow";
import {
  ESCROW_FORMAT,
  encode_escrow_seed,
  generate_escrow_seed,
} from "./recovery_key_escrow";

const USER_ID = "5a1c3e7b-0d42-4f6a-8b19-7c2e9d4f0a63";

describe("escrow format in the recovery backup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("records the format when the backup is built from the server vault", async () => {
    const vault = {
      identity_key: "identity",
      signed_prekey: "prekey",
      recovery_codes: ["code-a", "code-b"],
      recovery_backup_generation: 2,
      recovery_backup_v2: true,
      escrow_seed: encode_escrow_seed(generate_escrow_seed()),
    } as EncryptedVault;

    server_vault = { ...vault };

    expect(
      await sync_recovery_escrow(
        USER_ID,
        vault,
        "pass",
        { token: "armored", version: 3 } as never,
        [],
      ),
    ).toBe(true);

    expect(backed_up.mock.calls[0][0].escrow_format).toBe(ESCROW_FORMAT);
    expect(backed_up.mock.calls[0][0].recovery_backup_generation).toBe(3);
    expect(written.mock.calls[0][0].escrow_format).toBe(ESCROW_FORMAT);
  });
});
