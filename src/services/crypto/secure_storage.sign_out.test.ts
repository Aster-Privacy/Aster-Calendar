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
import { describe, it, expect, vi } from "vitest";

vi.mock("./device_key_store", () => ({
  get_device_wrap_key: vi.fn(async () => null),
  clear_device_wrap_key_cache: vi.fn(),
  delete_device_wrap_key: vi.fn(async () => undefined),
}));

vi.mock("./encrypted_storage", async (load_original) => ({
  ...(await load_original<typeof import("./encrypted_storage")>()),
  encrypted_clear_all: vi.fn(async () => undefined),
  delete_database: vi.fn(async () => {
    throw new Error("database still present");
  }),
}));

const { secure_clear_local_storage, wipe_all_storage } = await import(
  "./secure_storage"
);

describe("storage cleanup", () => {
  it("finishes the cleanup and reports a database that was not deleted", async () => {
    const delete_spy = vi
      .spyOn(indexedDB, "deleteDatabase")
      .mockImplementation(() => {
        const request = {} as IDBOpenDBRequest;

        queueMicrotask(() => request.onsuccess?.(new Event("success")));

        return request;
      });

    localStorage.setItem("astermail_vault_nonce", "temporary");
    try {
      await expect(wipe_all_storage()).rejects.toThrow(
        "database still present",
      );
      expect(localStorage.getItem("astermail_vault_nonce")).toBeNull();
    } finally {
      delete_spy.mockRestore();
    }
  });

  it("retains account checkpoints and removes private session data", () => {
    const prefixes = [
      "astermail_vault_generation_",
      "astermail_vault_lineage_",
      "astermail_vault_retired_lineage_",
      "aster_calendar_v3_floor:",
      "aster_calendar_prefs_floor:",
    ];
    const keys = prefixes.map((prefix) => prefix + "account");
    for (const key of keys) localStorage.setItem(key, "checkpoint");
    localStorage.setItem("astermail_vault_nonce", "temporary");
    localStorage.setItem("aster_calendar_private", "temporary");
    secure_clear_local_storage();
    expect(localStorage.getItem("astermail_vault_nonce")).toBeNull();
    expect(localStorage.getItem("aster_calendar_private")).toBeNull();
    for (const key of keys) {
      expect(localStorage.getItem(key)).toBe("checkpoint");
      localStorage.removeItem(key);
    }
  });
});
