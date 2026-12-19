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

const locked = vi.hoisted(() => ({ value: false }));

vi.mock("@/services/lockdown_store", () => ({
  is_any_lockdown_active: () => locked.value,
}));

vi.mock("./client", () => ({
  api_client: {
    post: vi.fn(async () => ({
      data: {
        profiles: { "peer@astermail.org": { display_name: "Real Name" } },
      },
    })),
  },
}));

describe("peer profile hints", () => {
  beforeEach(() => {
    vi.resetModules();
    locked.value = false;
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("cancels queued profile requests when Lockdown starts", async () => {
    const mod = await import("./profiles");
    const { api_client } = await import("./client");

    vi.mocked(api_client.post).mockClear();
    const result = mod.fetch_peer_profile("peer@astermail.org");

    locked.value = true;
    expect(await result).toBeNull();
    expect(api_client.post).not.toHaveBeenCalled();
    expect(mod.get_peer_profile_hint("peer@astermail.org")).toBeNull();
  });

  it("remembers a fetched profile across a reload", async () => {
    const first = await import("./profiles");

    expect(first.get_peer_profile_hint("peer@astermail.org")).toBeNull();
    await first.fetch_peer_profile("peer@astermail.org");
    await vi.waitFor(() => {
      expect(
        window.localStorage.getItem("aster_peer_profile_hints_v1"),
      ).toBeTruthy();
    });

    vi.resetModules();

    const reloaded = await import("./profiles");

    expect(
      reloaded.get_cached_peer_profile("peer@astermail.org"),
    ).toBeUndefined();
    expect(
      reloaded.get_peer_profile_hint("peer@astermail.org")?.display_name,
    ).toBe("Real Name");
  });

  it("drops every hint when the cache is cleared", async () => {
    const mod = await import("./profiles");

    await mod.fetch_peer_profile("peer@astermail.org");
    await vi.waitFor(() => {
      expect(
        window.localStorage.getItem("aster_peer_profile_hints_v1"),
      ).toBeTruthy();
    });
    mod.clear_profiles_cache();
    expect(mod.get_peer_profile_hint("peer@astermail.org")).toBeNull();
    expect(
      window.localStorage.getItem("aster_peer_profile_hints_v1"),
    ).toBeNull();
  });
});
