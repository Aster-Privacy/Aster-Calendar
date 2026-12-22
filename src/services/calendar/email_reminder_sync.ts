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
import type { TranslationKey } from "@/lib/i18n/types";
import type {
  CreatedEmailReminder,
  EmailReminderMessage,
} from "@/services/api/calendar_email_reminders";

import { build_event_link } from "@/components/calendar/event_link";
import { calendar_web_origin } from "@/lib/site_hosts";
import { format_invite_range } from "@/services/calendar/invite_mail";
import { is_temp_event_id } from "@/services/calendar/temp_id";
import {
  type DesiredEmailReminder,
  type EmailReminderJob,
  desired_email_reminders,
  generate_email_reminder_salt,
  normalize_email_reminder_jobs,
  normalize_email_reminder_salt,
  plan_changes_blob,
  plan_email_reminders,
  wants_email_reminders,
} from "@/services/calendar/email_reminders";

export const MAX_REMINDER_CREATES_PER_SYNC = 40;
export const MAX_VANISHED_CANCELS_PER_SYNC = 10;

export type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

export interface EmailReminderSaveFields {
  email_reminder_salt: string | null;
  email_reminder_jobs: EmailReminderJob[];
}

export interface EmailReminderDeps {
  schedule: (
    message: EmailReminderMessage,
  ) => Promise<CreatedEmailReminder | null>;
  cancel: (id: string) => Promise<boolean>;
  save: (
    event: DecryptedCalendarEvent,
    fields: EmailReminderSaveFields,
  ) => Promise<boolean>;
  compose: (
    occurrence: DecryptedCalendarEvent,
    offset: number,
  ) => { subject: string; body: string };
  now: () => number;
}

