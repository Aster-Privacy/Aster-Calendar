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

import { resolve_event_form_range } from "@/components/calendar/event_form_range";

function timed_fields(start_time: string, end_time: string, end_date?: string) {
  return {
    is_all_day: false,
    start_date: "2026-03-04",
    end_date: end_date ?? "2026-03-04",
    start_time,
    end_time,
    start_zone: null,
    end_zone: null,
  };
}

describe("resolve_event_form_range", () => {
  it("keeps an end time equal to the start time as a zero length event", () => {
    const range = resolve_event_form_range(timed_fields("17:00", "17:00"));

    expect(range.has_invalid_dates).toBe(false);
    expect(range.has_range_error).toBe(false);
    expect(range.range_end.getTime()).toBe(range.range_start.getTime());
  });

  it("keeps a regular range unchanged", () => {
    const range = resolve_event_form_range(timed_fields("09:00", "10:30"));

    expect(range.range_end.getTime() - range.range_start.getTime()).toBe(
      90 * 60_000,
    );
    expect(range.has_range_error).toBe(false);
  });

  it("flags an end before the start", () => {
    const range = resolve_event_form_range(timed_fields("10:00", "09:00"));

    expect(range.has_range_error).toBe(true);
  });

  it("flags missing dates", () => {
    const range = resolve_event_form_range({
      ...timed_fields("09:00", "10:00"),
      end_date: "",
    });

    expect(range.has_invalid_dates).toBe(true);
  });

  it("covers the whole last day of an all day event", () => {
    const range = resolve_event_form_range({
      ...timed_fields("00:00", "00:00"),
      is_all_day: true,
    });

    expect(range.range_end.getTime() - range.range_start.getTime()).toBe(
      (23 * 60 + 59) * 60_000,
    );
  });
});
