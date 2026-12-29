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
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const set_dev_token = vi.hoisted(() => vi.fn());
const renew_spy = vi.hoisted(() => vi.fn());
const cookie = vi.hoisted(() => ({ csrf: null as string | null }));

vi.mock("./vault_decryption", () => ({
  decrypt_vault_with_lock: vi.fn(async () => null),
}));
vi.mock("@/services/api/client", () => ({
  api_client: {
    get_cached_user_info: () => null,
    get_expected_user_id: () => null,
    set_dev_token,
    set_session_renewer: vi.fn(),
  },
}));
vi.mock("@/services/api/client/helpers", () => ({ API_BASE_URL: "/api" }));
vi.mock("@/services/api/csrf", () => ({
  get_csrf_token_from_cookie: () => cookie.csrf,
  set_csrf_token: () => undefined,
  clear_csrf_cache: () => undefined,
}));
vi.mock("@/services/api/auth", () => ({
  verify_auth_status: vi.fn(async () => false),
}));
vi.mock("@/services/app_lock_store", () => ({
  get_app_lock_config: () => null,
}));
vi.mock("@/lib/session_handoff/session_handoff_client", () => ({
  AUTO_SIGN_IN_BUDGET_MS: 1000,
  open_bridge_channel: vi.fn(),
  renew_sibling_session: renew_spy,
  request_sibling_session: vi.fn(),
  request_sibling_session_auto: vi.fn(),
}));

const USER_ID = "0b6f1c2e-4a3d-4c8e-9f10-2a3b4c5d6e7f";

function token(expires_in_seconds: number): string {
  const exp = Math.floor(Date.now() / 1000) + expires_in_seconds;

  return `head.${btoa(JSON.stringify({ exp }))}.sig`;
}

async function reload_after_handoff(access_token: string) {
  const first = await import("./sibling_session_handoff");

  first.start_handoff_renewal(USER_ID, access_token, () => undefined).stop();
  vi.resetModules();
  set_dev_token.mockClear();

  return import("./sibling_session_handoff");
}

beforeEach(() => {
  cookie.csrf = null;
  set_dev_token.mockClear();
  renew_spy.mockReset();
});

afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("reloading a tab that signed in with a handoff token", () => {
  it("keeps the session from the same tab", async () => {
    const access_token = token(300);
    const reloaded = await reload_after_handoff(access_token);

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(true);
    expect(set_dev_token).toHaveBeenCalledWith(access_token, undefined, USER_ID);
    reloaded.stop_handoff_renewal();
  });

  it("renews an expired token before using it", async () => {
    const renewed = token(300);

    renew_spy.mockResolvedValue({ access_token: renewed });

    const reloaded = await reload_after_handoff(token(-10));

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(true);
    expect(set_dev_token).toHaveBeenCalledWith(renewed, undefined, USER_ID);
    reloaded.stop_handoff_renewal();
  });

  it("drops an expired token the other app no longer renews", async () => {
    renew_spy.mockResolvedValue(null);

    const reloaded = await reload_after_handoff(token(-10));

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(false);
    expect(set_dev_token).not.toHaveBeenCalled();
  });

  it("keeps an expired token while the other app cannot answer", async () => {
    renew_spy.mockRejectedValueOnce(new Error("unreachable"));

    const expired = token(-10);
    const reloaded = await reload_after_handoff(expired);

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(true);
    expect(set_dev_token).toHaveBeenCalledWith(expired, undefined, USER_ID);
    expect(sessionStorage.getItem(`aster_handoff_token_${USER_ID}`)).toBe(
      expired,
    );
    reloaded.stop_handoff_renewal();
  });

  it("leaves a tab with a working cookie session alone", async () => {
    cookie.csrf = "csrf";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ user_id: USER_ID }))),
    );

    const reloaded = await reload_after_handoff(token(300));

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(false);
    expect(set_dev_token).not.toHaveBeenCalled();
  });

  it("forgets the token when the account signs out", async () => {
    const reloaded = await reload_after_handoff(token(300));
    const { clear_session_passphrase } = await import("./session_passphrase");

    await clear_session_passphrase(USER_ID);

    await expect(
      reloaded.resume_handoff_session(USER_ID, () => undefined),
    ).resolves.toBe(false);
  });

  it("resumes before the server verdict on boot", () => {
    const source = readFileSync(
      resolve(
        dirname(fileURLToPath(import.meta.url)),
        "use_auth_account_state.ts",
      ),
      "utf8",
    );
    const resume = source.indexOf("await resume_handoff_session(");

    expect(resume).toBeGreaterThan(0);
    expect(resume).toBeLessThan(source.indexOf("verify_auth_status()"));
  });
});