function escape_html(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function occurrence_of(
  event: DecryptedCalendarEvent,
  occurrence: number,
): DecryptedCalendarEvent {
  const start = new Date(event.starts_at).getTime();
  const end = new Date(event.ends_at).getTime();
  const duration = Number.isFinite(end - start) ? Math.max(0, end - start) : 0;

  return {
    ...event,
    starts_at: new Date(occurrence).toISOString(),
    ends_at: new Date(occurrence + duration).toISOString(),
  };
}

export function compose_email_reminder(
  occurrence: DecryptedCalendarEvent,
  t: Translate,
  language: string,
  link_origin: string = calendar_web_origin(),
): { subject: string; body: string } {
  const title = occurrence.title.trim() || t("calendar.untitled_event");
  const link = build_event_link(
    { origin: link_origin, pathname: "/" },
    { id: occurrence.id, starts_at: occurrence.starts_at },
  );
  const lines = [
    t("calendar.invite_body_when", {
      when: format_invite_range(occurrence, language),
    }),
  ];

  if (occurrence.location.trim().length > 0) {
    lines.push(
      t("calendar.invite_body_where", { where: occurrence.location.trim() }),
    );
  }

  const body = [
    `<p><strong>${escape_html(title)}</strong></p>`,
    ...lines.map((line) => `<p>${escape_html(line)}</p>`),
    `<p><a href="${escape_html(link)}">${escape_html(t("calendar.email_reminder_open_event"))}</a></p>`,
  ].join("");

  return {
    subject: t("calendar.email_reminder_subject", { title }),
    body,
  };
}

export async function reconcile_event_email_reminders(
  event: DecryptedCalendarEvent,
  deps: EmailReminderDeps,
  budget: { remaining: number } = { remaining: MAX_REMINDER_CREATES_PER_SYNC },
): Promise<EmailReminderJob[]> {
  const now = deps.now();
  const stored = normalize_email_reminder_jobs(event.email_reminder_jobs);
  const existing_salt = normalize_email_reminder_salt(
    event.email_reminder_salt,
  );
  const salt =
    existing_salt ??
    (wants_email_reminders(event) ? generate_email_reminder_salt() : null);
  const desired = salt ? await desired_email_reminders(event, salt, now) : [];
  const plan = await plan_email_reminders(event.id, salt, stored, desired, now);

  if (!plan_changes_blob(plan) && salt === existing_salt) {
    return plan.keep;
  }

  const jobs: EmailReminderJob[] = [...plan.keep];
  const blocked = new Set<string>();

  for (const job of plan.cancel) {
    if (await deps.cancel(job.id)) {
      continue;
    }

    jobs.push(job);
    blocked.add(job.key);
  }

  for (const item of plan.create) {
    if (blocked.has(item.key) || budget.remaining <= 0) {
      continue;
    }

    budget.remaining -= 1;

    const created = await create_job(event, item, deps);

    if (created) {
      jobs.push(created);
    }
  }

  jobs.sort((left, right) => left.fire_at - right.fire_at);

  if (salt === existing_salt && same_jobs(jobs, stored)) {
    return jobs;
  }

  await deps.save(event, {
    email_reminder_salt: salt,
    email_reminder_jobs: jobs,
  });

  return jobs;
}

function same_jobs(
  left: readonly EmailReminderJob[],
  right: readonly EmailReminderJob[],
): boolean {
  if (left.length !== right.length) {
    return false;
  }

  const ids = new Set(right.map((job) => `${job.key}:${job.id}`));

  return left.every((job) => ids.has(`${job.key}:${job.id}`));
}

async function create_job(
  event: DecryptedCalendarEvent,
  item: DesiredEmailReminder,
  deps: EmailReminderDeps,
): Promise<EmailReminderJob | null> {
  const occurrence = occurrence_of(event, item.occurrence);
  const message = deps.compose(occurrence, item.offset);
  const created = await deps.schedule({
    key: item.key,
    subject: message.subject,
    body: message.body,
    scheduled_at: new Date(item.fire_at).toISOString(),
  });

  if (!created) {
    return null;
  }

  return {
    key: item.key,
    id: created.id,
    fire_at: item.fire_at,
    digest: item.digest,
    occurrence: item.occurrence,
    offset: item.offset,
  };
}

export function create_email_reminder_syncer(deps: EmailReminderDeps) {
  const known = new Map<string, EmailReminderJob[]>();
  let running: Promise<void> | null = null;
  let pending: DecryptedCalendarEvent[] | null = null;

  const run_once = async (events: DecryptedCalendarEvent[]) => {
    const now = deps.now();
    const present = new Set(events.map((event) => event.id));
    const vanished = [...known.keys()].filter((id) => !present.has(id));
    const cancel_vanished = vanished.length <= MAX_VANISHED_CANCELS_PER_SYNC;

    for (const event_id of vanished) {
      const jobs = known.get(event_id) ?? [];

      known.delete(event_id);

      if (!cancel_vanished) {
        continue;
      }

      for (const job of jobs) {
        if (job.fire_at > now) {
          await deps.cancel(job.id);
        }
      }
    }

    const budget = { remaining: MAX_REMINDER_CREATES_PER_SYNC };

    for (const event of events) {
      if (is_temp_event_id(event.id) || event.recurrence_master_id) {
        continue;
      }

      const has_state =
        wants_email_reminders(event) ||
        normalize_email_reminder_jobs(event.email_reminder_jobs).length > 0;

      if (!has_state) {
        known.delete(event.id);
        continue;
      }

      try {
        const jobs = await reconcile_event_email_reminders(event, deps, budget);

        known.set(event.id, jobs);
      } catch {
        continue;
      }
    }
  };

  const sync = (events: DecryptedCalendarEvent[]): Promise<void> => {
    if (running) {
      pending = events;

      return running;
    }

    running = (async () => {
      let next: DecryptedCalendarEvent[] | null = events;

      while (next) {
        const current = next;

        pending = null;
        await run_once(current);
        next = pending;
      }
    })().finally(() => {
      running = null;
    });

    return running;
  };

  return {
    sync,
    reset: () => known.clear(),
  };
}
