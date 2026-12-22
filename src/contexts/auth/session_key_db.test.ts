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

class FakeCryptoKey {}

const stored_key = new FakeCryptoKey();

let failures_left = 0;
let opens = 0;
let row: unknown = null;

function fake_request(result: unknown, error: Error | null) {
  const request: Record<string, unknown> = { result, error };

  queueMicrotask(() => {
    const handler = error ? request.onerror : request.onsuccess;

    (handler as (() => void) | undefined)?.();
  });

  return request;
}

const fake_db = {
  close: () => undefined,
  transaction: () => ({
    objectStore: () => ({ get: () => fake_request(row, null) }),
  }),
};

beforeEach(() => {
  vi.resetModules();
  opens = 0;
  failures_left = 0;
  row = { id: "session_encryption_key", key: stored_key };
  vi.stubGlobal("CryptoKey", FakeCryptoKey);
  vi.spyOn(indexedDB, "open").mockImplementation(() => {
    opens += 1;
    if (failures_left > 0) {
      failures_left -= 1;

      return fake_request(
        null,
        new Error("open failed"),
      ) as unknown as IDBOpenDBRequest;
    }

    return fake_request(fake_db, null) as unknown as IDBOpenDBRequest;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("reading the session key", () => {
  it("tries again after storage fails to open", async () => {
    failures_left = 1;
    const { get_session_key_from_db } = await import("./session_key_db");

    await expect(get_session_key_from_db()).resolves.toBe(stored_key);
    expect(opens).toBe(2);
  });

  it("returns nothing once every attempt fails", async () => {
    failures_left = 10;
    const { get_session_key_from_db } = await import("./session_key_db");

    await expect(get_session_key_from_db()).resolves.toBeNull();
    expect(opens).toBe(3);
  });

  it("does not repeat a read that finds no key", async () => {
    row = undefined;
    const { get_session_key_from_db } = await import("./session_key_db");

    await expect(get_session_key_from_db()).resolves.toBeNull();
    expect(opens).toBe(1);
  });
});
