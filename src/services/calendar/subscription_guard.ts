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
import type { IcsSubscription } from "@/services/calendar/subscriptions";

export function resolve_subscription_write(
  fresh: IcsSubscription[],
  next: IcsSubscription[],
  removed_ids: readonly string[] = [],
): IcsSubscription[] {
  const kept_ids = new Set(next.map((entry) => entry.id));
  const removed = new Set(removed_ids);
  const carried = fresh.filter(
    (entry) => !kept_ids.has(entry.id) && !removed.has(entry.id),
  );

  return carried.length === 0 ? next : [...next, ...carried];
}

export function keep_local_subscriptions<
  T extends { calendar_ics_subscriptions?: IcsSubscription[] },
>(incoming: T, local: T): T {
  const local_list = local.calendar_ics_subscriptions ?? [];
  const incoming_list = incoming.calendar_ics_subscriptions ?? [];

  if (local_list.length === 0 || incoming_list.length > 0) {
    return incoming;
  }

  return { ...incoming, calendar_ics_subscriptions: local_list };
}
