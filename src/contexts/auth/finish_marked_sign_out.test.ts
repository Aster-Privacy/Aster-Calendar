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

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  cookie: "",
  active_access: null as string | null,
  active_refresh: null as string | null,
}));

vi.mock("@/services/routing/routing_provider", () => ({
  get_effective_base_url: (base: string) => base,
  routed_fetch: (...args: unknown[]) => mocks.fetch(...args),
}));
vi.mock("@/services/account_manager", () => ({
  get_account_tokens: async () => ({ access_token: null, refresh_token: null }),
  get_all_accounts: async () => [],
}));
vi.mock("@/services/crypto/secure_storage", () => ({
  device_retrieve_strict: async () => null,
  device_store: async () => undefined,
}));
vi.mock("@/services/api/client", () => ({
  api_client: {
    get_access_token: () => mocks.active_access,
    get_active_refresh_token: () => mocks.active_refresh,
  },
}));
vi.mock("./auth_helpers", () => ({
  with_timeout: (task: Promise<unknown>, ms: number) =>
    Promise.race([
      task,
      new Promise((resolve) => setTimeout(() => resolve(null), ms)),
    ]),
}));

import {
  current_session_marks,
  finish_marked_sign_out,
  finish_marked_sign_out_at_boot,
} from "./finish_marked_sign_out";
import {
  SIGN_OUT_MARKER_KEY,
  has_unfinished_sign_out,
  save_sign_out_marks,
  session_mark,
} from "./sign_out_marker";

const here = dirname(fileURLToPath(import.meta.url));
const REFRESH = "/core/v1/auth/refresh";
const SIGN_OUT = "/core/v1/auth/logout";
const OLD_CSRF = "session-old:1000.sig";
const RENEWED_CSRF = "session-old:2000.sig";
const NEW_CSRF = "session-new:3000.sig";

interface SentRequest {
  path: string;
  body: string;
  headers: Record<string, string>;
  credentials?: string;
}

const requests: SentRequest[] = [];
const original_cookie = Object.getOwnPropertyDescriptor(document, "cookie");

function source(path: string): string {
  return readFileSync(resolve(here, path), "utf8").replace(/\r\n/g, "\n");
}

function answer(status: number, body: unknown = {}): Response {
  return new Response(JSON.stringify(body), { status });
}

function set_csrf_cookie(...values: string[]): void {
  mocks.cookie = ["theme=dark", ...values.map((v) => `csrf_token=${v}`)].join(
    "; ",
  );
}

function respond_with(
  sign_out: () => Response,
  refresh: () => Response = () => answer(500),
): void {
  mocks.fetch.mockImplementation(async (url: string, init: RequestInit) => {
    requests.push({
      path: url.slice(url.indexOf("/core/v1/")),
      body: String(init.body),
      headers: init.headers as Record<string, string>,
      credentials: init.credentials,
    });

    return url.endsWith(REFRESH) ? refresh() : sign_out();
  });
}

function paths(): string[] {
  return requests.map((request) => request.path);
}

function make_token(claims: object): string {
  return `${btoa("{}")}.${btoa(JSON.stringify(claims))}.signature`;
}

function mark_old_session(): void {
  save_sign_out_marks([session_mark("session-old")]);
}

beforeEach(() => {
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => mocks.cookie,
  });
  localStorage.clear();
  requests.length = 0;
  mocks.fetch.mockReset();
  mocks.cookie = "";
  mocks.active_access = null;
  mocks.active_refresh = null;
});

afterEach(() => {
  vi.useRealTimers();
  if (original_cookie) {
    Object.defineProperty(document, "cookie", original_cookie);
  } else {
    Reflect.deleteProperty(document, "cookie");
  }
});

