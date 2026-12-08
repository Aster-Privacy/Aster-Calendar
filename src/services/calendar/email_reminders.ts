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

import { HASH_ALG } from "@/services/crypto/constants";
import { normalize_reminder_list } from "@/services/calendar/event_reminders";
import { expand_event } from "@/services/calendar/recurrence";

export const EMAIL_REMINDER_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
export const EMAIL_REMINDER_MIN_LEAD_MS = 60 * 1000;
export const MAX_EMAIL_REMINDER_JOBS = 120;

const KEY_PREFIX = "aster-calendar-email-reminder-v1";
const DIGEST_PREFIX = "v1";
const SALT_PATTERN = /^[0-9a-f]{32}$/;
const KEY_PATTERN = /^[0-9a-f]{64}$/;
const DIGEST_PATTERN = /^[0-9a-f]{16}$/;
const MAX_ID_LENGTH = 64;

export type ReminderChannel = "notification" | "email" | "both";

export interface EmailReminderJob {
  key: string;
  id: string;
  fire_at: number;
  digest: string;
  occurrence: number;
  offset: number;
}

export interface DesiredEmailReminder {
  key: string;
  fire_at: number;
  digest: string;
  occurrence: number;
  offset: number;
}

export interface EmailReminderFields {
  email_reminders?: number[] | null;
  email_reminder_salt?: string | null;
  email_reminder_jobs?: EmailReminderJob[] | null;
}

export interface ReminderRow {
  minutes: number;
  channel: ReminderChannel;
}

export interface EmailReminderPlan {
  cancel: EmailReminderJob[];
  create: DesiredEmailReminder[];
  keep: EmailReminderJob[];
  drop: EmailReminderJob[];
}

function to_hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

async function sha256_hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    HASH_ALG,
    new TextEncoder().encode(value),
  );

  return to_hex(new Uint8Array(digest));
}

export function generate_email_reminder_salt(): string {
  return to_hex(crypto.getRandomValues(new Uint8Array(16)));
}

export function normalize_email_reminder_salt(value: unknown): string | null {
  return typeof value === "string" && SALT_PATTERN.test(value) ? value : null;
}

function is_job(value: unknown): value is EmailReminderJob {
  if (!value || typeof value !== "object") {
    return false;
  }

  const job = value as Record<string, unknown>;

  return (
    typeof job.key === "string" &&
    KEY_PATTERN.test(job.key) &&
    typeof job.id === "string" &&
    job.id.length > 0 &&
    job.id.length <= MAX_ID_LENGTH &&
    typeof job.fire_at === "number" &&
    Number.isFinite(job.fire_at) &&
    typeof job.digest === "string" &&
    DIGEST_PATTERN.test(job.digest) &&
    typeof job.occurrence === "number" &&
    Number.isFinite(job.occurrence) &&
    typeof job.offset === "number" &&
    Number.isInteger(job.offset)
  );
}

export function normalize_email_reminder_jobs(
  value: unknown,
): EmailReminderJob[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();
  const jobs: EmailReminderJob[] = [];

  for (const entry of value) {
    if (!is_job(entry) || seen.has(entry.key)) {
      continue;
    }

    seen.add(entry.key);
    jobs.push({
      key: entry.key,
      id: entry.id,
      fire_at: entry.fire_at,
      digest: entry.digest,
      occurrence: entry.occurrence,
      offset: entry.offset,
    });

    if (jobs.length >= MAX_EMAIL_REMINDER_JOBS) {
      break;
    }
  }

  return jobs;
}

export function email_reminder_blob_fields(source: EmailReminderFields): {
  email_reminders?: number[];
  email_reminder_salt?: string;
  email_reminder_jobs?: EmailReminderJob[];
} {
  const list = normalize_reminder_list(source.email_reminders);
  const salt = normalize_email_reminder_salt(source.email_reminder_salt);
  const jobs = normalize_email_reminder_jobs(source.email_reminder_jobs);

  return {
    ...(list !== null && list.length > 0 ? { email_reminders: list } : {}),
    ...(salt ? { email_reminder_salt: salt } : {}),
    ...(jobs.length > 0 ? { email_reminder_jobs: jobs } : {}),
  };
}

export function normalize_email_reminder_list(value: unknown): number[] {
  return normalize_reminder_list(Array.isArray(value) ? value : null) ?? [];
}

export function email_reminder_form_fields(
  existing: EmailReminderFields | null | undefined,
  email_reminders: readonly number[],
): {
  email_reminders: number[];
  email_reminder_salt: string | null;
  email_reminder_jobs: EmailReminderJob[];
} {
  const list = normalize_email_reminder_list(email_reminders);
  const salt =
    normalize_email_reminder_salt(existing?.email_reminder_salt) ??
    (list.length > 0 ? generate_email_reminder_salt() : null);

  return {
    email_reminders: list,
    email_reminder_salt: salt,
    email_reminder_jobs: normalize_email_reminder_jobs(
      existing?.email_reminder_jobs,
    ),
  };
}

export function reminder_rows(
  notification: readonly number[],
  email: readonly number[],
): ReminderRow[] {
  const all = normalize_reminder_list([...notification, ...email]) ?? [];

  return all.map((minutes) => {
    const notify = notification.includes(minutes);
    const mail = email.includes(minutes);

    return {
      minutes,
      channel: notify && mail ? "both" : mail ? "email" : "notification",
    };
  });
}

