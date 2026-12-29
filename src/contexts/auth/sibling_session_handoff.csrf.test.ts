// @vitest-environment jsdom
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
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./vault_decryption", () => ({
  decrypt_vault_with_lock: vi.fn(async () => null),
}));
vi.mock("@/services/api/client", () => ({
  api_client: {
    get_cached_user_info: () => null,
    get_expected_user_id: () => null,
    set_dev_token: vi.fn(),
    set_session_renewer: vi.fn(),
  },
}));
vi.mock("@/services/api/client/helpers", () => ({
  API_BASE_URL: "/api",
}));
vi.mock("@/services/api/auth", () => ({
  verify_auth_status: vi.fn(async () => true),
}));
vi.mock("@/services/app_lock_store", () => ({
  get_app_lock_config: () => null,
}));

import {
  resume_handoff_session,
  stop_handoff_renewal,
} from "./sibling_session_handoff";

import {
  clear_csrf_cache,
  get_csrf_token_from_cookie,
} from "@/services/api/csrf";
import { parse_handoff_session } from "@/lib/session_handoff/session_handoff_protocol";

const USER_ID = "0b6f1c2e-4a3d-4c8e-9f10-2a3b4c5d6e7f";
const CSRF_TOKEN = `7e6d5c4b-3a2b-4c1d-8e0f-9a8b7c6d5e4f:1800000000.${"a".repeat(43)}`;

function access_token(): string {
  const now = Math.floor(Date.now() / 1000);

  return `aGVhZGVy.${btoa(JSON.stringify({ iat: now, exp: now + 300 })).replace(/=+$/, "")}.c2ln`;
}

const SESSION = {
  user: { id: USER_ID, username: "sample", email: "sample@example.com" },
  passphrase: "sample passphrase",
  encrypted_vault: "dmF1bHQ=",
  vault_nonce: "bm9uY2U=",
};

beforeEach(() => {
  stop_handoff_renewal();
  clear_csrf_cache();
  sessionStorage.clear();
});

describe("a session shared without cookies", () => {
  it("receives the token that lets it save changes", () => {
    const session = {
      ...SESSION,
      access_token: access_token(),
      csrf_token: CSRF_TOKEN,
    };

    expect(parse_handoff_session(session)).toEqual(session);
  });

  it("can still save changes after a reload", async () => {
    sessionStorage.setItem(`aster_handoff_token_${USER_ID}`, access_token());
    sessionStorage.setItem(`aster_handoff_csrf_${USER_ID}`, CSRF_TOKEN);

    expect(await resume_handoff_session(USER_ID, () => undefined)).toBe(true);
    expect(get_csrf_token_from_cookie()).toBe(CSRF_TOKEN);
    stop_handoff_renewal();
  });

  it("refuses a save token that arrives without a session token", () => {
    expect(
      parse_handoff_session({ ...SESSION, csrf_token: CSRF_TOKEN }),
    ).toBeNull();
  });
});
