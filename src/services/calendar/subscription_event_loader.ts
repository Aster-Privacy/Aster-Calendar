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
import type { DecryptedCalendarEvent } from "@/types/calendar";
import type { IcsSubscription } from "@/services/calendar/subscriptions";

export const SUBSCRIPTION_REFRESH_MS = 15 * 60 * 1000;
export const SUBSCRIPTION_FAILED_REFRESH_MS = 2 * 60 * 1000;

export function subscription_refresh_due(
  last_attempt_at: number,
  had_failures: boolean,
  now: number,
): boolean {
  const interval = had_failures
    ? SUBSCRIPTION_FAILED_REFRESH_MS
    : SUBSCRIPTION_REFRESH_MS;

  return now - last_attempt_at >= interval;
}

export type SubscriptionEventCache = Map<string, DecryptedCalendarEvent[]>;

export type SubscriptionEventFetcher = (
  subscription: IcsSubscription,
) => Promise<DecryptedCalendarEvent[] | null>;

export interface SubscriptionLoadResult {
  events: DecryptedCalendarEvent[];
  failed_ids: string[];
}

export function subscription_cache_key(
  subscription: Pick<IcsSubscription, "id" | "url">,
): string {
  return `${subscription.id}
${subscription.url}`;
}

export async function load_subscription_events(
  subscriptions: IcsSubscription[],
  cache: SubscriptionEventCache,
  fetcher: SubscriptionEventFetcher,
  is_cancelled: () => boolean = () => false,
): Promise<SubscriptionLoadResult | null> {
  const wanted = new Set(subscriptions.map(subscription_cache_key));

  for (const key of [...cache.keys()]) {
    if (!wanted.has(key)) {
      cache.delete(key);
    }
  }

  const failed_ids: string[] = [];

  for (const subscription of subscriptions) {
    const key = subscription_cache_key(subscription);

    if (cache.has(key)) {
      continue;
    }

    let fetched: DecryptedCalendarEvent[] | null = null;

    try {
      fetched = await fetcher(subscription);
    } catch {
      fetched = null;
    }

    if (is_cancelled()) {
      return null;
    }

    if (fetched === null) {
      failed_ids.push(subscription.id);
    } else {
      cache.set(key, fetched);
    }
  }

  const events = subscriptions.flatMap(
    (subscription) => cache.get(subscription_cache_key(subscription)) ?? [],
  );

  return { events, failed_ids };
}

export function cached_subscription_events(
  subscriptions: IcsSubscription[],
  cache: SubscriptionEventCache,
): DecryptedCalendarEvent[] {
  return subscriptions.flatMap(
    (subscription) => cache.get(subscription_cache_key(subscription)) ?? [],
  );
}

export async function refresh_subscription_events(
  subscriptions: IcsSubscription[],
  cache: SubscriptionEventCache,
  fetcher: SubscriptionEventFetcher,
  is_cancelled: () => boolean = () => false,
): Promise<SubscriptionLoadResult | null> {
  const failed_ids: string[] = [];

  for (const subscription of subscriptions) {
    let fetched: DecryptedCalendarEvent[] | null = null;

    try {
      fetched = await fetcher(subscription);
    } catch {
      fetched = null;
    }

    if (is_cancelled()) {
      return null;
    }

    if (fetched === null) {
      failed_ids.push(subscription.id);
    } else {
      cache.set(subscription_cache_key(subscription), fetched);
    }
  }

  return {
    events: cached_subscription_events(subscriptions, cache),
    failed_ids,
  };
}
