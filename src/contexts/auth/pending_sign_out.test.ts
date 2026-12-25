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

const calls = vi.hoisted(() => [] as string[]);

vi.mock("./purge_local_data", () => ({
  purge_all_local_data: vi.fn(async () => {
    calls.push("purge_all");

    return true;
  }),
}));
vi.mock("./signed_out_account_caches", () => ({
  clear_signed_out_account_caches: vi.fn(async (id: string) => {
    calls.push(`caches:${id}`);

    return true;
  }),
  clear_signed_out_account_storage: vi.fn(async (id: string) => {
    calls.push(`storage:${id}`);

    return true;
  }),
}));
vi.mock("./session_passphrase", () => ({
  clear_stored_encrypted_vault: (id: string) => calls.push(`vault:${id}`),
  clear_session_passphrase: async (id: string) => {
    calls.push(`passphrase:${id}`);
  },
}));
vi.mock("@/services/api/client", () => ({
  api_client: {
    clear_dev_token: () => calls.push("dev_token"),
    clear_session_cookies: async () => {
      calls.push("cookies");

      return true;
    },
    clear_in_memory_token: () => calls.push("memory_token"),
  },
}));
vi.mock("@/services/crypto/memory_key_store", () => ({
  clear_vault_from_memory: () => calls.push("memory_vault"),
  on_vault_cleared: () => () => {},
}));
vi.mock("@/services/app_lock_store", () => ({
  clear_app_lock_config: (id: string) => calls.push(`app_lock:${id}`),
  clear_session_unlock: (id: string) => calls.push(`unlock:${id}`),
}));
vi.mock("@/services/session_timeout_service", () => ({
  stop_session_timeout: () => calls.push("stop_timeout"),
  clear_session_timeout_data: (id: string) => calls.push(`timeout:${id}`),
}));
vi.mock("@/services/account_manager", () => ({
  remove_account: async (id: string) => {
    calls.push(`remove:${id}`);

    return { removed: true, switched_to: null };
  },
  switch_account: async (id: string) => {
    calls.push(`switch:${id}`);

    return null;
  },
}));

import {
  PENDING_SIGN_OUT_KEY,
  clear_pending_sign_out,
  finish_capped_sign_outs,
  finish_pending_sign_out,
  keep_pending_sign_out,
  mark_sign_out_pending,
  read_pending_sign_out,
  read_pending_sign_outs,
  run_pending_sign_out,
} from "./pending_sign_out";
import { release_kept_sign_out } from "./pending_sign_out_marker";
import { purge_all_local_data } from "./purge_local_data";
import {
  clear_signed_out_account_caches,
  clear_signed_out_account_storage,
} from "./signed_out_account_caches";

function sign_out_of(account_id: string, survivor_id: string) {
  return { kind: "account", account_id, survivor_id } as const;
}

function store_marker(marker: unknown): void {
  localStorage.setItem(PENDING_SIGN_OUT_KEY, JSON.stringify(marker));
}

