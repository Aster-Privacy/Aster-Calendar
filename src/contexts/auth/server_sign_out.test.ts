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
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface SentRequest {
  path: string;
  body: Record<string, unknown>;
  headers: Record<string, string>;
  credentials?: string;
  stored_token: string | null | undefined;
  stored_access: string | null | undefined;
}

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  accounts: [] as Array<{ id: string }>,
  stored: { access_token: null, refresh_token: null } as {
    access_token: string | null;
    refresh_token: string | null;
  },
  stored_by_account: {} as Record<
    string,
    { access_token: string | null; refresh_token: string | null }
  >,
  active_refresh: null as string | null,
  active_access: null as string | null,
  csrf: null as string | null,
  client_writes: vi.fn(),
  wrap_key: null as CryptoKey | null,
}));

vi.mock("@/services/crypto/device_key_store", () => ({
  get_device_wrap_key: async () => {
    mocks.wrap_key ??= await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );

    return mocks.wrap_key;
  },
  clear_device_wrap_key_cache: () => undefined,
  delete_device_wrap_key: async () => undefined,
}));
vi.mock("@/services/routing/routing_provider", () => ({
  get_effective_base_url: (base: string) => base,
  routed_fetch: (...args: unknown[]) => mocks.fetch(...args),
}));
vi.mock("@/services/account_manager", () => ({
  get_account_tokens: async (id: string) =>
    mocks.stored_by_account[id] ?? mocks.stored,
  get_all_accounts: async () => mocks.accounts,
}));
vi.mock("@/services/api/client/token_subject", () => ({
  token_subject: (token: string) => token.split(".")[0],
}));
vi.mock("@/services/api/csrf", () => ({
  get_csrf_token_from_cookie: () => mocks.csrf,
}));
vi.mock("@/services/api/client", () => ({
  api_client: new Proxy(
    {
      get_active_refresh_token: () => mocks.active_refresh,
      get_access_token: () => mocks.active_access,
    } as Record<string, unknown>,
    {
      get: (target, name: string) =>
        name in target
          ? target[name]
          : (...args: unknown[]) => mocks.client_writes(name, ...args),
    },
  ),
}));

import {
  SERVER_SIGN_OUT_KEY,
  SERVER_SIGN_OUT_MAX_AGE_MS,
  finish_server_sign_outs,
  finish_sign_out_online,
  hold_every_server_sign_out,
  hold_server_sign_out,
  read_server_sign_outs,
  restore_server_sign_outs,
  start_server_sign_out_retries,
} from "./server_sign_out";

const here = dirname(fileURLToPath(import.meta.url));
const requests: SentRequest[] = [];

function source(path: string): string {
  return readFileSync(resolve(here, path), "utf8").replace(/\r\n/g, "\n");
}

function answer(status: number, body: unknown = {}): Response {
  return new Response(JSON.stringify(body), { status });
}

const REFRESHED = {
  access_token: "user-1.access-2",
  refresh_token: "user-1.refresh-2",
  csrf_token: "csrf-2",
};

const SESSION_OVER = { error: "ended", code: "REFRESH_TOKEN_REVOKED" };

function hold_live_session(): Promise<string | null> {
  mocks.active_access = "user-1.access-1";
  mocks.csrf = "csrf-1";

  return hold_server_sign_out("user-1");
}

function respond_with(
  refresh: () => Response,
  sign_out: () => Response = () => answer(200),
  saved_sign_out: () => Response = () => answer(401),
): void {
  mocks.fetch.mockImplementation(async (url: string, init: RequestInit) => {
    const held = await read_server_sign_outs();

    const body = JSON.parse(String(init.body));

    requests.push({
      path: url.slice(url.indexOf("/core/v1/")),
      body,
      headers: init.headers as Record<string, string>,
      credentials: init.credentials,
      stored_token: held[0]?.refresh_token,
      stored_access: held[0]?.access_token,
    });

    if (url.endsWith("/auth/refresh")) return refresh();

    return body.refresh_token ? saved_sign_out() : sign_out();
  });
}

