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
import type { CalendarEventMenuActions } from "@/components/calendar/calendar_event_context_menu";
import type {
  DecryptedCalendar,
  DecryptedCalendarEvent,
} from "@/types/calendar";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

import { CalendarMonthView } from "./calendar_month_view";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 12, 0));
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  vi.useRealTimers();
});

function noop(): void {}

const MENU_ACTIONS = new Proxy(
  {},
  { get: () => noop },
) as unknown as CalendarEventMenuActions;

const CALENDAR = {
  id: "cal",
  name: "Personal",
  color: "blue",
} as unknown as DecryptedCalendar;

function make_event(
  id: string,
  starts_at: Date,
  ends_at: Date,
  is_all_day: boolean,
): DecryptedCalendarEvent {
  return {
    id,
    calendar_id: "cal",
    title: `Title ${id}`,
    description: "",
    location: "",
    starts_at: starts_at.toISOString(),
    ends_at: ends_at.toISOString(),
    is_all_day,
    status: "confirmed",
    attendees: [],
    tags: [],
    reminder_minutes: null,
    color: null,
    availability: "busy",
    visibility: "default",
    event_kind: "default",
    is_completed: false,
    working_location: null,
    conference_url: "",
    guests_can_modify: false,
    guests_can_invite: false,
    guests_can_see_guests: true,
    recurrence: null,
    recurrence_exceptions: [],
    recurrence_master_id: null,
    occurrence_start: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  } as DecryptedCalendarEvent;
}

function end_of(day: Date): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    23,
    59,
    59,
    999,
  );
}

const EVENTS = [
  make_event(
    "holiday",
    new Date(2026, 11, 21),
    end_of(new Date(2027, 0, 1)),
    true,
  ),
  make_event(
    "eve",
    new Date(2026, 11, 24),
    end_of(new Date(2026, 11, 24)),
    true,
  ),
  make_event(
    "xmas",
    new Date(2026, 11, 25),
    end_of(new Date(2026, 11, 25)),
    true,
  ),
  make_event(
    "dinner",
    new Date(2026, 11, 30, 18),
    new Date(2026, 11, 30, 20),
    false,
  ),
  make_event(
    "nye",
    new Date(2026, 11, 31),
    end_of(new Date(2026, 11, 31)),
    true,
  ),
];

function render_month(week_start_day: number): HTMLDivElement {
  const anchor = new Date(2026, 11, 10);

  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root?.render(
      <CalendarMonthView
        show_weekends
        alternate_calendar=""
        anchor_date={anchor}
        calendar_by_id={new Map([["cal", CALENDAR]])}
        calendars={[CALENDAR]}
        default_duration_minutes={60}
        dim_past_events
        draft_day={null}
        event_menu_actions={MENU_ACTIONS}
        events={EVENTS}
        is_phone={false}
        language="en"
        max_events_per_cell={4}
        on_day_click={noop}
        on_day_double_click={noop}
        on_day_number_click={noop}
        on_event_click={noop}
        on_event_move_day={noop}
        on_range_select={noop}
        on_week_number_click={noop}
        on_wheel_navigate={noop}
        selected_date={anchor}
        selected_event_id={null}
        show_week_numbers={false}
        t={((key: string) => key) as never}
        time_format="12h"
        week_start_day={week_start_day}
      />,
    ),
  );

  return container;
}

function segments_of(host: HTMLElement): HTMLElement[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>('[data-event-id="holiday"]'),
  );
}

describe("month view multi-day bar joins", () => {
  for (const week_start_day of [0, 1]) {
    it(`draws one start and one end per week row with week start ${week_start_day}`, () => {
      const segments = segments_of(render_month(week_start_day));
      const kinds = segments.map((node) => node.dataset.segment);

      expect(segments).toHaveLength(12);
      expect(kinds.filter((kind) => kind === "start")).toHaveLength(2);
      expect(kinds.filter((kind) => kind === "end")).toHaveLength(2);
      expect(kinds.filter((kind) => kind === "middle")).toHaveLength(8);
      expect(kinds).not.toContain(undefined);
    });

    it(`overlaps each joined segment into the next day with week start ${week_start_day}`, () => {
      for (const node of segments_of(render_month(week_start_day))) {
        const inline = node.getAttribute("style") ?? "";

        if (node.dataset.segment === "end") {
          expect(inline).not.toContain("margin-inline-end");
          continue;
        }

        expect(inline).toContain("var(--month_join_end) + 1px");
      }
    });
  }
});
