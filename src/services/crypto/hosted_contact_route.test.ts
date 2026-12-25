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

const h = vi.hoisted(() => ({
  store: new Map<string, unknown>(),
  key: new Uint8Array(32).fill(7) as Uint8Array | null,
  account: "acct-1",
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_derived_encryption_key: () => (h.key ? new Uint8Array(h.key) : null),
}));

vi.mock("@/services/crypto/encrypted_storage", async () => ({
  ...(
    await import("@/tests/fixtures/storage_name_support")
  ).storage_name_support(h.store),
  encrypted_get: vi.fn(async (key: string) =>
    h.store.has(key) ? JSON.parse(JSON.stringify(h.store.get(key))) : null,
  ),
  encrypted_set: vi.fn(async (key: string, value: unknown) => {
    h.store.set(key, JSON.parse(JSON.stringify(value)));
  }),
  encrypted_delete: vi.fn(async (key: string) => {
    h.store.delete(key);
  }),
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => h.account,
}));

import {
  accept_external_route,
  external_route_status,
  forget_external_route,
  has_open_route,
} from "./hosted_contact_route";
import { check_and_pin_identity } from "./ratchet_identity_pin";
import { SENDER_HISTORY_PREFIX, scoped_set } from "./storage_key_names";

async function storage_key(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new Uint8Array(32).fill(7),
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

describe("external_route_status", () => {
  beforeEach(() => {
    h.store.clear();
    h.key = new Uint8Array(32).fill(7);
    h.account = "acct-1";
  });

  it("leaves an unknown address open", async () => {
    expect(await external_route_status("guest@example.com")).toBe("open");
  });

  it("blocks an address with a pinned identity", async () => {
    await check_and_pin_identity("tracy@example.com", "aWRlbnRpdHkta2V5", true);

    expect(await external_route_status(" Tracy@Example.com ")).toBe("blocked");
  });

  it("blocks an address with sender history", async () => {
    await scoped_set(
      SENDER_HISTORY_PREFIX,
      "acct-1",
      "history@example.com",
      ["identity-key"],
      await storage_key(),
    );

    expect(await external_route_status("history@example.com")).toBe("blocked");
  });

  it("opens an address until its approval is withdrawn", async () => {
    await check_and_pin_identity("tracy@example.com", "aWRlbnRpdHkta2V5", true);

    const withdraw = accept_external_route("Tracy@Example.com", "acct-1");

    expect(await external_route_status("tracy@example.com")).toBe("open");
    expect(has_open_route("tracy@example.com")).toBe(true);

    withdraw();

    expect(await external_route_status("tracy@example.com")).toBe("blocked");
    expect(has_open_route("tracy@example.com")).toBe(false);
  });

  it("keeps one approval when another is withdrawn", async () => {
    await check_and_pin_identity("tracy@example.com", "aWRlbnRpdHkta2V5", true);

    const withdraw_first = accept_external_route("tracy@example.com", "acct-1");
    const withdraw_second = accept_external_route(
      "tracy@example.com",
      "acct-1",
    );

    withdraw_first();
    withdraw_first();

    expect(await external_route_status("tracy@example.com")).toBe("open");

    withdraw_second();

    expect(await external_route_status("tracy@example.com")).toBe("blocked");
  });

  it("forgets every approval for an address", async () => {
    await check_and_pin_identity("tracy@example.com", "aWRlbnRpdHkta2V5", true);
    accept_external_route("tracy@example.com", "acct-1");
    await forget_external_route("tracy@example.com");

    expect(await external_route_status("tracy@example.com")).toBe("blocked");
  });

  it("doesn't use an approval from another account", async () => {
    await scoped_set(
      SENDER_HISTORY_PREFIX,
      "acct-2",
      "other@example.com",
      ["identity-key"],
      await storage_key(),
    );

    const withdraw = accept_external_route("other@example.com", "acct-1");

    h.account = "acct-2";

    expect(await external_route_status("other@example.com")).toBe("blocked");
    withdraw();
  });

  it("reports saved records it cannot read", async () => {
    h.key = null;

    expect(await external_route_status("locked@example.com")).toBe(
      "unreadable",
    );
  });
});
