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

import {
  UNREADABLE_NOTICE_CHANGED_EVENT,
  clear_unreadable_notice_dismissal,
  dismiss_unreadable_notice,
  is_unreadable_notice_dismissed,
  unreadable_notice_signature,
} from "@/services/calendar/unreadable_notice_dismissal";

const SIGNUP_SET = unreadable_notice_signature(
  ["cal-a", "cal-b"],
  ["evt-1", "evt-2", "evt-3"],
);

describe("unreadable notice dismissal", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("keeps the notice dismissed across reloads for the same items", () => {
    expect(is_unreadable_notice_dismissed("user-1", SIGNUP_SET)).toBe(false);

    dismiss_unreadable_notice("user-1", SIGNUP_SET);

    const reloaded = unreadable_notice_signature(
      ["cal-b", "cal-a"],
      ["evt-3", "evt-1", "evt-2"],
    );

    expect(is_unreadable_notice_dismissed("user-1", reloaded)).toBe(true);
  });

  it("shows the notice again when a new unreadable item appears", () => {
    dismiss_unreadable_notice("user-1", SIGNUP_SET);

    const grown = unreadable_notice_signature(
      ["cal-a", "cal-b"],
      ["evt-1", "evt-2", "evt-3", "evt-4"],
    );

    expect(is_unreadable_notice_dismissed("user-1", grown)).toBe(false);
  });

  it("keeps each account's dismissal separate", () => {
    dismiss_unreadable_notice("user-1", SIGNUP_SET);

    expect(is_unreadable_notice_dismissed("user-2", SIGNUP_SET)).toBe(false);
  });

  it("never stores the item ids themselves", () => {
    dismiss_unreadable_notice("user-1", SIGNUP_SET);

    const stored = Object.keys(localStorage).map((key) =>
      localStorage.getItem(key),
    );

    expect(stored.join("")).not.toContain("cal-a");
    expect(stored.join("")).not.toContain("evt-1");
  });

  it("does nothing without an account or unreadable items", () => {
    dismiss_unreadable_notice(null, SIGNUP_SET);
    dismiss_unreadable_notice("user-1", unreadable_notice_signature([], []));

    expect(localStorage.length).toBe(0);
    expect(is_unreadable_notice_dismissed("user-1", "")).toBe(false);
  });

  it("tells open views when the dismissal changes", () => {
    const listener = vi.fn();

    window.addEventListener(UNREADABLE_NOTICE_CHANGED_EVENT, listener);
    dismiss_unreadable_notice("user-1", SIGNUP_SET);
    clear_unreadable_notice_dismissal("user-1");
    window.removeEventListener(UNREADABLE_NOTICE_CHANGED_EVENT, listener);

    expect(listener).toHaveBeenCalledTimes(2);
    expect(is_unreadable_notice_dismissed("user-1", SIGNUP_SET)).toBe(false);
  });
});
