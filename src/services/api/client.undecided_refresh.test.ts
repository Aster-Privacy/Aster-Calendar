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

vi.mock("@/services/routing/routing_provider", () => ({
  routed_fetch: vi.fn(),
  get_effective_base_url: (default_base_url: string) => default_base_url,
  get_effective_timeout: (default_timeout: number) => default_timeout,
  get_effective_retry_count: () => 0,
  get_effective_retry_delay: () => 1,
}));

vi.mock("@/services/account_manager", () => ({
  update_account_tokens: async () => true,
  get_current_account_id: async () => OWNER,
  get_account_tokens: async () => ({
    access_token: null,
    refresh_token: null,
  }),
  read_stored_refresh_token: async () => null,
}));

const { routed_fetch } = await import("@/services/routing/routing_provider");
const { ApiClient } = await import("./client/api_client");

const OWNER = "3c74a773-b6e8-40ed-a375-c9a26fe97d04";
const ROSTER_KEY = "astermail_accounts_v6";

function json_response(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as unknown as Response;
}

function answer_refresh(refresh: () => Response): void {
  vi.mocked(routed_fetch).mockImplementation(async (url: string) => {
    if (String(url).includes("/auth/refresh")) return refresh();

    return json_response(401, { error: "expired", code: "UNAUTHORIZED" });
  });
}

const undecided: Array<[string, () => Response]> = [
  ["is unavailable", () => json_response(503, { error: "unavailable" })],
  [
    "is rate limited",
    () => json_response(429, { error: "slow down", code: "RATE_LIMITED" }),
  ],
  [
    "cannot be reached",
    () => {
      throw new TypeError("Failed to fetch");
    },
  ],
];

describe("the first session check of a page load", () => {
  let client: InstanceType<typeof ApiClient>;

  const verify = async (): Promise<boolean> => {
    const pending = client.verify_initial_auth();

    await vi.advanceTimersByTimeAsync(5 * 60_000);

    return pending;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(routed_fetch).mockReset();
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem(ROSTER_KEY, "opaque");
    client = new ApiClient();
    client.set_expected_user_id(OWNER);
  });

  afterEach(() => {
    client.set_authenticated(false);
    vi.useRealTimers();
  });

  it.each(undecided)(
    "keeps the session when renewal %s",
    async (_label, refresh) => {
      client.set_dev_token("access_old", undefined, OWNER);
      answer_refresh(refresh);

      await expect(verify()).resolves.toBe(true);
      expect(client.is_authenticated()).toBe(true);
    },
  );

  it.each(undecided)(
    "keeps the session without a session cookie when renewal %s",
    async (_label, refresh) => {
      answer_refresh(refresh);

      await expect(verify()).resolves.toBe(true);
      expect(client.is_authenticated()).toBe(true);
    },
  );

  it("keeps the session while the other app cannot answer", async () => {
    client.set_dev_token("access_old", undefined, OWNER);
    client.set_session_renewer(async () => null);
    answer_refresh(() => json_response(401, { error: "unauthorized" }));

    await expect(verify()).resolves.toBe(true);
  });

  it("signs out when the other app refuses", async () => {
    client.set_dev_token("access_old", undefined, OWNER);
    client.set_session_renewer(async () => false);
    answer_refresh(() => json_response(401, { error: "unauthorized" }));

    await expect(verify()).resolves.toBe(false);
  });

  it("signs out when the server refuses the token and the renewal", async () => {
    client.set_dev_token("access_old", undefined, OWNER);
    answer_refresh(() => json_response(401, { error: "unauthorized" }));

    await expect(verify()).resolves.toBe(false);
    expect(client.is_authenticated()).toBe(false);
  });

  it("signs out without a session cookie when the server refuses", async () => {
    answer_refresh(() => json_response(401, { error: "unauthorized" }));

    await expect(verify()).resolves.toBe(false);
  });
});
