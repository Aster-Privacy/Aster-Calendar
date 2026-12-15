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
import { describe, expect, it } from "vitest";

import { resolve_calendar_blank_state } from "@/components/calendar/calendar_blank_state";

const BLANK = {
  is_blank: true,
  keys_loading: false,
  decrypt_failure_count: 0,
  unreadable_calendar_count: 0,
};

describe("resolve_calendar_blank_state", () => {
  it("shows the first-run state for a new account with nothing stored", () => {
    expect(resolve_calendar_blank_state(BLANK)).toBe("first_run");
  });

  it("never calls the calendar empty when calendars failed to decrypt", () => {
    expect(
      resolve_calendar_blank_state({
        ...BLANK,
        decrypt_failure_count: 3,
        unreadable_calendar_count: 3,
      }),
    ).toBe("locked");
  });

  it("never calls the calendar empty when only events failed to decrypt", () => {
    expect(
      resolve_calendar_blank_state({ ...BLANK, decrypt_failure_count: 7 }),
    ).toBe("locked");
  });

  it("waits while the account keys are still loading", () => {
    expect(
      resolve_calendar_blank_state({
        ...BLANK,
        keys_loading: true,
        decrypt_failure_count: 3,
      }),
    ).toBe("none");
    expect(
      resolve_calendar_blank_state({ ...BLANK, keys_loading: true }),
    ).toBe("none");
  });

  it("hides the locked state once you dismiss it", () => {
    expect(
      resolve_calendar_blank_state({
        ...BLANK,
        decrypt_failure_count: 5,
        unreadable_calendar_count: 5,
        notice_dismissed: true,
      }),
    ).toBe("none");
  });

  it("shows nothing when there are events to display", () => {
    expect(
      resolve_calendar_blank_state({
        ...BLANK,
        is_blank: false,
        decrypt_failure_count: 2,
      }),
    ).toBe("none");
  });
});
