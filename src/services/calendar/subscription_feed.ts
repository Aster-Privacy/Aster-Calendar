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
import { api_client } from "@/services/api/client";
import { is_tauri_env } from "@/services/api/client/helpers";

export const FEED_MAX_BYTES = 2 * 1024 * 1024;
export const NATIVE_FEED_COMMAND = "fetch_calendar_feed";
export const FEED_RELAY_PATH = "/calendar/v1/subscriptions/fetch";
export const FEED_RELAY_SILENT_STATUSES = [400, 413, 422, 429, 502, 503];

const WEBCAL_SCHEME_PATTERN = /^webcals?:\/\//i;
const VCALENDAR_PATTERN = /^\uFEFF?\s*BEGIN:VCALENDAR/i;

export function is_ics_document(text: string): boolean {
  return VCALENDAR_PATTERN.test(text);
}

export function feed_request_url(value: string): string | null {
  const trimmed = value.trim();
  const normalized = WEBCAL_SCHEME_PATTERN.test(trimmed)
    ? trimmed.replace(WEBCAL_SCHEME_PATTERN, "https://")
    : trimmed;

  try {
    const parsed = new URL(normalized);

    if (parsed.protocol !== "https:" || parsed.hostname.length === 0) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export type FeedFailureReason =
  | "invalid_url"
  | "not_calendar"
  | "too_large"
  | "rate_limited"
  | "unreachable";

export type FeedLoadResult =
  | { ok: true; ics: string }
  | { ok: false; reason: FeedFailureReason };

const FEED_FAILURE_MESSAGE_KEYS = {
  invalid_url: "calendar.ie_sub_failed_invalid_url",
  not_calendar: "calendar.ie_sub_failed_not_calendar",
  too_large: "calendar.ie_sub_failed_too_large",
  rate_limited: "calendar.ie_sub_failed_rate_limited",
  unreachable: "calendar.ie_sub_refresh_failed",
} as const;

export const FEED_FAILURE_TOAST_MS = 8000;

export function feed_failure_message_key(
  reason: FeedFailureReason,
): (typeof FEED_FAILURE_MESSAGE_KEYS)[FeedFailureReason] {
  return FEED_FAILURE_MESSAGE_KEYS[reason];
}

function feed_failed(reason: FeedFailureReason): FeedLoadResult {
  return { ok: false, reason };
}

function accept_feed(text: unknown): FeedLoadResult {
  if (typeof text !== "string") {
    return feed_failed("unreachable");
  }

  if (text.length > FEED_MAX_BYTES) {
    return feed_failed("too_large");
  }

  return is_ics_document(text)
    ? { ok: true, ics: text }
    : feed_failed("not_calendar");
}

export function native_feed_failure(error: unknown): FeedFailureReason {
  const message = typeof error === "string" ? error : "";

  if (
    message.startsWith("feed url") ||
    message === "invalid feed url" ||
    message === "feed host is not allowed"
  ) {
    return "invalid_url";
  }

  if (message === "response is not a calendar feed") {
    return "not_calendar";
  }

  if (message === "feed is too large") {
    return "too_large";
  }

  return "unreachable";
}

const FEED_SERVER_CODE_REASONS = new Map<string, FeedFailureReason>([
  ["FEED_INVALID_URL", "invalid_url"],
  ["FEED_NOT_CALENDAR", "not_calendar"],
  ["FEED_TOO_LARGE", "too_large"],
  ["FEED_UNREACHABLE", "unreachable"],
]);

export function relay_feed_failure(
  status: number | undefined,
  server_code?: string,
): FeedFailureReason {
  const coded = server_code ? FEED_SERVER_CODE_REASONS.get(server_code) : undefined;

  if (coded) {
    return coded;
  }

  if (status === 400 || status === 422) {
    return "invalid_url";
  }

  if (status === 413) {
    return "too_large";
  }

  if (status === 429 || status === 503) {
    return "rate_limited";
  }

  return "unreachable";
}

async function fetch_feed_natively(url: string): Promise<FeedLoadResult> {
  try {
    const core = await import("@tauri-apps/api/core");

    return accept_feed(await core.invoke<string>(NATIVE_FEED_COMMAND, { url }));
  } catch (error) {
    return feed_failed(native_feed_failure(error));
  }
}

async function fetch_feed_through_relay(url: string): Promise<FeedLoadResult> {
  try {
    const response = await api_client.post<{ ics: string }>(
      FEED_RELAY_PATH,
      { url },
      { silent_statuses: FEED_RELAY_SILENT_STATUSES },
    );

    if (response.data === undefined) {
      return feed_failed(
        relay_feed_failure(response.status, response.server_code),
      );
    }

    return accept_feed(response.data.ics);
  } catch {
    return feed_failed("unreachable");
  }
}

export async function load_subscription_feed(
  value: string,
): Promise<FeedLoadResult> {
  const url = feed_request_url(value);

  if (!url) {
    return feed_failed("invalid_url");
  }

  if (is_tauri_env()) {
    return fetch_feed_natively(url);
  }

  return fetch_feed_through_relay(url);
}

export async function fetch_subscription_feed(
  value: string,
): Promise<string | null> {
  const result = await load_subscription_feed(value);

  return result.ok ? result.ics : null;
}
