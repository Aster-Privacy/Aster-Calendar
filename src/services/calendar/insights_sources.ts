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

import { expand_events } from "@/services/calendar/recurrence";
import {
  SUBSCRIPTION_EXPANSION_BUDGET,
  subscription_calendar_id,
  subscription_color,
  with_subscription_colors,
  type IcsSubscription,
} from "@/services/calendar/subscriptions";

export function subscription_events_in_range(
  events: DecryptedCalendarEvent[],
  subscriptions: IcsSubscription[],
  range_start: Date,
  range_end: Date,
): DecryptedCalendarEvent[] {
  if (events.length === 0 || subscriptions.length === 0) {
    return [];
  }

  const known = new Set(
    subscriptions.map((subscription) =>
      subscription_calendar_id(subscription.id),
    ),
  );
  const from = range_start.getTime();
  const to = range_end.getTime();

  return expand_events(
    with_subscription_colors(
      events.filter((event) => known.has(event.calendar_id)),
      subscriptions,
    ),
    range_start,
    range_end,
    { candidate_budget: SUBSCRIPTION_EXPANSION_BUDGET },
  ).filter((event) => {
    const start = new Date(event.starts_at).getTime();
    const end = new Date(event.ends_at).getTime();

    return !Number.isNaN(start) && end > from && start < to;
  });
}

export function insights_events(
  owned: DecryptedCalendarEvent[],
  subscribed: DecryptedCalendarEvent[],
  include_subscriptions: boolean,
): DecryptedCalendarEvent[] {
  if (!include_subscriptions || subscribed.length === 0) {
    return owned;
  }

  return [...owned, ...subscribed];
}

export function insights_calendars(
  calendar_by_id: Map<string, DecryptedCalendar>,
  subscriptions: IcsSubscription[],
  include_subscriptions: boolean,
): Map<string, DecryptedCalendar> {
  if (!include_subscriptions || subscriptions.length === 0) {
    return calendar_by_id;
  }

  const merged = new Map(calendar_by_id);

  for (const subscription of subscriptions) {
    merged.set(subscription_calendar_id(subscription.id), {
      color: subscription_color(subscription),
      icon: "calendar",
      id: subscription_calendar_id(subscription.id),
      is_default: false,
      is_visible: subscription.hidden !== true,
      name: subscription.name,
    });
  }

  return merged;
}
