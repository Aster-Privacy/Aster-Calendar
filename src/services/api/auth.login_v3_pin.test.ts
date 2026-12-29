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

const post = vi.fn(async () => ({ data: { user_id: "user-1" } }));

vi.mock("@/services/api/client", () => ({
  api_client: {
    post,
    get: vi.fn(),
    set_csrf: vi.fn(),
    set_dev_token: vi.fn(),
    set_authenticated: vi.fn(),
  },
}));

const { login_user } = await import("./auth");

const request = { user_hash: "hash-1", password_hash: "proof" };

describe("sign-in method downgrade", () => {
  beforeEach(() => {
    localStorage.clear();
    post.mockClear();
  });

  it("asks before sending the older proof for an enrolled account", async () => {
    localStorage.setItem("astermail_login_v3_pin:hash-1", "1");

    const first = await login_user(request);

    expect(first.server_code).toBe("LOGIN_V3_UNAVAILABLE");
    expect(post).not.toHaveBeenCalled();

    const second = await login_user(request);

    expect(second.error).toBeUndefined();
    expect(post).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("astermail_login_v3_pin:hash-1")).toBeNull();
  });

  it("signs in as before for an account that never enrolled", async () => {
    const result = await login_user(request);

    expect(result.error).toBeUndefined();
    expect(post).toHaveBeenCalledTimes(1);
  });
});
