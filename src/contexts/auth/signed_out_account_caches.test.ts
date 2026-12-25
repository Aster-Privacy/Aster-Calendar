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

import { describe, it, expect, vi, beforeEach } from "vitest";

const hoisted = vi.hoisted(() => ({
  calls: [] as string[],
  snapshot_scopes: [] as unknown[],
  deleted_accounts: [] as string[],
  synced_accounts: [] as string[],
  fail_storage: false,
}));

vi.mock("@/services/calendar/sync_store", () => ({
  clear_sync_account: async (account_id: string) => {
    hoisted.synced_accounts.push(account_id);

    return true;
  },
}));

vi.mock("@/lib/icon_cache", () => ({
  clear_icon_cache: () => {
    hoisted.calls.push("clear_icon_cache");
  },
}));

vi.mock("@/lib/favicon_cache_db", () => ({
  purge_favicon_cache: async () => {
    hoisted.calls.push("purge_favicon_cache");
  },
}));

vi.mock("@/services/crypto/storage_key_names", () => ({
  delete_account_storage: async (account_id: string) => {
    hoisted.deleted_accounts.push(account_id);
    if (hoisted.fail_storage) throw new Error("storage unavailable");

    return 0;
  },
}));

vi.mock("./auth_helpers", () => ({
  clear_account_scoped_caches: async (snapshots: unknown) => {
    hoisted.calls.push("clear_account_scoped_caches");
    hoisted.snapshot_scopes.push(snapshots);
  },
}));

vi.mock("@/services/crypto/message_escrow", () => ({
  clear_escrow_miss_cache: () => {
    hoisted.calls.push("clear_escrow_miss_cache");
    throw new Error("storage unavailable");
  },
}));

vi.mock("@/components/settings/billing/billing_cache", () => ({
  clear_billing_cache: () => {
    hoisted.calls.push("clear_billing_cache");
  },
}));

vi.mock("@/components/settings/billing/family_section/family_cache", () => ({
  clear_family_cache: () => {
    hoisted.calls.push("clear_family_cache");
  },
}));

import {
  clear_signed_out_account_caches,
  clear_signed_out_account_storage,
} from "./signed_out_account_caches";

describe("signing out one account clears its decrypted caches", () => {
  beforeEach(() => {
    hoisted.calls.length = 0;
    hoisted.snapshot_scopes.length = 0;
    hoisted.deleted_accounts.length = 0;
    hoisted.synced_accounts.length = 0;
    hoisted.fail_storage = false;
  });

  it("asks the controller to cancel the selected account before returning", async () => {
    const postMessage = vi.fn();

    vi.stubGlobal("navigator", { serviceWorker: { controller: { postMessage } } });
    try {
      const clearing = clear_signed_out_account_caches("acct-2");

      expect(postMessage).toHaveBeenCalledWith({
        type: "LOGOUT_PURGE",
        account_id: "acct-2",
      });
      await clearing;
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("clears every cache a full sign-out clears", async () => {
    await clear_signed_out_account_caches();

    expect([...hoisted.calls].sort()).toEqual([
      "clear_account_scoped_caches",
      "clear_billing_cache",
      "clear_escrow_miss_cache",
      "clear_family_cache",
      "clear_icon_cache",
      "purge_favicon_cache",
    ]);
  });

  it("deletes the key store entries of the account that signed out", async () => {
    await clear_signed_out_account_caches("acct-2");
    await clear_signed_out_account_caches();

    expect(hoisted.deleted_accounts).toEqual(["acct-2"]);
  });

  it("keeps clearing when one cache throws", async () => {
    await expect(clear_signed_out_account_caches()).resolves.toBe(true);

    expect(hoisted.calls[0]).toBe("clear_escrow_miss_cache");
    expect(hoisted.calls).toContain("clear_account_scoped_caches");
  });

  it("reports when the key store entries could not be deleted", async () => {
    hoisted.fail_storage = true;

    await expect(clear_signed_out_account_caches("acct-2")).resolves.toBe(
      false,
    );
    expect(hoisted.calls).toContain("clear_account_scoped_caches");
  });

  it("deletes only one account's stored data and keeps shared caches", async () => {
    await expect(clear_signed_out_account_storage("acct-2")).resolves.toBe(
      true,
    );
    expect(hoisted.deleted_accounts).toEqual(["acct-2"]);
    expect(hoisted.synced_accounts).toEqual(["acct-2"]);
    expect(hoisted.calls).toEqual([]);

    hoisted.fail_storage = true;
    await expect(clear_signed_out_account_storage("acct-2")).resolves.toBe(
      false,
    );
  });

  it("removes the saved lists of the account that signed out", async () => {
    await clear_signed_out_account_caches("acct-2");
    await clear_signed_out_account_caches();
    await clear_signed_out_account_caches(null);

    expect(hoisted.snapshot_scopes).toEqual([
      { account_id: "acct-2" },
      "current_account",
      "current_account",
    ]);
  });
});
