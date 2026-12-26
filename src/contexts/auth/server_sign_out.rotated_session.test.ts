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

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  refresh_token: "user-1.refresh-1",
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
  get_account_tokens: async () => ({
    access_token: null,
    refresh_token: mocks.refresh_token,
  }),
  get_all_accounts: async () => [],
}));
vi.mock("@/services/api/client/token_subject", () => ({
  token_subject: (token: string) => token.split(".")[0],
}));
vi.mock("@/services/api/csrf", () => ({
  get_csrf_token_from_cookie: () => null,
}));
vi.mock("@/services/api/client", () => ({
  api_client: {
    get_access_token: () => null,
    get_active_refresh_token: () => null,
  },
}));

interface SentRequest {
  path: string;
  body: Record<string, unknown>;
  headers: Record<string, string>;
  credentials?: string;
}

const SESSION_OVER = { code: "REFRESH_TOKEN_REVOKED" };
const requests: SentRequest[] = [];

function answer(status: number, body: unknown = {}): Response {
  return new Response(JSON.stringify(body), { status });
}

function respond_with(
  sign_out: () => Response,
  refresh: () => Response = () => answer(401, SESSION_OVER),
): void {
  mocks.fetch.mockImplementation(async (url: string, init: RequestInit) => {
    requests.push({
      path: url.slice(url.indexOf("/core/v1/")),
      body: JSON.parse(String(init.body)),
      headers: init.headers as Record<string, string>,
      credentials: init.credentials,
    });

    return url.endsWith("/auth/refresh") ? refresh() : sign_out();
  });
}

function paths(): string[] {
  return requests.map((request) => request.path);
}

async function finish_held_sign_out(): Promise<number> {
  vi.resetModules();
  const page = await import("./server_sign_out");

  await page.hold_server_sign_out("user-1");
  await page.finish_server_sign_outs();

  return (await page.read_server_sign_outs()).length;
}

beforeEach(() => {
  localStorage.clear();
  requests.length = 0;
  mocks.fetch.mockReset();
  mocks.refresh_token = "user-1.refresh-1";
});

describe("finishing a sign-out after the session was renewed elsewhere", () => {
  it("ends the session with the saved token", async () => {
    respond_with(() => answer(200));

    expect(await finish_held_sign_out()).toBe(0);
    expect(paths()).toEqual(["/core/v1/auth/logout"]);
    expect(requests[0].body).toMatchObject({
      refresh_token: "user-1.refresh-1",
      expected_user_id: "user-1",
    });
    expect(requests[0].credentials).toBe("omit");
    expect(requests[0].headers.Authorization).toBeUndefined();
  });

  it("keeps the sign-out when the server does not accept a saved token", async () => {
    respond_with(() => answer(403));

    expect(await finish_held_sign_out()).toBe(1);
    expect(paths()).toEqual(["/core/v1/auth/logout", "/core/v1/auth/refresh"]);
  });

  it("forgets the sign-out when both requests report the session over", async () => {
    respond_with(() => answer(401, SESSION_OVER));

    expect(await finish_held_sign_out()).toBe(0);
  });

  it.each([429, 500, 503])("tries again later after a %i", async (status) => {
    respond_with(() => answer(status));

    expect(await finish_held_sign_out()).toBe(1);
    expect(paths()).toEqual(["/core/v1/auth/logout"]);
  });

  it("never sends the token of another account", async () => {
    mocks.refresh_token = "user-2.refresh-1";
    respond_with(() => answer(200));

    expect(await finish_held_sign_out()).toBe(1);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
