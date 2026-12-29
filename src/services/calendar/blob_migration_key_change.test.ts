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
import type { EncryptedVault } from "@/services/crypto/key_manager";

import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  base: null as CryptoKey | null,
  vault: null as unknown,
  account: "account-a",
  mark: vi.fn(async () => true),
  submit: vi.fn(async () => 0),
}));

vi.mock("@/services/crypto/legacy_keks", () => ({
  get_account_data_write_base_key: () => state.base,
  get_account_data_base_keys: () => (state.base ? [state.base] : []),
  get_account_data_crypto_keys: () => [],
  get_account_data_write_key: () => null,
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => state.vault,
  get_vault_owner_id: () => state.account,
}));

vi.mock("@/services/calendar/sync_engine", () => ({
  calendar_sync_engine: {
    current_account_id: () => state.account,
    mark_rows_for_reseal: state.mark,
    legacy_event_rows: () => [],
    legacy_calendar_rows: () => [],
  },
}));

vi.mock("@/services/calendar/mutation_queue", () => ({
  calendar_mutation_queue: { submit_rewrite: state.submit },
}));

const { migrate_legacy_calendar_blobs, reset_blob_migration_state } =
  await import("@/services/calendar/blob_migration");
const { clear_calendar_v3_keyring } =
  await import("@/services/calendar/calendar_crypto_v3");

function make_vault(seed: number): EncryptedVault {
  const secret = Uint8Array.from(
    { length: 2400 },
    (_, index) => (index + seed) % 251,
  );

  return {
    identity_key: "key-change-identity",
    ratchet_pq_identity_key: btoa(String.fromCharCode(...secret)),
  } as EncryptedVault;
}

describe("resealing after the calendar key changes", () => {
  beforeEach(async () => {
    state.base = await crypto.subtle.importKey(
      "raw",
      new Uint8Array(32).fill(7),
      "HKDF",
      false,
      ["deriveBits"],
    );
    state.account = "account-a";
    state.mark.mockClear();
    clear_calendar_v3_keyring();
    reset_blob_migration_state();
  });

  it("marks loaded items for resealing when the vault is replaced", async () => {
    state.vault = make_vault(1);
    await migrate_legacy_calendar_blobs();

    expect(state.mark).not.toHaveBeenCalled();

    state.vault = make_vault(2);
    await migrate_legacy_calendar_blobs();

    expect(state.mark).toHaveBeenCalledTimes(1);
  });

  it("tries again when the rows could not be marked", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    state.vault = make_vault(1);
    await migrate_legacy_calendar_blobs();
    state.mark.mockResolvedValueOnce(false);
    state.vault = make_vault(2);
    await migrate_legacy_calendar_blobs();
    vi.advanceTimersByTime(61_000);
    await migrate_legacy_calendar_blobs();
    vi.useRealTimers();

    expect(state.mark).toHaveBeenCalledTimes(2);
  });

  it("does nothing while the key stays the same", async () => {
    state.vault = make_vault(1);
    await migrate_legacy_calendar_blobs();
    await migrate_legacy_calendar_blobs();

    expect(state.mark).not.toHaveBeenCalled();
  });

  it("does not treat another account's key as a change", async () => {
    state.vault = make_vault(1);
    await migrate_legacy_calendar_blobs();
    state.account = "account-b";
    state.vault = make_vault(2);
    await migrate_legacy_calendar_blobs();

    expect(state.mark).not.toHaveBeenCalled();
  });
});
