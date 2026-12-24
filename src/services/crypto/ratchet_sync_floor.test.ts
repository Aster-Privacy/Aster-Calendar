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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type FloorVault = { ratchet_sync_floors?: Record<string, number> };

const state = vi.hoisted(() => ({
  owner: null as string | null,
  last_owner: null as string | null,
  vaults: {} as Record<string, FloorVault>,
  write: vi.fn(),
  raise_counter: vi.fn(async () => undefined),
}));

vi.mock("./memory_key_store", () => ({
  get_vault_from_memory: () =>
    state.owner === null ? null : (state.vaults[state.owner] ?? null),
  get_vault_owner_id: () => state.owner,
  get_last_vault_owner_id: () => state.last_owner,
}));

vi.mock("./vault_cas_write", () => ({ write_vault_merged: state.write }));

vi.mock("./ratchet_sync_counter", () => ({
  read_sync_counter: async () => 0,
  raise_sync_counter: state.raise_counter,
}));

type FloorModule = typeof import("./ratchet_sync_floor");

let floors: FloorModule;

function unlock(owner: string): void {
  state.owner = owner;
  state.last_owner = owner;
  state.vaults[owner] ??= {};
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.resetModules();
  state.vaults = {};
  state.raise_counter.mockClear();
  state.write.mockReset();
  state.write.mockImplementation(
    async (request: { next: FloorVault; user_id?: string }) => {
      state.vaults[request.user_id ?? ""] = request.next;

      return { status: "written" };
    },
  );
  unlock("account-a");
  floors = await import("./ratchet_sync_floor");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("ratchet sync floors stay with their account", () => {
  it("writes a queued floor into the vault of the open account", async () => {
    await floors.raise_sync_floor("conv", 7, { user_id: "account-a" });
    await floors.flush_vault_sync_floors();

    expect(state.vaults["account-a"].ratchet_sync_floors).toEqual({ conv: 7 });
    expect(state.raise_counter).toHaveBeenCalledTimes(1);
  });

  it("holds a queued floor until its account is open again", async () => {
    await floors.raise_sync_floor("conv", 7);
    unlock("account-b");
    await floors.flush_vault_sync_floors();

    expect(state.write).not.toHaveBeenCalled();
    await expect(floors.read_sync_floor("conv")).resolves.toBe(0);

    unlock("account-a");
    await expect(floors.read_sync_floor("conv")).resolves.toBe(7);
    await floors.flush_vault_sync_floors();

    expect(state.vaults["account-a"].ratchet_sync_floors).toEqual({ conv: 7 });
    expect(state.vaults["account-b"].ratchet_sync_floors).toBeUndefined();
  });

  it("keeps the floor when the account changes as the write starts", async () => {
    await floors.raise_sync_floor("conv", 7);
    const flush = floors.flush_vault_sync_floors();

    unlock("account-b");
    await flush;

    expect(state.write).not.toHaveBeenCalled();

    unlock("account-a");
    await floors.flush_vault_sync_floors();

    expect(state.vaults["account-a"].ratchet_sync_floors).toEqual({ conv: 7 });
  });

  it("files a late reply under the account that started the sync", async () => {
    unlock("account-b");
    await floors.raise_sync_floor("conv", 9, { user_id: "account-a" });

    expect(state.raise_counter).not.toHaveBeenCalled();
    await expect(floors.read_sync_floor("conv")).resolves.toBe(0);

    unlock("account-a");
    await expect(floors.read_sync_floor("conv")).resolves.toBe(9);
  });
});
