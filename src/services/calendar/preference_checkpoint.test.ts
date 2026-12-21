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

import {
  accept_preferences_snapshot as accept,
  may_initialize_preferences,
} from "./preference_checkpoint";
import {
  forget_busy_permissions,
  grant_busy_permission,
  permitted_busy_calendars,
  prepare_busy_permission,
  retain_busy_permissions,
  revoke_busy_permission,
} from "./busy_feed_consent";

import * as storage from "@/lib/safe_storage";

const first = btoa("a".repeat(32));
const second = btoa("b".repeat(32));

beforeEach(() => {
  localStorage.removeItem("aster:calendar-preferences:a");
  localStorage.removeItem("aster:calendar-preferences:b");
  forget_busy_permissions("a");
  forget_busy_permissions("b");
});

describe("preference checkpoints", () => {
  it("accepts an unchanged snapshot and keeps the latest snapshot per account", async () => {
    expect(await accept("a", 2, first)).toBe(true);
    expect(await accept("a", 2, first)).toBe(true);
    expect(await accept("a", 2, second)).toBe(false);
    expect(await accept("a", 3, second)).toBe(true);
    expect(await accept("a", 2, first)).toBe(false);
    expect(await accept("a", 4, first)).toBe(false);
    expect(await accept("a", undefined, first)).toBe(false);
    expect(may_initialize_preferences("a")).toBe(false);
    expect(await accept("b", 1, first)).toBe(true);
  });

  it("keeps a corrupt local checkpoint from resetting the account", async () => {
    localStorage.setItem("aster:calendar-preferences:a", "invalid");
    expect(await accept("a", 1, first)).toBe(false);
    expect(may_initialize_preferences("a")).toBe(false);
  });

  it("rejects a late response after a newer read", async () => {
    const results = await Promise.all([
      accept("a", 9, second),
      accept("a", 8, first),
    ]);

    expect(results).toEqual([true, false]);
  });
});

describe("busy sharing confirmation", () => {
  it("keeps a stopped link paused after reloading old settings", async () => {
    const stale = ["work"];

    expect(grant_busy_permission("a", "work")).toBe(true);
    expect(grant_busy_permission("b", "work")).toBe(true);
    revoke_busy_permission("a", "work");
    retain_busy_permissions("a", stale);
    expect(permitted_busy_calendars("a", stale)).toEqual([]);
    expect(permitted_busy_calendars("b", stale)).toEqual(stale);
    vi.resetModules();
    const reloaded = await import("./busy_feed_consent");

    reloaded.retain_busy_permissions("a", stale);
    expect(reloaded.permitted_busy_calendars("a", stale)).toEqual([]);
    expect(reloaded.permitted_busy_calendars("b", stale)).toEqual([]);
  });

  it("checks the same account and current permission before each upload", () => {
    const allowed = () => permitted_busy_calendars("a", ["work"]);

    expect(allowed()).toEqual([]);
    expect(grant_busy_permission("a", "work")).toBe(true);
    expect(allowed()).toEqual(["work"]);
    expect(permitted_busy_calendars("b", ["work"])).toEqual([]);
    retain_busy_permissions("a", []);
    expect(allowed()).toEqual([]);
    grant_busy_permission("a", "work");
    forget_busy_permissions("a");
    expect(allowed()).toEqual([]);
  });

  it("cancels a pending link even when the browser cannot remove its token", () => {
    const confirm = prepare_busy_permission("a", "work");
    const remove = vi
      .spyOn(storage, "safe_local_remove")
      .mockImplementation(() => undefined);
    const set = vi.spyOn(storage, "safe_local_set").mockReturnValue(false);

    try {
      revoke_busy_permission("a", "work");
      expect(confirm()).toBe(false);
      expect(permitted_busy_calendars("a", ["work"])).toEqual([]);
    } finally {
      remove.mockRestore();
      set.mockRestore();
    }
    expect(grant_busy_permission("a", "work")).toBe(true);
    expect(permitted_busy_calendars("a", ["work"])).toEqual(["work"]);
  });

  it("keeps pending links inactive and retires them when sharing is removed", () => {
    const confirm = prepare_busy_permission("a", "work");

    expect(permitted_busy_calendars("a", ["work"])).toEqual([]);
    retain_busy_permissions("a", []);
    expect(confirm()).toBe(false);
    expect(permitted_busy_calendars("a", ["work"])).toEqual([]);
  });

  it("does not resume when a pending link finishes after a stop", () => {
    const confirm = prepare_busy_permission("a", "work");

    revoke_busy_permission("a", "work");
    expect(confirm()).toBe(false);
    expect(permitted_busy_calendars("a", ["work"])).toEqual([]);
  });
});
