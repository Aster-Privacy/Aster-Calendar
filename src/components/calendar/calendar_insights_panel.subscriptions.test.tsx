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
import type {
  DecryptedCalendar,
  DecryptedCalendarEvent,
} from "@/types/calendar";

import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/provider", () => ({
  use_should_reduce_motion: () => true,
}));

const TODAY = new Date(2026, 8, 16);

vi.mock("@/components/calendar/use_calendar_now_tick", () => ({
  use_calendar_today: () => TODAY,
}));

import { CalendarInsightsPanel } from "@/components/calendar/calendar_insights_panel";
import {
  insights_calendars,
  insights_events,
  subscription_events_in_range,
} from "@/services/calendar/insights_sources";
import { subscription_calendar_id } from "@/services/calendar/subscriptions";

const WORK = {
  color: "#0b8043",
  id: "work",
  name: "Work feed",
  url: "https://example.com/work.ics",
};
const OWNED: DecryptedCalendar = {
  color: "#1a73e8",
  icon: "calendar",
  id: "cal-1",
  is_default: true,
  is_visible: true,
  name: "Personal",
};

function make_event(
  overrides: Partial<DecryptedCalendarEvent>,
): DecryptedCalendarEvent {
  return {
    attendees: [],
    availability: "busy",
    calendar_id: OWNED.id,
    color: null,
    conference_url: "",
    created_at: "2026-09-01T00:00:00Z",
    description: "",
    ends_at: new Date(2026, 8, 15, 10).toISOString(),
    event_kind: "default",
    guests_can_invite: true,
    guests_can_modify: false,
    guests_can_see_guests: true,
    id: "evt-1",
    is_all_day: false,
    is_completed: false,
    location: "",
    occurrence_start: null,
    recurrence: null,
    recurrence_exceptions: [],
    recurrence_master_id: null,
    reminder_minutes: null,
    starts_at: new Date(2026, 8, 15, 9).toISOString(),
    status: "confirmed",
    tags: [],
    title: "Standup",
    updated_at: "2026-09-01T00:00:00Z",
    visibility: "default",
    working_location: null,
    ...overrides,
  };
}

const OWNED_EVENTS = [make_event({})];
const SUBSCRIPTION_EVENTS = [
  make_event({
    calendar_id: subscription_calendar_id(WORK.id),
    ends_at: new Date(2026, 8, 16, 14).toISOString(),
    id: "subscription-work-1",
    starts_at: new Date(2026, 8, 16, 11).toISOString(),
    title: "Quarterly review",
  }),
];

const mounted: Array<{ root: Root; container: HTMLDivElement }> = [];

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

async function render_panel(
  include: boolean,
  on_change: (include: boolean) => void,
): Promise<HTMLDivElement> {
  const container = document.createElement("div");

  document.body.appendChild(container);
  const root = createRoot(container);
  const load_events = async (start: Date, end: Date) =>
    insights_events(
      OWNED_EVENTS,
      include
        ? subscription_events_in_range(SUBSCRIPTION_EVENTS, [WORK], start, end)
        : [],
      include,
    );

  await act(async () => {
    root.render(
      <CalendarInsightsPanel
        calendar_by_id={insights_calendars(
          new Map([[OWNED.id, OWNED]]),
          [WORK],
          include,
        )}
        include_subscriptions={include}
        language="en"
        load_events={load_events}
        self_email="me@astermail.org"
        subscription_count={1}
        t={(key) => key}
        week_start_day={0}
        on_dismiss={() => {}}
        on_include_subscriptions_change={on_change}
      />,
    );
  });
  await act(async () => {
    await Promise.resolve();
  });
  mounted.push({ container, root });

  return container;
}

function calendar_names(container: HTMLElement): string[] {
  return [
    ...container.querySelectorAll(
      '[data-testid="calendar-insights-calendars"] li',
    ),
  ].map((row) => row.querySelector("span.truncate")?.textContent ?? "");
}

describe("CalendarInsightsPanel subscribed calendars", () => {
  it("lists subscribed calendars and counts their time by default", async () => {
    const container = await render_panel(true, () => {});

    expect(calendar_names(container)).toEqual(["Work feed", "Personal"]);
    expect(
      container.querySelector('[data-testid="calendar-insights-total"]')
        ?.textContent,
    ).toBe("calendar.insights_hours");
    expect(
      container.querySelector('[data-testid="calendar-insights-longest"]')
        ?.textContent,
    ).toContain("Quarterly review");
  });

  it("shows the toggle and reports the new value", async () => {
    const on_change = vi.fn();
    const container = await render_panel(true, on_change);
    const toggle = container.querySelector<HTMLInputElement>(
      '[data-testid="calendar-insights-include-subscriptions"]',
    );

    expect(toggle?.checked).toBe(true);
    expect(toggle?.getAttribute("aria-label")).toBe(
      "calendar.insights_include_subscribed",
    );
    act(() => toggle?.click());
    expect(on_change).toHaveBeenCalledWith(false);
  });

  it("leaves subscribed calendars out when the toggle is off", async () => {
    const container = await render_panel(false, () => {});

    expect(calendar_names(container)).toEqual(["Personal"]);
    expect(
      container.querySelector<HTMLInputElement>(
        '[data-testid="calendar-insights-include-subscriptions"]',
      )?.checked,
    ).toBe(false);
  });
});
