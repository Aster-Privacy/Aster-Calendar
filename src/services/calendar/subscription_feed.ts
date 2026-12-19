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
import { is_any_lockdown_active } from "@/services/lockdown_store";

export const FEED_MAX_BYTES = 2 * 1024 * 1024;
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

    if (
      parsed.protocol !== "https:" ||
      !parsed.hostname ||
      parsed.port ||
      parsed.username ||
      parsed.password
    ) {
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

  if (is_any_lockdown_active()) {
    return feed_failed("unreachable");
  }

  return fetch_feed_through_relay(url);
}

export async function fetch_subscription_feed(
  value: string,
): Promise<string | null> {
  const result = await load_subscription_feed(value);

  return result.ok ? result.ics : null;
}
