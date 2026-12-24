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

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const store = new Map<string, string>();

vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
  clear: () => store.clear(),
});

const post_mock = vi.fn();
const get_mock = vi.fn();
const delete_mock = vi.fn();

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: (...args: unknown[]) => get_mock(...args),
    post: (...args: unknown[]) => post_mock(...args),
    delete: (...args: unknown[]) => delete_mock(...args),
  },
}));

vi.mock("../api/client", () => ({
  api_client: {
    get: (...args: unknown[]) => get_mock(...args),
    post: (...args: unknown[]) => post_mock(...args),
    delete: (...args: unknown[]) => delete_mock(...args),
  },
}));

let vault: Record<string, unknown> = {};

vi.mock("./memory_key_store", () => ({
  get_vault_from_memory: () => vault,
  has_vault_in_memory: () => true,
  get_derived_encryption_key: () => new Uint8Array(32),
}));

vi.mock("./encrypted_storage", () => ({
  encrypted_get: async () => null,
  encrypted_set: async () => {},
  encrypted_delete: async () => {},
}));

async function make_aes_key(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new Uint8Array(32),
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

vi.mock("./ratchet_sync", () => ({
  derive_ratchet_encryption_key: async () => make_aes_key(),
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => "u1",
}));

const STATUS_URL = "/crypto/v1/keys/prekeys/status";
const UPLOAD_URL = "/crypto/v1/keys/prekeys";

function prekey_uploads(): unknown[][] {
  return post_mock.mock.calls.filter(([url]) => String(url) === UPLOAD_URL);
}

function set_status(response: unknown) {
  get_mock.mockImplementation(async (url: string) =>
    String(url) === STATUS_URL ? response : { error: "unexpected" },
  );
}

async function fresh_prekey_service() {
  vi.resetModules();

  return import("./prekey_service");
}

beforeEach(() => {
  vault = {};
  store.clear();
  post_mock.mockReset();
  get_mock.mockReset();
  delete_mock.mockReset();
  post_mock.mockResolvedValue({ data: { status: "ok" } });
  delete_mock.mockResolvedValue({ data: { success: true } });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("prekey replenishment only uploads when the pool is actually low", () => {
  it("uploads nothing when the server reports a healthy pool", async () => {
    const service_mod = await fresh_prekey_service();

    set_status({
      data: { pq_prekeys_available: 260, needs_pq_replenishment: false },
    });

    const result = await service_mod.generate_and_upload_prekeys();

    expect(result).toBe(false);
    expect(prekey_uploads()).toHaveLength(0);
  });

  it.each([{ prekey_seal_migrated: true }, { prekey_seal_key: "c2VhbA==" }])(
    "leaves the pool alone once its secrets use a dedicated key (%o)",
    async (state) => {
      vault = state;
      const service_mod = await fresh_prekey_service();

      set_status({
        data: { pq_prekeys_available: 2, needs_pq_replenishment: true },
      });

      expect(await service_mod.generate_and_upload_prekeys(true)).toBe(false);
      expect(post_mock).not.toHaveBeenCalled();
    },
  );

  it("uploads when the server reports the pool is below threshold", async () => {
    const service_mod = await fresh_prekey_service();

    set_status({
      data: { pq_prekeys_available: 2, needs_pq_replenishment: true },
    });

    const result = await service_mod.generate_and_upload_prekeys();

    expect(result).toBe(true);
    expect(prekey_uploads()).toHaveLength(1);
  });

  it("uploads for a brand new account with an empty pool", async () => {
    const service_mod = await fresh_prekey_service();

    set_status({
      data: { pq_prekeys_available: 0, needs_pq_replenishment: true },
    });

    const result = await service_mod.generate_and_upload_prekeys();

    expect(result).toBe(true);
    expect(prekey_uploads()).toHaveLength(1);
  });

  it("still uploads when the status check fails so the pool can never starve", async () => {
    const service_mod = await fresh_prekey_service();

    set_status({ error: "server error" });

    const result = await service_mod.generate_and_upload_prekeys();

    expect(result).toBe(true);
    expect(prekey_uploads()).toHaveLength(1);
  });

  it("still uploads when the status request throws", async () => {
    const service_mod = await fresh_prekey_service();

    get_mock.mockImplementation(async () => {
      throw new Error("network down");
    });

    const result = await service_mod.generate_and_upload_prekeys();

    expect(result).toBe(true);
    expect(prekey_uploads()).toHaveLength(1);
  });

  it("keeps the forced self-heal path unconditional", async () => {
    const service_mod = await fresh_prekey_service();

    set_status({
      data: { pq_prekeys_available: 500, needs_pq_replenishment: false },
    });

    const result = await service_mod.generate_and_upload_prekeys(true);

    expect(result).toBe(true);
    expect(prekey_uploads()).toHaveLength(1);
    expect(
      get_mock.mock.calls.filter(([url]) => String(url) === STATUS_URL),
    ).toHaveLength(0);
  });
});
