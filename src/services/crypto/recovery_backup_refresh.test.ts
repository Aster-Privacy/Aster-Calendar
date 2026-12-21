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

let owner: string | null = "user-1";
let account_epoch = 0;
const latest = vi.fn();
const record = vi.fn();
const memory = vi.fn();

vi.mock("./memory_key_store", () => ({
  get_vault_account_epoch: () => account_epoch,
  get_vault_from_memory: () => memory(),
  get_vault_owner_id: () => owner,
}));

vi.mock("./vault_cas_write", () => ({
  read_latest_vault: (...args: unknown[]) => latest(...args),
  write_vault_merged: (...args: unknown[]) => record(...args),
}));

vi.mock("./vault_generation", () => ({ is_rolled_back_vault: () => false }));

const save_recovery_backup = vi.fn();
const get_codes_status = vi.fn();
const build_backup_vault = vi.fn();
const encrypt_vault_backup = vi.fn();
const generate_all_recovery_shares = vi.fn();
const clear_recovery_key = vi.fn();
const recovery_key = new Uint8Array(32).fill(9);

vi.mock("../api/recovery", () => ({
  get_codes_status: (...args: unknown[]) => get_codes_status(...args),
  save_recovery_backup: (...args: unknown[]) => save_recovery_backup(...args),
}));

vi.mock("./backup_unlocked_keys", () => ({
  build_backup_vault: (...args: unknown[]) => build_backup_vault(...args),
}));

vi.mock("./recovery_key", () => ({
  generate_recovery_key: () => recovery_key,
  encrypt_vault_backup: (...args: unknown[]) => encrypt_vault_backup(...args),
  generate_all_recovery_shares: (...args: unknown[]) =>
    generate_all_recovery_shares(...args),
  clear_recovery_key: (key: Uint8Array) => clear_recovery_key(key),
}));

vi.mock("@/lib/ignore_error", () => ({ ignore_error: vi.fn() }));

import { refresh_recovery_backup } from "./recovery_backup_refresh";

const CODES = ["ASTER-AAAA-BBBB-CCCC-DDDD", "ASTER-EEEE-FFFF-GGGG-HHHH"];

function vault(recovery_codes: unknown[] = CODES) {
  return {
    identity_key: "identity",
    signed_prekey: "spk",
    signed_prekey_private: "spk-priv",
    recovery_codes: recovery_codes as string[],
    vault_format: 2,
    data_kek: "a2Vr",
  };
}

function current(generation = 8) {
  return { ...vault(), recovery_backup_generation: generation };
}