export function rows_to_reminder_lists(rows: readonly ReminderRow[]): {
  reminders: number[];
  email_reminders: number[];
} {
  const notification = rows
    .filter((row) => row.channel !== "email")
    .map((row) => row.minutes);
  const email = rows
    .filter((row) => row.channel !== "notification")
    .map((row) => row.minutes);

  return {
    reminders: normalize_reminder_list(notification) ?? [],
    email_reminders: normalize_reminder_list(email) ?? [],
  };
}

export interface ReminderLists {
  reminders: number[];
  email_reminders: number[];
}

export function apply_reminder_minutes(
  rows: readonly ReminderRow[],
  next_minutes: readonly number[],
  replaced: { from: number; to: number } | null,
): ReminderLists {
  const channels = new Map(rows.map((row) => [row.minutes, row.channel]));

  if (replaced) {
    const channel = channels.get(replaced.from);

    if (channel) {
      channels.set(replaced.to, channel);
    }
  }

  return rows_to_reminder_lists(
    next_minutes.map((minutes) => ({
      minutes,
      channel: channels.get(minutes) ?? "notification",
    })),
  );
}

export function apply_reminder_channel(
  rows: readonly ReminderRow[],
  minutes: number,
  channel: ReminderChannel,
): ReminderLists {
  return rows_to_reminder_lists(
    rows.map((row) => (row.minutes === minutes ? { ...row, channel } : row)),
  );
}

export function email_reminder_key(
  salt: string,
  event_id: string,
  occurrence: number,
  offset: number,
): Promise<string> {
  return sha256_hex(
    `${KEY_PREFIX}|${salt}|${event_id}|${occurrence}|${offset}`,
  );
}

export async function email_reminder_digest(
  event: Pick<
    DecryptedCalendarEvent,
    "title" | "location" | "starts_at" | "ends_at" | "is_all_day"
  >,
): Promise<string> {
  const value = [
    DIGEST_PREFIX,
    event.title,
    event.location,
    new Date(event.starts_at).getTime(),
    new Date(event.ends_at).getTime(),
    event.is_all_day ? 1 : 0,
  ].join("|");

  return (await sha256_hex(value)).slice(0, 16);
}

export function wants_email_reminders(event: DecryptedCalendarEvent): boolean {
  return (
    !event.trashed_at &&
    event.status !== "cancelled" &&
    event.event_kind !== "task" &&
    (normalize_reminder_list(event.email_reminders) ?? []).length > 0
  );
}

export async function desired_email_reminders(
  event: DecryptedCalendarEvent,
  salt: string,
  now: number,
): Promise<DesiredEmailReminder[]> {
  if (!wants_email_reminders(event)) {
    return [];
  }

  const offsets = normalize_reminder_list(event.email_reminders) ?? [];
  const max_offset_ms = Math.max(...offsets) * 60 * 1000;
  const occurrences = expand_event(
    event,
    new Date(now),
    new Date(now + EMAIL_REMINDER_WINDOW_MS + max_offset_ms),
  );
  const desired: DesiredEmailReminder[] = [];
  const master_start = new Date(event.starts_at).getTime();
  const master_end = new Date(event.ends_at).getTime();
  const duration = Number.isFinite(master_end - master_start)
    ? Math.max(0, master_end - master_start)
    : 0;

  for (const occurrence of occurrences) {
    const occurrence_ms = new Date(occurrence.starts_at).getTime();

    if (!Number.isFinite(occurrence_ms)) {
      continue;
    }

    const digest = await email_reminder_digest({
      title: event.title,
      location: event.location,
      starts_at: new Date(occurrence_ms).toISOString(),
      ends_at: new Date(occurrence_ms + duration).toISOString(),
      is_all_day: event.is_all_day,
    });

    for (const offset of offsets) {
      const fire_at = occurrence_ms - offset * 60 * 1000;

      if (
        fire_at <= now + EMAIL_REMINDER_MIN_LEAD_MS ||
        fire_at > now + EMAIL_REMINDER_WINDOW_MS
      ) {
        continue;
      }

      desired.push({
        key: await email_reminder_key(salt, event.id, occurrence_ms, offset),
        fire_at,
        digest,
        occurrence: occurrence_ms,
        offset,
      });
    }
  }

  return desired
    .sort((left, right) => left.fire_at - right.fire_at)
    .slice(0, MAX_EMAIL_REMINDER_JOBS);
}

export async function plan_email_reminders(
  event_id: string,
  salt: string | null,
  stored: readonly EmailReminderJob[],
  desired: readonly DesiredEmailReminder[],
  now: number,
): Promise<EmailReminderPlan> {
  const wanted = new Map(desired.map((item) => [item.key, item]));
  const plan: EmailReminderPlan = {
    cancel: [],
    create: [],
    keep: [],
    drop: [],
  };
  const held = new Set<string>();

  for (const job of stored) {
    const owned =
      salt !== null &&
      (await email_reminder_key(salt, event_id, job.occurrence, job.offset)) ===
        job.key;

    if (!owned) {
      plan.drop.push(job);
      continue;
    }

    const target = wanted.get(job.key);

    if (
      target &&
      target.digest === job.digest &&
      target.fire_at === job.fire_at
    ) {
      plan.keep.push(job);
      held.add(job.key);
      continue;
    }

    if (job.fire_at <= now + EMAIL_REMINDER_MIN_LEAD_MS) {
      plan.drop.push(job);
      continue;
    }

    plan.cancel.push(job);
  }

  for (const item of desired) {
    if (!held.has(item.key)) {
      plan.create.push(item);
    }
  }

  return plan;
}

export function plan_changes_blob(plan: EmailReminderPlan): boolean {
  return (
    plan.cancel.length > 0 || plan.create.length > 0 || plan.drop.length > 0
  );
}