function paths(): string[] {
  return requests.map((request) => request.path);
}

beforeEach(() => {
  localStorage.clear();
  requests.length = 0;
  mocks.fetch.mockReset();
  mocks.client_writes.mockReset();
  mocks.accounts = [];
  mocks.stored = { access_token: null, refresh_token: "user-1.refresh-1" };
  mocks.stored_by_account = {};
  mocks.active_refresh = null;
  mocks.active_access = null;
  mocks.csrf = null;
});

describe("finishing a sign-out on the server", () => {
  it("keeps the sign-out while the network is down", async () => {
    mocks.fetch.mockRejectedValue(new TypeError("offline"));
    await hold_server_sign_out("user-1");

    await finish_server_sign_outs();

    expect(await read_server_sign_outs()).toHaveLength(1);
  });

  it("ends the earlier session on the next attempt and forgets it", async () => {
    mocks.fetch.mockRejectedValue(new TypeError("offline"));
    await hold_server_sign_out("user-1");
    await finish_server_sign_outs();

    respond_with(() => answer(200, REFRESHED));
    await finish_server_sign_outs();

    expect(paths()).toEqual([
      "/core/v1/auth/logout",
      "/core/v1/auth/refresh",
      "/core/v1/auth/logout",
    ]);
    expect(requests[1].body).toMatchObject({
      refresh_token: "user-1.refresh-1",
      expected_user_id: "user-1",
    });
    expect(requests[2].headers).toMatchObject({
      Authorization: "Bearer user-1.access-2",
      "X-CSRF-Token": "csrf-2",
    });
    expect(await read_server_sign_outs()).toEqual([]);
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();
  });

  it("sends the client level that a renewal needs", async () => {
    await hold_server_sign_out("user-1");
    respond_with(() => answer(200, REFRESHED));

    await finish_server_sign_outs();

    expect(requests[0].headers).toMatchObject({
      "X-Aster-Vault-Level": "2",
      "X-Aster-Guard": "1",
    });
  });

  it("stores a renewed token before it asks for the sign-out", async () => {
    await hold_server_sign_out("user-1");
    respond_with(
      () => answer(200, REFRESHED),
      () => answer(503),
    );

    await finish_server_sign_outs();
    expect(requests[2].stored_token).toBe("user-1.refresh-2");
    expect(requests[2].stored_access).toBe("user-1.access-2");

    respond_with(
      () => answer(503),
      () => answer(401),
    );
    await finish_server_sign_outs();
    expect(requests[3].headers.Authorization).toBe("Bearer user-1.access-2");
    expect(requests[4].body.refresh_token).toBe("user-1.refresh-2");
  });

  it("forgets the sign-out when the server no longer knows the session", async () => {
    await hold_server_sign_out("user-1");
    respond_with(() => answer(401, SESSION_OVER));

    await finish_server_sign_outs();

    expect(paths()).toEqual([
      "/core/v1/auth/logout",
      "/core/v1/auth/refresh",
    ]);
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("keeps the sign-out when the server is unavailable", async () => {
    await hold_server_sign_out("user-1");
    respond_with(() => answer(503));

    await finish_server_sign_outs();

    expect(await read_server_sign_outs()).toHaveLength(1);
  });

  it("forgets a sign-out after 30 days without a request", async () => {
    await hold_server_sign_out("user-1");
    const now = Date.now();
    const clock = vi
      .spyOn(Date, "now")
      .mockReturnValue(now + SERVER_SIGN_OUT_MAX_AGE_MS + 1);

    await finish_server_sign_outs();
    clock.mockRestore();

    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("never touches the current sign-in", async () => {
    await hold_server_sign_out("user-1");
    respond_with(() => answer(200, REFRESHED));

    await finish_server_sign_outs();

    expect(requests.map((request) => request.credentials)).toEqual([
      "omit",
      "omit",
      "omit",
    ]);
    expect(mocks.client_writes).not.toHaveBeenCalled();
  });

  it.each([
    ["a plain 401", 401, {}],
    ["an unauthorized code", 401, { code: "UNAUTHORIZED" }],
    ["an invalid token code", 401, { code: "INVALID_TOKEN" }],
    ["a 403", 403, { code: "REFRESH_TOKEN_REVOKED" }],
  ])("keeps the sign-out after %s to a renewal", async (_, status, body) => {
    await hold_server_sign_out("user-1");
    respond_with(() => answer(status, body));

    await finish_server_sign_outs();

    expect(await read_server_sign_outs()).toHaveLength(1);
  });

  it("asks with the held token before it renews", async () => {
    await hold_live_session();
    respond_with(() => answer(500));

    await finish_server_sign_outs();

    expect(paths()).toEqual(["/core/v1/auth/logout"]);
    expect(requests[0].headers).toMatchObject({
      Authorization: "Bearer user-1.access-1",
      "X-CSRF-Token": "csrf-1",
    });
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it.each([401, 403])("renews once after a %i to the held token", async (status) => {
    await hold_live_session();
    let sign_outs = 0;

    respond_with(
      () => answer(200, REFRESHED),
      () => answer(sign_outs++ === 0 ? status : 200),
    );

    await finish_server_sign_outs();

    expect(paths()).toEqual([
      "/core/v1/auth/logout",
      "/core/v1/auth/logout",
      "/core/v1/auth/refresh",
      "/core/v1/auth/logout",
    ]);
    expect(requests[3].stored_token).toBe("user-1.refresh-2");
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("does not renew while the server cannot answer the sign-out", async () => {
    await hold_live_session();
    respond_with(
      () => answer(200, REFRESHED),
      () => answer(503),
    );

    await finish_server_sign_outs();

    expect(paths()).toEqual(["/core/v1/auth/logout"]);
    expect(await read_server_sign_outs()).toHaveLength(1);
  });

  it("stops after one renewal and keeps the sign-out", async () => {
    await hold_live_session();
    respond_with(
      () => answer(200, REFRESHED),
      () => answer(401),
    );

    await finish_server_sign_outs();

    expect(requests).toHaveLength(4);
    expect(await read_server_sign_outs()).toHaveLength(1);
  });

  describe("when a renewal reply is lost", () => {
    const REUSE_WINDOW_MS = 15 * 60 * 1000;
    let clock = 0;
    let rotated_at: number | null = null;
    let is_reply_lost = true;

    function renew(): Response {
      if (rotated_at === null) rotated_at = clock;
      else if (clock - rotated_at > REUSE_WINDOW_MS) {
        return answer(401, SESSION_OVER);
      }
      if (is_reply_lost) throw new TypeError("connection lost");

      return answer(200, REFRESHED);
    }

    beforeEach(() => {
      clock = 0;
      rotated_at = null;
      is_reply_lost = true;
    });

    it("finishes with the same token within 15 minutes", async () => {
      await hold_server_sign_out("user-1");
      respond_with(renew);
      await finish_server_sign_outs();
      expect(await read_server_sign_outs()).toHaveLength(1);

      is_reply_lost = false;
      clock = REUSE_WINDOW_MS - 1;
      await finish_server_sign_outs();

      expect(requests[3].body.refresh_token).toBe("user-1.refresh-1");
      expect(paths()[4]).toBe("/core/v1/auth/logout");
      expect(await read_server_sign_outs()).toEqual([]);
    });

    it("stops after 15 minutes because the server reports the session over", async () => {
      await hold_server_sign_out("user-1");
      respond_with(renew);
      await finish_server_sign_outs();

      is_reply_lost = false;
      clock = REUSE_WINDOW_MS + 1;
      await finish_server_sign_outs();

      expect(paths()).toEqual([
        "/core/v1/auth/logout",
        "/core/v1/auth/refresh",
        "/core/v1/auth/logout",
        "/core/v1/auth/refresh",
      ]);
      expect(await read_server_sign_outs()).toEqual([]);
    });

    it("needs no renewal while the held token still works", async () => {
      await hold_live_session();
      respond_with(renew);

      await finish_server_sign_outs();

      expect(rotated_at).toBeNull();
      expect(await read_server_sign_outs()).toEqual([]);
    });
  });

  it.each([401, 403])(
    "keeps an expired access-only sign-out after a %i",
    async (status) => {
      mocks.stored = { access_token: null, refresh_token: null };
      await hold_live_session();
      respond_with(
        () => answer(500),
        () => answer(status),
      );

      await finish_server_sign_outs();

      expect(paths()).toEqual(["/core/v1/auth/logout"]);
      expect(await read_server_sign_outs()).toHaveLength(1);
    },
  );

  it("leaves a sign-in that happens during a retry alone", async () => {
    await hold_every_server_sign_out("user-1");
    respond_with(() => {
      mocks.accounts = [{ id: "user-1" }];
      mocks.stored = {
        access_token: "user-1.access-9",
        refresh_token: "user-1.refresh-9",
      };
      mocks.active_access = "user-1.access-9";
      mocks.active_refresh = "user-1.refresh-9";
      mocks.csrf = "csrf-9";

      return answer(200, REFRESHED);
    });

    await finish_server_sign_outs();

    expect(paths()).toEqual([
      "/core/v1/auth/logout",
      "/core/v1/auth/refresh",
      "/core/v1/auth/logout",
    ]);
    expect(requests[2].headers).toMatchObject({
      Authorization: "Bearer user-1.access-2",
      "X-CSRF-Token": "csrf-2",
    });
    expect(mocks.client_writes).not.toHaveBeenCalled();
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("ends only the held session when signing out everywhere is retried", async () => {
    const id = await hold_every_server_sign_out("user-1");

    await finish_sign_out_online(id, Promise.resolve({ error: "offline" }));
    respond_with(() => answer(200, REFRESHED));
    await finish_server_sign_outs();

    expect(paths()).toEqual([
      "/core/v1/auth/logout",
      "/core/v1/auth/refresh",
      "/core/v1/auth/logout",
    ]);
    expect(paths()).not.toContain("/core/v1/auth/logout-all");
  });

  it("holds every account kept on the device", async () => {
    mocks.accounts = [{ id: "user-1" }, { id: "user-2" }];
    mocks.stored_by_account = {
      "user-1": { access_token: null, refresh_token: "user-1.refresh-1" },
      "user-2": {
        access_token: "user-2.access-1",
        refresh_token: "user-2.refresh-1",
      },
    };
    mocks.active_access = "user-1.access-1";
    mocks.csrf = "csrf-1";

    const id = await hold_every_server_sign_out("user-1");
    const held = await read_server_sign_outs();

    expect(held).toHaveLength(2);
    expect(held.find((entry) => entry.id === id)).toMatchObject({
      account_id: "user-1",
      access_token: "user-1.access-1",
      csrf_token: "csrf-1",
    });
    expect(held.find((entry) => entry.id !== id)).toMatchObject({
      account_id: "user-2",
      refresh_token: "user-2.refresh-1",
      access_token: null,
      csrf_token: null,
    });

    await finish_sign_out_online(id, Promise.resolve({}));
    expect(
      (await read_server_sign_outs()).map((entry) => entry.account_id),
    ).toEqual(["user-2"]);
  });

  it("uses the access token when no refresh token is available", async () => {
    mocks.stored = { access_token: null, refresh_token: null };
    mocks.active_access = "user-1.access-1";
    mocks.csrf = "csrf-1";
    respond_with(() => answer(500));
    await hold_server_sign_out("user-1");

    await finish_server_sign_outs();

    expect(paths()).toEqual(["/core/v1/auth/logout"]);
    expect(requests[0].headers["X-CSRF-Token"]).toBe("csrf-1");
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("holds nothing for tokens that belong to another account", async () => {
    mocks.stored = { access_token: null, refresh_token: null };
    mocks.active_refresh = "user-2.refresh-1";
    mocks.active_access = "user-2.access-1";
    mocks.csrf = "csrf-1";

    expect(await hold_server_sign_out("user-1")).toBeNull();
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();
  });

  it("stores the token sealed", async () => {
    await hold_server_sign_out("user-1");

    const stored = localStorage.getItem(SERVER_SIGN_OUT_KEY);

    expect(stored).toBeTruthy();
    expect(stored).not.toContain("refresh-1");
  });

  it("carries the sign-out over a full local wipe", async () => {
    await hold_server_sign_out("user-1");
    const held = await read_server_sign_outs();

    localStorage.clear();
    await restore_server_sign_outs(held);
    await restore_server_sign_outs(held);

    expect(await read_server_sign_outs()).toEqual(held);
  });

  it("forgets the sign-out once the online request succeeds", async () => {
    const id = await hold_server_sign_out("user-1");

    await finish_sign_out_online(id, Promise.resolve({ error: "offline" }));
    expect(await read_server_sign_outs()).toHaveLength(1);

    await finish_sign_out_online(id, Promise.resolve({}));
    expect(await read_server_sign_outs()).toEqual([]);
  });

  it("tries again when the connection returns", async () => {
    mocks.fetch.mockRejectedValue(new TypeError("offline"));
    await hold_server_sign_out("user-1");
    start_server_sign_out_retries();
    await finish_server_sign_outs();

    respond_with(() => answer(200, REFRESHED));
    window.dispatchEvent(new Event("online"));

    await vi.waitFor(async () => {
      expect(await read_server_sign_outs()).toEqual([]);
    });
  });
});

describe("holding a sign-out in a fresh page", () => {
  async function fresh_page(): Promise<typeof import("./server_sign_out")> {
    vi.resetModules();

    return import("./server_sign_out");
  }

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, "locks");
  });

  it("does not wait for storage that never answers", async () => {
    const page = await fresh_page();

    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: { request: () => new Promise(() => undefined) },
    });
    vi.useFakeTimers();

    const hold = page.hold_every_server_sign_out("user-1");
    await vi.advanceTimersByTimeAsync(1000);
    await hold;

    const read = page.read_server_sign_outs_for_wipe();
    await vi.advanceTimersByTimeAsync(1000);
    const held = await read;

    expect(held.map((entry) => entry.refresh_token)).toEqual([
      "user-1.refresh-1",
    ]);

    const restore = page.restore_server_sign_outs_after_wipe(held);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(restore).resolves.toBeUndefined();
  });

  it("leaves nothing stored when it is kept in memory", async () => {
    const page = await fresh_page();

    await page.hold_server_sign_out("user-1");
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeTruthy();

    await page.keep_server_sign_outs_in_memory();
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();

    mocks.stored = { access_token: null, refresh_token: "user-2.refresh-1" };
    await page.hold_every_server_sign_out("user-2");
    const held = await page.read_server_sign_outs_for_wipe();

    expect(held).toHaveLength(2);
    localStorage.clear();
    await page.restore_server_sign_outs_after_wipe(held);
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();

    const stored_during_requests: Array<string | null> = [];

    mocks.fetch.mockImplementation(async (url: string) => {
      stored_during_requests.push(localStorage.getItem(SERVER_SIGN_OUT_KEY));

      return url.endsWith("/auth/refresh")
        ? answer(200, REFRESHED)
        : answer(200);
    });
    await page.finish_server_sign_outs();

    expect(stored_during_requests).toEqual([null, null, null, null]);
    expect(await page.read_server_sign_outs()).toEqual([]);
    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();
  });

  it("drops a write that was under way when memory takes over", async () => {
    const page = await fresh_page();
    const hold = page.hold_server_sign_out("user-1");

    await page.keep_server_sign_outs_in_memory();
    await hold;

    expect(localStorage.getItem(SERVER_SIGN_OUT_KEY)).toBeNull();
    expect(await page.read_server_sign_outs()).toHaveLength(1);
  });
});

describe("server sign-out call sites", () => {
  it("holds the session before the online request", () => {
    const provider = source("use_auth_provider_state.ts");

    for (const path of ["logout", "logout-all"]) {
      const request = provider.indexOf(
        `api_client.post("/core/v1/auth/${path}"`,
      );
      const hold = provider.lastIndexOf(
        path === "logout"
          ? "await hold_server_sign_out("
          : "await hold_every_server_sign_out(",
        request,
      );
      const handler = provider.lastIndexOf(
        "api_client.begin_intentional_logout()",
        request,
      );

      expect(handler).toBeGreaterThan(0);
      expect(hold).toBeGreaterThan(handler);
      expect(hold).toBeLessThan(request);
    }
  });

  it("holds the session before an account is removed", () => {
    const state = source("use_auth_account_state.ts");
    const request = state.indexOf('api_client.post("/core/v1/auth/logout"');
    const hold = state.indexOf("await hold_server_sign_out(account_id)");

    expect(hold).toBeGreaterThan(0);
    expect(hold).toBeLessThan(request);
    expect(request).toBeLessThan(
      state.indexOf("await storage_remove_account(account_id)"),
    );
    expect(state.slice(hold, request)).toContain("finish_sign_out_online(");
  });

  it("carries held sign-outs across the wipe", () => {
    const purge = source("purge_local_data.ts");
    const read = purge.indexOf("await read_server_sign_outs_for_wipe()");
    const restore = purge.indexOf(
      "await restore_server_sign_outs_after_wipe(",
    );

    expect(read).toBeGreaterThan(0);
    expect(read).toBeLessThan(purge.indexOf("await storage_logout_all()"));
    expect(restore).toBeGreaterThan(purge.indexOf("await wipe_all_storage()"));
    expect(restore).toBeGreaterThan(
      purge.indexOf("await clear_all_session_passphrases()"),
    );
  });

  it("starts the retries at boot after a local sign-out finishes", () => {
    const state = source("use_auth_account_state.ts");
    const start = state.indexOf("start_server_sign_out_retries();");

    expect(start).toBeGreaterThan(
      state.indexOf("await finish_pending_sign_out()"),
    );
    expect(start).toBeLessThan(state.indexOf("await load_accounts_at_boot()"));
  });

  it("holds the session before a wipe from the lock screen", () => {
    const lock = source("../../components/mobile/app_lock.tsx");
    const memory = lock.indexOf("await keep_server_sign_outs_in_memory()");
    const hold = lock.indexOf("await hold_every_server_sign_out(");
    const finish = lock.indexOf("with_timeout(finish_server_sign_outs()");

    expect(memory).toBeGreaterThan(0);
    expect(hold).toBeGreaterThan(memory);
    expect(hold).toBeLessThan(lock.indexOf("await purge_all_local_data()"));
    expect(finish).toBeGreaterThan(
      lock.lastIndexOf("await purge_all_local_data()"),
    );
    expect(finish).toBeLessThan(lock.indexOf('window.location.href = "/"'));
  });

  it("keeps the stored entry for an ordinary sign-out", () => {
    expect(source("use_auth_provider_state.ts")).not.toContain(
      "keep_server_sign_outs_in_memory",
    );
    expect(source("purge_local_data.ts")).not.toContain(
      "keep_server_sign_outs_in_memory",
    );
  });
});
