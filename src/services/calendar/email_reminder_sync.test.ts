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
import type { EmailReminderMessage } from "@/services/api/calendar_email_reminders";
import type { EmailReminderSaveFields } from "@/services/calendar/email_reminder_sync";

import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/calendar/event_link", () => ({
  build_event_link: (
    location: { origin: string; pathname: string },
    target: { id: string; starts_at: string },
  ) =>
    `${location.origin}${location.pathname}?event=${target.id}&date=${target.starts_at.slice(0, 10)}`,
}));

const {
  compose_email_reminder,
  create_email_reminder_syncer,
  reconcile_event_email_reminders,
} = await import("@/services/calendar/email_reminder_sync");
const { email_reminder_key } =
  await import("@/services/calendar/email_reminders");
const { calendar_web_origin } = await import("@/lib/site_hosts");

const SALT = "0123456789abcdef0123456789abcdef";
const NOW = Date.parse("2026-03-01T08:00:00.000Z");
const START = Date.parse("2026-03-04T09:00:00.000Z");
const MINUTE = 60 * 1000;

function make_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Planning",
    description: "Bring notes",
    location: "Room 4",
    starts_at: "2026-03-04T09:00:00.000Z",
    ends_at: "2026-03-04T09:30:00.000Z",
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
    created_at: "2026-03-01T00:00:00.000Z",
    updated_at: "2026-03-01T00:00:00.000Z",
    ...overrides,
  };
}

function make_deps() {
  let counter = 0;
  const scheduled: EmailReminderMessage[] = [];
  const canceled: string[] = [];
  const saved: Array<{ id: string; fields: EmailReminderSaveFields }> = [];

  return {
    scheduled,
    canceled,
    saved,
    deps: {
      schedule: vi.fn(async (message: EmailReminderMessage) => {
        scheduled.push(message);
        counter += 1;

        return {
          id: `sched-${counter}`,
          fire_at: Date.parse(message.scheduled_at),
        };
      }),
      cancel: vi.fn(async (id: string) => {
        canceled.push(id);

        return true;
      }),
      save: vi.fn(
        async (
          event: DecryptedCalendarEvent,
          fields: EmailReminderSaveFields,
        ) => {
          saved.push({ id: event.id, fields });

          return true;
        },
      ),
      compose: (occurrence: DecryptedCalendarEvent) => ({
        subject: `Reminder: ${occurrence.title}`,
        body: occurrence.starts_at,
      }),
      now: () => NOW,
    },
  };
}

describe("reconcile", () => {
  it("schedules new email reminders and stores their ids", async () => {
    const { deps, scheduled, saved } = make_deps();
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });
    const jobs = await reconcile_event_email_reminders(event, deps);

    expect(scheduled).toHaveLength(1);
    expect(scheduled[0].scheduled_at).toBe(
      new Date(START - 10 * MINUTE).toISOString(),
    );
    expect(scheduled[0].key).toBe(
      await email_reminder_key(SALT, "evt-1", START, 10),
    );
    expect(jobs.map((job) => job.id)).toEqual(["sched-1"]);
    expect(saved).toEqual([
      {
        id: "evt-1",
        fields: { email_reminder_salt: SALT, email_reminder_jobs: jobs },
      },
    ]);
  });

  it("does nothing on a second pass", async () => {
    const { deps, scheduled, saved } = make_deps();
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });
    const jobs = await reconcile_event_email_reminders(event, deps);

    scheduled.length = 0;
    saved.length = 0;
    await reconcile_event_email_reminders(
      { ...event, email_reminder_jobs: jobs },
      deps,
    );

    expect(scheduled).toEqual([]);
    expect(saved).toEqual([]);
  });

  it("reschedules after the event moves", async () => {
    const { deps, scheduled, canceled } = make_deps();
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });
    const jobs = await reconcile_event_email_reminders(event, deps);
    const moved = {
      ...event,
      starts_at: "2026-03-05T09:00:00.000Z",
      ends_at: "2026-03-05T09:30:00.000Z",
      email_reminder_jobs: jobs,
    };

    scheduled.length = 0;
    await reconcile_event_email_reminders(moved, deps);

    expect(canceled).toEqual(["sched-1"]);
    expect(scheduled.map((item) => item.scheduled_at)).toEqual([
      "2026-03-05T08:50:00.000Z",
    ]);
  });

  it("cancels everything when email reminders are turned off", async () => {
    const { deps, canceled, saved } = make_deps();
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });
    const jobs = await reconcile_event_email_reminders(event, deps);

    saved.length = 0;
    await reconcile_event_email_reminders(
      { ...event, email_reminders: [], email_reminder_jobs: jobs },
      deps,
    );

    expect(canceled).toEqual(["sched-1"]);
    expect(saved.at(-1)?.fields.email_reminder_jobs).toEqual([]);
  });

  it("keeps a job whose cancel failed so it is retried", async () => {
    const { deps } = make_deps();
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });
    const jobs = await reconcile_event_email_reminders(event, deps);

    deps.cancel.mockResolvedValueOnce(false);
    const after = await reconcile_event_email_reminders(
      { ...event, title: "Renamed", email_reminder_jobs: jobs },
      deps,
    );

    expect(after).toEqual(jobs);
  });

  it("creates a salt when the event has none", async () => {
    const { deps, saved } = make_deps();

    await reconcile_event_email_reminders(
      make_event({ email_reminders: [10] }),
      deps,
    );

    expect(saved[0].fields.email_reminder_salt).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe("syncer", () => {
  it("cancels the jobs of an event that was deleted", async () => {
    const { deps, canceled } = make_deps();
    const syncer = create_email_reminder_syncer(deps);
    const event = make_event({
      email_reminders: [10],
      email_reminder_salt: SALT,
    });

    await syncer.sync([event]);
    await syncer.sync([]);

    expect(canceled).toEqual(["sched-1"]);
  });

  it("skips occurrence copies and unsaved events", async () => {
    const { deps, scheduled } = make_deps();
    const syncer = create_email_reminder_syncer(deps);

    await syncer.sync([
      make_event({
        id: "local-1",
        email_reminders: [10],
        email_reminder_salt: SALT,
      }),
      make_event({
        id: "evt-2",
        recurrence_master_id: "evt-1",
        email_reminders: [10],
        email_reminder_salt: SALT,
      }),
    ]);

    expect(scheduled).toEqual([]);
  });
});

describe("message", () => {
  const t = (key: string, params: Record<string, string | number> = {}) =>
    `${key}${Object.keys(params).length > 0 ? ` ${JSON.stringify(params)}` : ""}`;

  it("names the event in the subject and links to it", () => {
    const message = compose_email_reminder(
      make_event({ title: "<Planning>" }),
      t as Parameters<typeof compose_email_reminder>[1],
      "en",
    );

    expect(message.subject).toBe(
      'calendar.email_reminder_subject {"title":"<Planning>"}',
    );
    expect(message.body).toContain("&lt;Planning&gt;");
    expect(message.body).toContain(
      'href="https://calendar.astermail.org/?event=evt-1&amp;date=2026-03-04"',
    );
    expect(message.body).toContain("calendar.invite_body_where");
    expect(message.body).not.toContain("<Planning>");
  });

  it("links to the calendar host the page runs on", () => {
    const message = compose_email_reminder(
      make_event({ title: "Planning" }),
      t as Parameters<typeof compose_email_reminder>[1],
      "en",
      calendar_web_origin("calendar.aster.me"),
    );

    expect(message.body).toContain(
      'href="https://calendar.aster.me/?event=evt-1&amp;date=2026-03-04"',
    );
    expect(message.body).not.toContain("astermail.org");
  });
});
