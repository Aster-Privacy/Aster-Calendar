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
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  invoke: vi.fn(),
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    post: (...args: unknown[]) => mocks.post(...args),
  },
}));

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mocks.invoke(...args),
}));

const feed_module = await import("@/services/calendar/subscription_feed");
const { check_subscription_feed } =
  await import("@/services/calendar/subscriptions");
const { parse_ics_events } = await import("@/services/calendar/ics_file");
const { en } = await import("@/lib/i18n/translations/en");

const HOLIDAY_URL = "https://calendars.icloud.com/holidays/us_en-us.ics/";
const HOLIDAY_FEED = readFileSync(
  resolve(process.cwd(), "src/services/calendar/fixtures/us_holidays.ics"),
  "utf-8",
);

function relay_error(status: number, server_code?: string) {
  return { error: "failed", code: "ERROR", status, server_code };
}

beforeEach(() => {
  mocks.post.mockReset();
  mocks.invoke.mockReset();
});

afterEach(() => {
  delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
});

describe("the provider holiday feed", () => {
  it("parses every holiday from the saved feed", () => {
    const events = parse_ics_events(HOLIDAY_FEED);

    expect(events).toHaveLength(122);
    expect(events.map((event) => event.title)).toContain("New Year\u2019s Day");
  });

  it("subscribes through the relay and counts its events", async () => {
    mocks.post.mockResolvedValue({ data: { ics: HOLIDAY_FEED } });

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: true,
      count: 122,
    });
  });

  it("subscribes through the desktop fetcher and counts its events", async () => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    mocks.invoke.mockResolvedValue(HOLIDAY_FEED);

    const webcal_url = `webcal${HOLIDAY_URL.slice(5)}`;

    expect(await check_subscription_feed(webcal_url)).toEqual({
      ok: true,
      count: 122,
    });
    expect(mocks.invoke).toHaveBeenCalledWith("fetch_calendar_feed", {
      url: HOLIDAY_URL,
    });
  });
});

describe("a failed subscription says why", () => {
  it.each([
    [400, "invalid_url"],
    [429, "rate_limited"],
    [503, "rate_limited"],
    [502, "unreachable"],
  ])("maps a relay %i to %s", async (status, reason) => {
    mocks.post.mockResolvedValue(relay_error(status));

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: false,
      reason,
    });
    expect(mocks.post.mock.calls[0][2].silent_statuses).toContain(status);
  });

  it.each([
    [502, "FEED_NOT_CALENDAR", "not_calendar"],
    [502, "FEED_TOO_LARGE", "too_large"],
    [502, "FEED_UNREACHABLE", "unreachable"],
    [400, "FEED_INVALID_URL", "invalid_url"],
    [502, "SOMETHING_NEW", "unreachable"],
  ])("maps a relay %i with %s to %s", async (status, server_code, reason) => {
    mocks.post.mockResolvedValue(relay_error(status, server_code));

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: false,
      reason,
    });
  });

  it("reports a relay body that is not a calendar", async () => {
    mocks.post.mockResolvedValue({ data: { ics: "<html>sign in</html>" } });

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: false,
      reason: "not_calendar",
    });
  });

  it("reports a URL the app cannot use without contacting the server", async () => {
    expect(await check_subscription_feed("ftp://example.com/a.ics")).toEqual({
      ok: false,
      reason: "invalid_url",
    });
    expect(mocks.post).not.toHaveBeenCalled();
  });

  it("reports a network failure as unreachable", async () => {
    mocks.post.mockRejectedValue(new Error("offline"));

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: false,
      reason: "unreachable",
    });
  });

  it.each([
    ["feed host is not allowed", "invalid_url"],
    ["feed url must use https", "invalid_url"],
    ["response is not a calendar feed", "not_calendar"],
    ["feed is too large", "too_large"],
    ["feed could not be loaded", "unreachable"],
  ])("maps the desktop error %s to %s", async (message, reason) => {
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    mocks.invoke.mockRejectedValue(message);

    expect(await check_subscription_feed(HOLIDAY_URL)).toEqual({
      ok: false,
      reason,
    });
  });

  it("gives every reason its own translated message that names the calendar", () => {
    const reasons = [
      "invalid_url",
      "not_calendar",
      "too_large",
      "rate_limited",
      "unreachable",
    ] as const;
    const messages = reasons.map((reason) => {
      const key = feed_module.feed_failure_message_key(reason);

      return (en.calendar as unknown as Record<string, string>)[
        key.replace("calendar.", "")
      ];
    });

    for (const message of messages) {
      expect(message).toContain("{{ name }}");
    }
    expect(new Set(messages).size).toBe(reasons.length);
  });

  it.each([
    "ar",
    "de",
    "es",
    "fr",
    "hi",
    "it",
    "ja",
    "ko",
    "nl",
    "pl",
    "pt",
    "pt-BR",
    "ru",
    "tr",
    "zh-CN",
  ])("translates the failure reasons into %s", async (locale) => {
    const table_module = (await import(
      `@/lib/i18n/translations/${locale}.ts`
    )) as Record<string, { calendar: Record<string, string> }>;
    const table = Object.values(table_module)[0].calendar;
    const english = en.calendar as unknown as Record<string, string>;

    for (const reason of [
      "invalid_url",
      "not_calendar",
      "too_large",
      "rate_limited",
      "unreachable",
    ] as const) {
      const key = feed_module
        .feed_failure_message_key(reason)
        .replace("calendar.", "");

      expect(table[key]).toContain("{{ name }}");
      expect(table[key]).not.toBe(english[key]);
    }
  });

  it("words the Polish rate-limit message for refresh as well as add", async () => {
    const { pl } = (await import("@/lib/i18n/translations/pl.ts")) as {
      pl: { calendar: Record<string, string> };
    };
    const key = feed_module
      .feed_failure_message_key("rate_limited")
      .replace("calendar.", "");

    expect(pl.calendar[key]).not.toMatch(/doda/i);
  });

  it("keeps the failure toast up long enough to read", () => {
    expect(feed_module.FEED_FAILURE_TOAST_MS).toBeGreaterThanOrEqual(8000);
  });
});
