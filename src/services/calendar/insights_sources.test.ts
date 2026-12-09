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

import { describe, expect, it } from "vitest";

import {
  insights_calendars,
  insights_events,
  subscription_events_in_range,
} from "@/services/calendar/insights_sources";
import { subscription_calendar_id } from "@/services/calendar/subscriptions";
import { build_time_insights } from "@/services/calendar/time_insights";

const RANGE_START = new Date("2026-07-26T00:00:00Z");
const RANGE_END = new Date("2026-08-02T00:00:00Z");
const SELF = "me@astermail.org";
const WORK = {
  color: "#0b8043",
  id: "work",
  name: "Work feed",
  url: "https://example.com/work.ics",
};
const WORK_CALENDAR_ID = subscription_calendar_id(WORK.id);

function make_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Standup",
    description: "",
    location: "",
    starts_at: "2026-07-27T09:00:00Z",
    ends_at: "2026-07-27T10:00:00Z",
    is_all_day: false,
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
    guests_can_invite: true,
    guests_can_see_guests: true,
    recurrence: null,
    recurrence_exceptions: [],
    recurrence_master_id: null,
    occurrence_start: null,
    created_at: "2026-07-01T00:00:00Z",
    updated_at: "2026-07-01T00:00:00Z",
    ...overrides,
  };
}

function make_subscription_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return make_event({
    calendar_id: WORK_CALENDAR_ID,
    ends_at: "2026-07-28T16:00:00Z",
    id: "subscription-work-1",
    starts_at: "2026-07-28T13:00:00Z",
    title: "Quarterly review",
    ...overrides,
  });
}

const OWNED_CALENDAR: DecryptedCalendar = {
  color: "#1a73e8",
  icon: "calendar",
  id: "cal-1",
  is_default: true,
  is_visible: true,
  name: "Personal",
};

describe("insights with subscribed calendars", () => {
  it("counts subscribed events in totals, per calendar, busiest day, and longest event", () => {
    const subscribed = subscription_events_in_range(
      [make_subscription_event()],
      [WORK],
      RANGE_START,
      RANGE_END,
    );
    const insights = build_time_insights(
      insights_events([make_event()], subscribed, true),
      RANGE_START,
      RANGE_END,
      SELF,
    );

    expect(insights.scheduled_minutes).toBe(240);
    expect(insights.per_calendar).toEqual([
      { calendar_id: WORK_CALENDAR_ID, minutes: 180 },
      { calendar_id: "cal-1", minutes: 60 },
    ]);
    expect(insights.busiest_day).toBe(
      new Date("2026-07-28T13:00:00Z").toDateString(),
    );
    expect(insights.longest_event?.title).toBe("Quarterly review");
  });

  it("leaves subscribed events out when the toggle is off", () => {
    const subscribed = subscription_events_in_range(
      [make_subscription_event()],
      [WORK],
      RANGE_START,
      RANGE_END,
    );
    const insights = build_time_insights(
      insights_events([make_event()], subscribed, false),
      RANGE_START,
      RANGE_END,
      SELF,
    );

    expect(insights.scheduled_minutes).toBe(60);
    expect(insights.per_calendar).toEqual([
      { calendar_id: "cal-1", minutes: 60 },
    ]);
  });

  it("expands recurring subscribed events and drops ones outside the range", () => {
    const subscribed = subscription_events_in_range(
      [
        make_subscription_event({
          ends_at: "2026-07-20T10:00:00Z",
          id: "subscription-work-daily",
          recurrence: {
            by_weekday: [],
            count: null,
            frequency: "daily",
            interval: 1,
            until: null,
          },
          starts_at: "2026-07-20T09:30:00Z",
        }),
        make_subscription_event({
          ends_at: "2026-08-10T10:00:00Z",
          id: "subscription-work-later",
          starts_at: "2026-08-10T09:00:00Z",
        }),
      ],
      [WORK],
      RANGE_START,
      RANGE_END,
    );

    expect(subscribed).toHaveLength(7);
    expect(subscribed.every((event) => event.color === WORK.color)).toBe(true);
  });

  it("skips events whose subscription was removed", () => {
    expect(
      subscription_events_in_range(
        [make_subscription_event()],
        [],
        RANGE_START,
        RANGE_END,
      ),
    ).toEqual([]);
  });

  it("names and colors subscribed calendars for the by calendar list", () => {
    const owned = new Map([[OWNED_CALENDAR.id, OWNED_CALENDAR]]);
    const merged = insights_calendars(owned, [{ ...WORK, hidden: true }], true);

    expect(merged.get("cal-1")).toBe(OWNED_CALENDAR);
    expect(merged.get(WORK_CALENDAR_ID)).toMatchObject({
      color: WORK.color,
      id: WORK_CALENDAR_ID,
      name: "Work feed",
    });
    expect(insights_calendars(owned, [WORK], false)).toBe(owned);
  });
});