describe("pending sign-out", () => {
  beforeEach(() => {
    calls.length = 0;
    localStorage.clear();
    vi.mocked(purge_all_local_data).mockClear();
  });

  it("writes the marker synchronously", () => {
    mark_sign_out_pending({ kind: "all" });

    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).not.toBeNull();
    expect(read_pending_sign_out()).toEqual({ kind: "all" });
  });

  it("round-trips a single account marker", () => {
    mark_sign_out_pending({
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    });

    expect(read_pending_sign_out()).toEqual({
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    });
  });

  it("treats an unreadable marker as a full wipe", () => {
    localStorage.setItem(PENDING_SIGN_OUT_KEY, "{not json");
    expect(read_pending_sign_out()).toEqual({ kind: "all" });

    localStorage.setItem(
      PENDING_SIGN_OUT_KEY,
      JSON.stringify({ kind: "account", account_id: "" }),
    );
    expect(read_pending_sign_out()).toEqual({ kind: "all" });
  });

  it("does nothing at startup without a marker", async () => {
    expect(await finish_pending_sign_out()).toBe(false);
    expect(purge_all_local_data).not.toHaveBeenCalled();
    expect(calls).toEqual([]);
  });

  it("finishes an interrupted full sign-out at startup", async () => {
    mark_sign_out_pending({ kind: "all" });

    expect(await finish_pending_sign_out()).toBe(true);
    expect(calls).toEqual(["purge_all"]);
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("finishes an interrupted single account sign-out at startup", async () => {
    mark_sign_out_pending({
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    });

    expect(await finish_pending_sign_out()).toBe(true);
    expect(purge_all_local_data).not.toHaveBeenCalled();
    expect(calls).toEqual(
      expect.arrayContaining([
        "caches:acct-a",
        "vault:acct-a",
        "passphrase:acct-a",
        "timeout:acct-a",
        "app_lock:acct-a",
        "unlock:acct-a",
        "cookies",
        "remove:acct-a",
        "switch:acct-b",
      ]),
    );
    expect(calls.indexOf("remove:acct-a")).toBeLessThan(
      calls.indexOf("switch:acct-b"),
    );
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps the marker until the wipe has finished", async () => {
    let release: () => void = () => undefined;

    vi.mocked(purge_all_local_data).mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          release = () => resolve(true);
        }),
    );
    mark_sign_out_pending({ kind: "all" });

    const running = run_pending_sign_out({ kind: "all" });

    await Promise.resolve();
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).not.toBeNull();

    release();
    await running;
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps the marker when a full wipe is incomplete and retries it", async () => {
    vi.mocked(purge_all_local_data).mockResolvedValueOnce(false);
    mark_sign_out_pending({ kind: "all" });

    expect(await run_pending_sign_out({ kind: "all" })).toBe(false);
    expect(read_pending_sign_out()).toEqual({ kind: "all", attempts: 1 });

    expect(await finish_pending_sign_out()).toBe(true);
    expect(purge_all_local_data).toHaveBeenLastCalledWith({ local_only: true });
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps the marker when a wipe throws", async () => {
    vi.mocked(purge_all_local_data).mockRejectedValueOnce(new Error("storage"));

    await expect(run_pending_sign_out({ kind: "all" })).rejects.toThrow(
      "storage",
    );
    expect(read_pending_sign_out()).toEqual({ kind: "all", attempts: 1 });
  });

  it("stops retrying after three incomplete wipes", async () => {
    vi.mocked(purge_all_local_data)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false);
    mark_sign_out_pending({ kind: "all" });

    await finish_pending_sign_out();
    await finish_pending_sign_out();
    expect(read_pending_sign_out()).toEqual({ kind: "all", attempts: 2 });

    await finish_pending_sign_out();
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("retries one account without touching the remaining session", async () => {
    const pending = {
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    } as const;

    vi.mocked(clear_signed_out_account_caches).mockResolvedValueOnce(false);
    expect(await run_pending_sign_out(pending)).toBe(false);
    expect(read_pending_sign_out()).toEqual({ ...pending, attempts: 1 });
    calls.length = 0;

    await finish_pending_sign_out();
    expect(calls).toEqual([
      "caches:acct-a",
      "vault:acct-a",
      "passphrase:acct-a",
      "timeout:acct-a",
      "app_lock:acct-a",
      "unlock:acct-a",
      "remove:acct-a",
    ]);
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps cleaning up one account until its data is gone", async () => {
    const pending = {
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    } as const;

    vi.mocked(clear_signed_out_account_caches)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false);
    vi.mocked(clear_signed_out_account_storage).mockResolvedValueOnce(false);
    mark_sign_out_pending(pending);

    for (let round = 0; round < 3; round += 1) await finish_pending_sign_out();
    await finish_capped_sign_outs();
    expect(read_pending_sign_out()).toEqual({ ...pending, attempts: 3 });
    calls.length = 0;

    await finish_capped_sign_outs();
    expect(calls).toContain("storage:acct-a");
    expect(calls).not.toContain("cookies");
    expect(calls).not.toContain("purge_all");
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("drops a kept marker once the account signs in again", async () => {
    const pending = {
      kind: "account",
      account_id: "acct-a",
      survivor_id: "acct-b",
    } as const;

    vi.mocked(clear_signed_out_account_caches).mockResolvedValueOnce(false);
    await run_pending_sign_out(pending);

    release_kept_sign_out("acct-b");
    expect(read_pending_sign_out()).not.toBeNull();
    release_kept_sign_out("acct-a");
    expect(read_pending_sign_out()).toBeNull();
  });

  it("does not drop a marker whose first wipe has not run", () => {
    mark_sign_out_pending({ kind: "all" });
    release_kept_sign_out("acct-a");
    expect(read_pending_sign_out()).toEqual({ kind: "all" });
  });

  it("clears the marker on request", () => {
    mark_sign_out_pending({ kind: "all" });
    clear_pending_sign_out();
    expect(read_pending_sign_out()).toBeNull();
  });

  it("keeps an earlier account pending when another signs out", async () => {
    vi.mocked(clear_signed_out_account_caches).mockResolvedValueOnce(false);
    mark_sign_out_pending(sign_out_of("acct-a", "acct-b"));
    await finish_pending_sign_out();
    mark_sign_out_pending(sign_out_of("acct-b", "acct-c"));

    expect(read_pending_sign_outs()).toEqual([
      sign_out_of("acct-b", "acct-c"),
      { ...sign_out_of("acct-a", "acct-b"), attempts: 1 },
    ]);
    calls.length = 0;

    expect(await finish_pending_sign_out()).toBe(true);
    expect(calls).toContain("remove:acct-a");
    expect(calls).toContain("remove:acct-b");
    expect(calls.filter((call) => call.startsWith("switch:"))).toEqual([
      "switch:acct-c",
    ]);
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps the other account pending when one cleanup finishes", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-c"), attempts: 1 });
    mark_sign_out_pending(sign_out_of("acct-b", "acct-c"));

    await run_pending_sign_out(sign_out_of("acct-b", "acct-c"));

    expect(calls.some((call) => call.endsWith(":acct-a"))).toBe(false);
    expect(read_pending_sign_outs()).toEqual([
      { ...sign_out_of("acct-a", "acct-c"), attempts: 1 },
    ]);
  });

  it("cleans up the other accounts when one cleanup throws", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-c"), attempts: 1 });
    mark_sign_out_pending(sign_out_of("acct-b", "acct-c"));
    vi.mocked(clear_signed_out_account_caches).mockImplementationOnce(() => {
      throw new Error("storage");
    });

    await expect(finish_pending_sign_out()).rejects.toThrow("storage");
    expect(calls).toContain("remove:acct-a");
    expect(read_pending_sign_outs()).toEqual([
      { ...sign_out_of("acct-b", "acct-c"), attempts: 1 },
    ]);
  });

  it("does not replace a pending full sign-out with a single account", async () => {
    mark_sign_out_pending({ kind: "all" });
    mark_sign_out_pending(sign_out_of("acct-a", "acct-b"));

    expect(read_pending_sign_out()).toEqual({ kind: "all" });

    await run_pending_sign_out(sign_out_of("acct-a", "acct-b"));
    expect(read_pending_sign_outs()).toEqual([{ kind: "all" }]);

    await finish_pending_sign_out();
    expect(calls).toContain("purge_all");
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("keeps account entries when an incomplete full wipe removes the marker", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 2 });
    mark_sign_out_pending({ kind: "all" });
    vi.mocked(purge_all_local_data).mockImplementationOnce(async () => {
      localStorage.clear();

      return false;
    });

    await run_pending_sign_out({ kind: "all" });

    expect(read_pending_sign_outs()).toEqual([
      { kind: "all", attempts: 1 },
      { ...sign_out_of("acct-a", "acct-b"), attempts: 2 },
    ]);
  });

  it("keeps account entries when the full wipe stops retrying", () => {
    store_marker({
      kind: "all",
      attempts: 2,
      others: [{ ...sign_out_of("acct-a", "acct-b"), attempts: 1 }],
    });

    keep_pending_sign_out({ kind: "all", attempts: 2 });

    expect(read_pending_sign_outs()).toEqual([
      { ...sign_out_of("acct-a", "acct-b"), attempts: 1 },
    ]);
  });

  it("reads and cleans up a stored single marker", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 2 });
    expect(read_pending_sign_outs()).toEqual([
      { ...sign_out_of("acct-a", "acct-b"), attempts: 2 },
    ]);

    await finish_pending_sign_out();
    expect(calls).toContain("remove:acct-a");
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("ignores unreadable entries beside a readable one", () => {
    store_marker({
      ...sign_out_of("acct-a", "acct-b"),
      others: [null, "x", { kind: "account" }, sign_out_of("acct-c", "acct-b")],
    });

    expect(read_pending_sign_outs()).toEqual([
      sign_out_of("acct-a", "acct-b"),
      sign_out_of("acct-c", "acct-b"),
    ]);
  });

  it("releases only the account that signed in again", () => {
    store_marker({
      ...sign_out_of("acct-b", "acct-c"),
      attempts: 1,
      others: [{ ...sign_out_of("acct-a", "acct-c"), attempts: 1 }],
    });

    release_kept_sign_out("acct-a");

    expect(read_pending_sign_outs()).toEqual([
      { ...sign_out_of("acct-b", "acct-c"), attempts: 1 },
    ]);
  });

  it("stops a cleanup once the account signs in again", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 1 });
    vi.mocked(clear_signed_out_account_caches).mockImplementationOnce(
      async () => {
        release_kept_sign_out("acct-a");

        return false;
      },
    );

    await finish_pending_sign_out();

    expect(calls).toEqual([]);
    expect(read_pending_sign_outs()).toEqual([]);
  });

  it("leaves an account past the attempt limit out of startup", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 3 });

    expect(await finish_pending_sign_out()).toBe(false);
    expect(calls).toEqual([]);

    await finish_capped_sign_outs();
    expect(calls[0]).toBe("remove:acct-a");
    expect(calls).toContain("storage:acct-a");
    expect(calls).toContain("vault:acct-a");
    expect(calls).not.toContain("caches:acct-a");
    expect(calls).not.toContain("switch:acct-b");
    expect(localStorage.getItem(PENDING_SIGN_OUT_KEY)).toBeNull();
  });

  it("does not delete stored data after the account signs in again", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 3 });

    const running = finish_capped_sign_outs();

    release_kept_sign_out("acct-a");
    await running;

    expect(calls).not.toContain("storage:acct-a");
    expect(read_pending_sign_outs()).toEqual([]);
  });

  it("runs one late cleanup at a time", async () => {
    store_marker({ ...sign_out_of("acct-a", "acct-b"), attempts: 3 });

    await Promise.all([finish_capped_sign_outs(), finish_capped_sign_outs()]);

    expect(calls.filter((call) => call === "storage:acct-a")).toHaveLength(1);
  });
});