describe("finishing a marked sign-out", () => {
  it("ends the session after a reload once the network is back", async () => {
    set_csrf_cookie(OLD_CSRF);
    save_sign_out_marks(current_session_marks());
    mocks.fetch.mockRejectedValue(new TypeError("offline"));

    await finish_marked_sign_out_at_boot();
    expect(has_unfinished_sign_out()).toBe(true);

    respond_with(() => answer(200));
    window.dispatchEvent(new Event("online"));

    await vi.waitFor(() => expect(has_unfinished_sign_out()).toBe(false));
    expect(paths()).toEqual([SIGN_OUT]);
    expect(requests[0].credentials).toBe("include");
    expect(requests[0].headers["X-CSRF-Token"]).toBe(OLD_CSRF);
    expect(requests[0].headers.Authorization).toBeUndefined();
  });

  it("stores neither a token nor an id", () => {
    set_csrf_cookie(OLD_CSRF);
    save_sign_out_marks(current_session_marks());

    const stored = localStorage.getItem(SIGN_OUT_MARKER_KEY);

    expect(stored).toMatch(/^[0-9a-f]{64}@\d+$/);
    expect(JSON.stringify({ ...localStorage })).not.toContain("session-old");
  });

  it("leaves a newer sign-in alone", async () => {
    mark_old_session();
    set_csrf_cookie(NEW_CSRF);

    await finish_marked_sign_out();

    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("leaves a sign-in that happens during the request alone", async () => {
    mark_old_session();
    set_csrf_cookie(OLD_CSRF);
    respond_with(() => {
      set_csrf_cookie(NEW_CSRF);

      return answer(403);
    });

    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT]);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it.each([
    ["after", [NEW_CSRF, OLD_CSRF]],
    ["before", [OLD_CSRF, NEW_CSRF]],
    ["next to an unreadable one", [OLD_CSRF, "unreadable"]],
  ])("sends nothing while an old cookie sits %s", async (_, cookies) => {
    mark_old_session();
    set_csrf_cookie(...cookies);
    respond_with(() => answer(200));

    await finish_marked_sign_out();

    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(has_unfinished_sign_out()).toBe(true);

    set_csrf_cookie(OLD_CSRF);
    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT]);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("signs out when every cookie belongs to a marked session", async () => {
    mark_old_session();
    set_csrf_cookie(RENEWED_CSRF, OLD_CSRF);
    respond_with(() => answer(200));

    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT]);
    expect(requests[0].headers["X-CSRF-Token"]).toBe(RENEWED_CSRF);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("stops when a new sign-in joins the old cookie during the request", async () => {
    mark_old_session();
    set_csrf_cookie(OLD_CSRF);
    respond_with(() => {
      set_csrf_cookie(NEW_CSRF, OLD_CSRF);

      return answer(403);
    });

    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT]);
    expect(has_unfinished_sign_out()).toBe(true);
  });

  it("does not sign out after a renewal when another session is present", async () => {
    mark_old_session();
    respond_with(
      () => answer(200),
      () => {
        set_csrf_cookie(RENEWED_CSRF, NEW_CSRF);

        return answer(200, { csrf_token: RENEWED_CSRF });
      },
    );

    await finish_marked_sign_out();

    expect(paths()).toEqual([REFRESH]);
    expect(has_unfinished_sign_out()).toBe(true);
  });

  it("renews once when the cookies are too old", async () => {
    mark_old_session();
    respond_with(
      () => answer(200),
      () => answer(200, { csrf_token: RENEWED_CSRF }),
    );

    await finish_marked_sign_out();

    expect(paths()).toEqual([REFRESH, SIGN_OUT]);
    expect(requests.map((request) => request.credentials)).toEqual([
      "include",
      "include",
    ]);
    expect(requests[0].headers["X-Aster-Vault-Level"]).toBe("2");
    expect(requests[1].headers["X-CSRF-Token"]).toBe(RENEWED_CSRF);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("does not end a different session that a renewal returns", async () => {
    mark_old_session();
    respond_with(
      () => answer(200),
      () => answer(200, { csrf_token: NEW_CSRF }),
    );

    await finish_marked_sign_out();

    expect(paths()).toEqual([REFRESH]);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("stops when the server no longer knows the session", async () => {
    mark_old_session();
    set_csrf_cookie(OLD_CSRF);
    respond_with(
      () => answer(401),
      () => answer(401),
    );

    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT, REFRESH]);
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it.each([429, 500, 503])("tries again later after a %i", async (status) => {
    mark_old_session();
    set_csrf_cookie(OLD_CSRF);
    respond_with(() => answer(status));

    await finish_marked_sign_out();

    expect(paths()).toEqual([SIGN_OUT]);
    expect(has_unfinished_sign_out()).toBe(true);
  });

  it("does not hold up the start for a server that never answers", async () => {
    vi.useFakeTimers();
    mark_old_session();
    set_csrf_cookie(OLD_CSRF);
    let release: (response: Response) => void = () => undefined;

    mocks.fetch.mockReturnValue(
      new Promise<Response>((resolve) => {
        release = resolve;
      }),
    );

    const boot = finish_marked_sign_out_at_boot();

    await vi.advanceTimersByTimeAsync(3000);
    await expect(boot).resolves.toBeUndefined();
    expect(has_unfinished_sign_out()).toBe(true);

    release(answer(200));
    await finish_marked_sign_out();
    expect(has_unfinished_sign_out()).toBe(false);
  });

  it("ignores a value it cannot read", async () => {
    localStorage.setItem(SIGN_OUT_MARKER_KEY, "1");

    await finish_marked_sign_out_at_boot();

    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(has_unfinished_sign_out()).toBe(false);
  });
});

describe("choosing the session to mark", () => {
  it("prefers the session of the open account over the cookies", () => {
    mocks.active_access = make_token({ sub: "user-1", session_id: "session-1" });
    set_csrf_cookie(NEW_CSRF);

    expect(current_session_marks()).toEqual([session_mark("session-1")]);
  });

  it("keeps the marks of an earlier unfinished sign-out", () => {
    mark_old_session();
    set_csrf_cookie(NEW_CSRF);

    expect(current_session_marks()).toEqual([
      session_mark("session-old"),
      session_mark("session-new"),
    ]);
  });

  it("marks nothing without a session", () => {
    expect(current_session_marks()).toEqual([]);
    save_sign_out_marks([]);
    expect(localStorage.getItem(SIGN_OUT_MARKER_KEY)).toBeNull();
  });
});

describe("marked sign-out call sites", () => {
  it("marks the session around the wipe from the lock screen", () => {
    const lock = source("../../components/mobile/app_lock.tsx");
    const from = lock.indexOf("const handle_duress_confirm");
    const body = lock.slice(from, lock.indexOf("const reject_input", from));
    const collect = body.indexOf("current_session_marks()");
    const first_wipe = body.indexOf("await purge_all_local_data()");
    const last_wipe = body.lastIndexOf("await purge_all_local_data()");
    const saved = body.lastIndexOf("save_sign_out_marks(marks)");
    const finish = body.indexOf("with_timeout(finish_marked_sign_out()");

    expect(collect).toBeGreaterThan(0);
    expect(body.indexOf("save_sign_out_marks(marks)")).toBeLessThan(first_wipe);
    expect(collect).toBeLessThan(first_wipe);
    expect(saved).toBeGreaterThan(last_wipe);
    expect(finish).toBeGreaterThan(saved);
    expect(finish).toBeLessThan(body.indexOf('window.location.href = "/"'));
  });

  it("finishes before any account is restored at the start", () => {
    const state = source("use_auth_account_state.ts");
    const finish = state.indexOf("await finish_marked_sign_out_at_boot()");

    expect(finish).toBeGreaterThan(0);
    expect(finish).toBeLessThan(state.indexOf("await load_accounts_at_boot()"));
  });
});