describe("refresh_recovery_backup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    account_epoch = 0;
    owner = "user-1";
    memory.mockReturnValue(null);
    record.mockResolvedValue({ status: "written" });
    latest.mockResolvedValue({
      vault: current(),
      encrypted_vault: "encrypted",
      vault_nonce: "nonce",
      vault_sha256: "snapshot",
    });
    build_backup_vault.mockImplementation(async (v: unknown) => ({
      ...(v as object),
      unlocked_keys: [["identity", "identity-open"]],
    }));
    encrypt_vault_backup.mockResolvedValue({
      encrypted_data: "evb",
      nonce: "vbn",
      salt: "rks",
    });
    generate_all_recovery_shares.mockResolvedValue([{ share_index: 0 }]);
    save_recovery_backup.mockResolvedValue({ data: { success: true } });
    get_codes_status.mockResolvedValue({ data: { verifier_salts: [null] } });
  });

  it("rewraps the backup for every current code without a vault update", async () => {
    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(true);

    expect(build_backup_vault).toHaveBeenCalledWith(vault(), "pass");
    expect(encrypt_vault_backup.mock.calls[0][1]).toBe(recovery_key);
    expect(get_codes_status).toHaveBeenCalledWith({ skip_cache: true });
    expect(generate_all_recovery_shares).toHaveBeenCalledWith(
      CODES,
      recovery_key,
      { include_code_hash: true },
    );
    expect(save_recovery_backup).toHaveBeenCalledWith("evb", "vbn", "rks", [
      { share_index: 0 },
    ]);
    expect(clear_recovery_key).toHaveBeenCalledWith(recovery_key);
  });

  it("reuses the salt of the current code set", async () => {
    get_codes_status.mockResolvedValue({
      data: { verifier_salts: ["c2FsdA==", "c2FsdA=="] },
    });

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(true);

    expect(generate_all_recovery_shares).toHaveBeenCalledWith(
      CODES,
      recovery_key,
      { verifier_salt: "c2FsdA==", include_code_hash: true },
    );
  });

  it("leaves the code hash out once the server no longer needs it", async () => {
    get_codes_status.mockResolvedValue({
      data: { verifier_salts: ["c2FsdA=="], code_hash_optional: true },
    });

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(true);

    expect(generate_all_recovery_shares).toHaveBeenCalledWith(
      CODES,
      recovery_key,
      { verifier_salt: "c2FsdA==", include_code_hash: false },
    );
  });

  it("keeps the code hash when the set is partly salted or the status fails", async () => {
    get_codes_status.mockResolvedValue({
      data: { verifier_salts: ["c2FsdA==", null], code_hash_optional: true },
    });

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(true);

    get_codes_status.mockRejectedValue(new Error("offline"));

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(true);

    expect(generate_all_recovery_shares.mock.calls.map((call) => call[2])).toEqual(
      [{ include_code_hash: true }, { include_code_hash: true }],
    );
  });

  it("does nothing when the vault holds no recovery codes", async () => {
    await expect(refresh_recovery_backup(vault([]), "pass")).resolves.toBe(
      false,
    );
    await expect(
      refresh_recovery_backup(vault(["", null]), "pass"),
    ).resolves.toBe(false);

    expect(save_recovery_backup).not.toHaveBeenCalled();
  });

  it("reports a rejected save and still clears the key", async () => {
    save_recovery_backup.mockResolvedValue({ error: "nope" });

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(false);
    expect(clear_recovery_key).toHaveBeenCalledWith(recovery_key);
  });

  it("swallows a failure while building the backup", async () => {
    build_backup_vault.mockRejectedValue(new Error("boom"));

    await expect(refresh_recovery_backup(vault(), "pass")).resolves.toBe(false);
    expect(save_recovery_backup).not.toHaveBeenCalled();
    expect(clear_recovery_key).toHaveBeenCalledWith(recovery_key);
  });

  it("updates the current backup before recording its generation", async () => {
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(true);
    expect(encrypt_vault_backup.mock.calls[0][2]).toEqual({
      user_id: "user-1",
      generation: 9,
    });
    expect(save_recovery_backup.mock.calls[0][4]).toEqual({
      refresh_only: true,
      expected_vault_sha256: "snapshot",
    });
    expect(record).toHaveBeenCalledWith(expect.objectContaining({
      user_id: "user-1",
      next: expect.objectContaining({
        recovery_backup_generation: 9,
        recovery_backup_v2: true,
      }),
      snapshot: expect.objectContaining({ vault_sha256: "snapshot" }),
      max_conflict_retries: 0,
    }));
    expect(record.mock.invocationCallOrder[0]).toBeGreaterThan(
      save_recovery_backup.mock.invocationCallOrder[0],
    );
  });

  it("opens the refreshed backup with its account and generation", async () => {
    const actual = await vi.importActual<typeof import("./recovery_key")>(
      "./recovery_key",
    );

    encrypt_vault_backup.mockImplementationOnce(actual.encrypt_vault_backup);
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(true);
    const [encrypted_data, nonce, salt] = save_recovery_backup.mock.calls[0];
    const opened = await actual.read_vault_backup(
      { encrypted_data, nonce, salt },
      recovery_key,
    );

    expect(opened.user_id).toBe("user-1");
    expect(opened.generation).toBe(9);
    expect(opened.vault.recovery_codes).toEqual(CODES);
  });

  it("continues after an interrupted generation save", async () => {
    record.mockResolvedValueOnce({ status: "conflict" });
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(false);
    save_recovery_backup.mockResolvedValueOnce({
      status: 409,
      server_code: "RECOVERY_BACKUP_OUTDATED",
      details: { backup_generation: 9 },
    });
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(true);
    expect(encrypt_vault_backup.mock.calls.map((args) => args[2].generation))
      .toEqual([9, 9, 10]);
    expect(record.mock.calls[1][0].next.recovery_backup_generation).toBe(10);
  });

  it("stops if the reported generation differs from the attempted one", async () => {
    save_recovery_backup.mockResolvedValueOnce({
      status: 409,
      server_code: "RECOVERY_BACKUP_OUTDATED",
      details: { backup_generation: 100 },
    });
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(false);
    expect(save_recovery_backup).toHaveBeenCalledTimes(1);
    expect(record).not.toHaveBeenCalled();
  });

  it("stops when a different account is open before upload", async () => {
    generate_all_recovery_shares.mockImplementationOnce(async () => {
      owner = "user-2";

      return [];
    });
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(false);
    expect(save_recovery_backup).not.toHaveBeenCalled();
    expect(record).not.toHaveBeenCalled();
  });

  it("stops before checking code status after returning to the same profile", async () => {
    encrypt_vault_backup.mockImplementationOnce(async () => {
      account_epoch += 2;

      return { encrypted_data: "evb", nonce: "vbn", salt: "rks" };
    });
    expect(await refresh_recovery_backup(current(), "pass")).toBe(false);
    expect(get_codes_status).not.toHaveBeenCalled();
    expect(save_recovery_backup).not.toHaveBeenCalled();
    expect(clear_recovery_key).toHaveBeenCalledWith(recovery_key);
  });

  it("leaves a legacy backup alone when the same profile reopens during refresh", async () => {
    generate_all_recovery_shares.mockImplementationOnce(async () => {
      account_epoch += 2;

      return [{ share_index: 0 }];
    });
    expect(await refresh_recovery_backup(vault(), "pass")).toBe(false);
    expect(save_recovery_backup).not.toHaveBeenCalled();
    expect(clear_recovery_key).toHaveBeenCalledWith(recovery_key);
  });

  it("does not retry an interrupted save from a previous session", async () => {
    save_recovery_backup.mockImplementationOnce(async () => {
      account_epoch += 2;

      return {
        status: 409,
        server_code: "RECOVERY_BACKUP_OUTDATED",
        details: { backup_generation: 9 },
      };
    });
    expect(await refresh_recovery_backup(current(), "pass")).toBe(false);
    expect(save_recovery_backup).toHaveBeenCalledTimes(1);
    expect(record).not.toHaveBeenCalled();
  });

  it("expires the pending vault write when the same profile reopens", async () => {
    record.mockImplementationOnce(async ({ still_current }) => {
      account_epoch += 2;

      return { status: still_current() ? "written" : "failed" };
    });
    expect(await refresh_recovery_backup(current(), "pass")).toBe(false);
    expect(record).toHaveBeenCalledTimes(1);
    expect(record.mock.calls[0][0].still_current()).toBe(false);
  });

  it("leaves another account alone if the viewer changes during upload", async () => {
    save_recovery_backup.mockImplementationOnce(async () => {
      owner = "user-2";

      return { data: { success: true } };
    });
    expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(false);
    expect(record).not.toHaveBeenCalled();
  });

  it("keeps the existing generation when the current vault is unavailable or older", async () => {
    for (const next of [null, { vault: current(7), vault_sha256: "old" },
      { vault: current(), vault_sha256: null },
      { vault: { ...current(), recovery_codes: [] }, vault_sha256: "new" }]) {
      latest.mockResolvedValueOnce(next);
      expect(await refresh_recovery_backup(current(), "pass", "user-1")).toBe(false);
    }
    expect(save_recovery_backup).not.toHaveBeenCalled();
  });

  it("keeps the format when the previous generation is missing", async () => {
    const marked = { ...vault(), recovery_backup_v2: true };

    expect(await refresh_recovery_backup(marked, "pass", "user-1")).toBe(false);
    memory.mockReturnValue(current());
    expect(await refresh_recovery_backup(vault(), "pass", "user-1")).toBe(false);
    expect(save_recovery_backup).not.toHaveBeenCalled();
  });
});
