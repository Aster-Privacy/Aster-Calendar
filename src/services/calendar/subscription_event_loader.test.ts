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
import { describe, expect, it, vi } from "vitest";

import type { DecryptedCalendarEvent } from "@/types/calendar";
import type { IcsSubscription } from "@/services/calendar/subscriptions";

import {
  cached_subscription_events,
  load_subscription_events,
  refresh_subscription_events,
  SUBSCRIPTION_FAILED_REFRESH_MS,
  SUBSCRIPTION_REFRESH_MS,
  subscription_refresh_due,
  type SubscriptionEventCache,
} from "@/services/calendar/subscription_event_loader";

function subscription(id: string): IcsSubscription {
  return { id, url: `https://feeds.example.com/${id}.ics`, name: id, color: "#123456" };
}

function event_for(id: string): DecryptedCalendarEvent {
  return { id: `subscription-${id}-1`, title: id } as DecryptedCalendarEvent;
}

describe("subscription events survive later loads", () => {
  it("keeps events of a loaded feed when a later load fails for it", async () => {
    const cache: SubscriptionEventCache = new Map();
    const first = subscription("a");
    const fetcher = vi.fn().mockResolvedValue([event_for("a")]);

    await load_subscription_events([first], cache, fetcher);

    const rate_limited = vi.fn().mockResolvedValue(null);
    const result = await load_subscription_events(
      [first, subscription("b")],
      cache,
      rate_limited,
    );

    expect(result?.events.map((event) => event.title)).toEqual(["a"]);
    expect(result?.failed_ids).toEqual(["b"]);
  });

  it("fetches only the feeds that are not loaded yet", async () => {
    const cache: SubscriptionEventCache = new Map();
    const fetcher = vi.fn(async (entry: IcsSubscription) => [event_for(entry.id)]);

    await load_subscription_events([subscription("a")], cache, fetcher);
    await load_subscription_events(
      [subscription("a"), subscription("b")],
      cache,
      fetcher,
    );

    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("refetches a feed whose url changed and drops removed feeds", async () => {
    const cache: SubscriptionEventCache = new Map();
    const fetcher = vi.fn(async (entry: IcsSubscription) => [event_for(entry.id)]);

    await load_subscription_events([subscription("a"), subscription("b")], cache, fetcher);

    const moved = { ...subscription("a"), url: "https://feeds.example.com/new.ics" };
    const result = await load_subscription_events([moved], cache, fetcher);

    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(result?.events.map((event) => event.title)).toEqual(["a"]);
    expect(cache.size).toBe(1);
  });

  it("retries a failed feed on the next load", async () => {
    const cache: SubscriptionEventCache = new Map();
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([event_for("a")]);

    const first = await load_subscription_events([subscription("a")], cache, fetcher);
    const second = await load_subscription_events([subscription("a")], cache, fetcher);

    expect(first?.failed_ids).toEqual(["a"]);
    expect(second?.failed_ids).toEqual([]);
    expect(second?.events).toHaveLength(1);
  });

  it("returns nothing when the load is canceled", async () => {
    const cache: SubscriptionEventCache = new Map();
    const result = await load_subscription_events(
      [subscription("a")],
      cache,
      async () => [event_for("a")],
      () => true,
    );

    expect(result).toBeNull();
  });
});

describe("cached subscription events", () => {
  it("returns loaded events for the current list without fetching", async () => {
    const cache: SubscriptionEventCache = new Map();
    const fetcher = vi.fn(async (entry: IcsSubscription) => [event_for(entry.id)]);

    await load_subscription_events([subscription("a"), subscription("b")], cache, fetcher);

    expect(
      cached_subscription_events([subscription("b")], cache).map((event) => event.title),
    ).toEqual(["b"]);
    expect(cached_subscription_events([], cache)).toEqual([]);
  });

  it("keeps loaded events through a moment with an empty list", async () => {
    const cache: SubscriptionEventCache = new Map();
    const fetcher = vi.fn(async (entry: IcsSubscription) => [event_for(entry.id)]);
    const list = [subscription("a")];

    await load_subscription_events(list, cache, fetcher);
    cached_subscription_events([], cache);

    expect(cached_subscription_events(list, cache)).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("refreshing subscription events", () => {
  it("replaces events of a feed that changed at the source", async () => {
    const cache: SubscriptionEventCache = new Map();
    const feed = subscription("a");

    await load_subscription_events(
      [feed],
      cache,
      vi.fn().mockResolvedValue([event_for("old")]),
    );

    const result = await refresh_subscription_events(
      [feed],
      cache,
      vi.fn().mockResolvedValue([event_for("new")]),
    );

    expect(result?.events.map((event) => event.title)).toEqual(["new"]);
    expect(result?.failed_ids).toEqual([]);
  });

  it("keeps the last events of a feed when the refresh fails", async () => {
    const cache: SubscriptionEventCache = new Map();
    const feed = subscription("a");

    await load_subscription_events(
      [feed],
      cache,
      vi.fn().mockResolvedValue([event_for("kept")]),
    );

    const result = await refresh_subscription_events(
      [feed],
      cache,
      vi.fn().mockResolvedValue(null),
    );

    expect(result?.events.map((event) => event.title)).toEqual(["kept"]);
    expect(result?.failed_ids).toEqual(["a"]);
  });

  it("stops without a result when cancelled", async () => {
    const cache: SubscriptionEventCache = new Map();
    const result = await refresh_subscription_events(
      [subscription("a")],
      cache,
      vi.fn().mockResolvedValue([event_for("a")]),
      () => true,
    );

    expect(result).toBeNull();
  });
});

describe("subscription_refresh_due", () => {
  it("waits the full interval after a clean refresh", () => {
    expect(subscription_refresh_due(0, false, SUBSCRIPTION_REFRESH_MS - 1)).toBe(false);
    expect(subscription_refresh_due(0, false, SUBSCRIPTION_REFRESH_MS)).toBe(true);
  });

  it("retries sooner after a failed fetch", () => {
    expect(subscription_refresh_due(0, true, SUBSCRIPTION_FAILED_REFRESH_MS - 1)).toBe(false);
    expect(subscription_refresh_due(0, true, SUBSCRIPTION_FAILED_REFRESH_MS)).toBe(true);
    expect(SUBSCRIPTION_FAILED_REFRESH_MS).toBeLessThan(SUBSCRIPTION_REFRESH_MS);
  });
});
