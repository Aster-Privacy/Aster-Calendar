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

import { describe, expect, it } from "vitest";

import {
  EMAIL_REMINDER_WINDOW_MS,
  apply_reminder_channel,
  apply_reminder_minutes,
  desired_email_reminders,
  email_reminder_blob_fields,
  email_reminder_digest,
  email_reminder_form_fields,
  email_reminder_key,
  generate_email_reminder_salt,
  normalize_email_reminder_jobs,
  plan_changes_blob,
  plan_email_reminders,
  reminder_rows,
  rows_to_reminder_lists,
  wants_email_reminders,
} from "@/services/calendar/email_reminders";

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

describe("reminder rows", () => {
  it("merges both lists into one row per offset with a channel", () => {
    expect(reminder_rows([10, 60], [60, 1440])).toEqual([
      { minutes: 10, channel: "notification" },
      { minutes: 60, channel: "both" },
      { minutes: 1440, channel: "email" },
    ]);
  });

  it("keeps email only offsets out of the notification list", () => {
    expect(
      rows_to_reminder_lists([
        { minutes: 10, channel: "notification" },
        { minutes: 60, channel: "both" },
        { minutes: 1440, channel: "email" },
      ]),
    ).toEqual({ reminders: [10, 60], email_reminders: [60, 1440] });
  });

  it("keeps the channel when a reminder time changes", () => {
    const rows = reminder_rows([10], [60]);

    expect(
      apply_reminder_minutes(rows, [10, 30], { from: 60, to: 30 }),
    ).toEqual({ reminders: [10], email_reminders: [30] });
  });

  it("adds new reminders as notifications and removes from both lists", () => {
    const rows = reminder_rows([10], [10]);

    expect(apply_reminder_minutes(rows, [10, 30], null)).toEqual({
      reminders: [10, 30],
      email_reminders: [10],
    });
    expect(apply_reminder_minutes(rows, [], null)).toEqual({
      reminders: [],
      email_reminders: [],
    });
  });

  it("switches a row to email", () => {
    const rows = reminder_rows([10, 30], []);

    expect(apply_reminder_channel(rows, 30, "email")).toEqual({
      reminders: [10],
      email_reminders: [30],
    });
  });
});

describe("blob fields", () => {
  it("omits empty fields so older blobs stay unchanged", () => {
    expect(email_reminder_blob_fields({})).toEqual({});
    expect(
      email_reminder_blob_fields({
        email_reminders: [],
        email_reminder_salt: null,
        email_reminder_jobs: [],
      }),
    ).toEqual({});
  });

  it("normalizes the list and drops malformed jobs", () => {
    const job = {
      key: "a".repeat(64),
      id: "sched-1",
      fire_at: START,
      digest: "b".repeat(16),
      occurrence: START,
      offset: 0,
    };

    expect(
      email_reminder_blob_fields({
        email_reminders: [60, 10, 60],
        email_reminder_salt: SALT,
        email_reminder_jobs: [job, { ...job, key: "bad" }, job],
      }),
    ).toEqual({
      email_reminders: [10, 60],
      email_reminder_salt: SALT,
      email_reminder_jobs: [job],
    });
  });

  it("creates a salt for a new event that has email reminders", () => {
    const fields = email_reminder_form_fields(null, [10]);

    expect(fields.email_reminders).toEqual([10]);
    expect(fields.email_reminder_salt).toMatch(/^[0-9a-f]{32}$/);
    expect(email_reminder_form_fields(null, []).email_reminder_salt).toBeNull();
  });

  it("keeps the existing salt and jobs when an event is edited", () => {
    const job = {
      key: "c".repeat(64),
      id: "sched-2",
      fire_at: START,
      digest: "d".repeat(16),
      occurrence: START,
      offset: 0,
    };

    expect(
      email_reminder_form_fields(
        { email_reminder_salt: SALT, email_reminder_jobs: [job] },
        [],
      ),
    ).toEqual({
      email_reminders: [],
      email_reminder_salt: SALT,
      email_reminder_jobs: [job],
    });
  });

  it("generates distinct salts", () => {
    expect(generate_email_reminder_salt()).not.toEqual(
      generate_email_reminder_salt(),
    );
  });
});

describe("keys and digests", () => {
  it("derives a stable key per event, occurrence, and offset", async () => {
    const key = await email_reminder_key(SALT, "evt-1", START, 10);

    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(await email_reminder_key(SALT, "evt-1", START, 10)).toBe(key);
    expect(await email_reminder_key(SALT, "evt-2", START, 10)).not.toBe(key);
    expect(await email_reminder_key(SALT, "evt-1", START, 30)).not.toBe(key);
    expect(
      await email_reminder_key(SALT, "evt-1", START + MINUTE, 10),
    ).not.toBe(key);
  });

  it("changes the digest when the visible details change", async () => {
    const base = await email_reminder_digest(make_event());

    expect(base).toMatch(/^[0-9a-f]{16}$/);
    expect(
      await email_reminder_digest(make_event({ title: "Other" })),
    ).not.toBe(base);
    expect(
      await email_reminder_digest(make_event({ location: "Room 5" })),
    ).not.toBe(base);
    expect(
      await email_reminder_digest(make_event({ description: "Changed" })),
    ).toBe(base);
  });
});

describe("shared format vectors", () => {
  it("matches the key every client derives", async () => {
    expect(
      await email_reminder_key(SALT, "evt-1", 1767258000000, 10),
    ).toBe("69a967e86a2174430dae76bdb106715560ac833d70b3fa5e283b989759a5a780");
  });

  it("matches the digest every client derives", async () => {
    expect(
      await email_reminder_digest({
        title: "Standup",
        location: "Room 4",
        starts_at: new Date(1767258000000).toISOString(),
        ends_at: new Date(1767259800000).toISOString(),
        is_all_day: false,
      }),
    ).toBe("68fce988275492c0");
    expect(
      await email_reminder_digest({
        title: "Café ☕",
        location: "Room 4",
        starts_at: new Date(1767258000000).toISOString(),
        ends_at: new Date(1767259800000).toISOString(),
        is_all_day: true,
      }),
    ).toBe("b5ea73fed0164907");
  });

  it("digests each occurrence from its start and the series duration", async () => {
    const event = make_event({
      email_reminders: [10],
      recurrence: {
        frequency: "daily",
        interval: 1,
        by_weekday: [],
        count: null,
        until: null,
      },
    });
    const desired = await desired_email_reminders(event, SALT, NOW);
    const later = desired[1];

    expect(later.digest).toBe(
      await email_reminder_digest({
        title: "Planning",
        location: "Room 4",
        starts_at: new Date(later.occurrence).toISOString(),
        ends_at: new Date(later.occurrence + 30 * MINUTE).toISOString(),
        is_all_day: false,
      }),
    );
  });
});

describe("desired email reminders", () => {
  it("wants nothing for trashed, canceled, task, or plain events", () => {
    expect(wants_email_reminders(make_event())).toBe(false);
    expect(
      wants_email_reminders(
        make_event({ email_reminders: [10], status: "cancelled" }),
      ),
    ).toBe(false);
    expect(
      wants_email_reminders(
        make_event({
          email_reminders: [10],
          trashed_at: "2026-03-01T00:00:00.000Z",
        } as Partial<DecryptedCalendarEvent>),
      ),
    ).toBe(false);
    expect(
      wants_email_reminders(
        make_event({ email_reminders: [10], event_kind: "task" }),
      ),
    ).toBe(false);
    expect(wants_email_reminders(make_event({ email_reminders: [10] }))).toBe(
      true,
    );
  });

  it("schedules each offset before a single event", async () => {
    const desired = await desired_email_reminders(
      make_event({ email_reminders: [10, 60] }),
      SALT,
      NOW,
    );

    expect(desired.map((item) => item.fire_at)).toEqual([
      START - 60 * MINUTE,
      START - 10 * MINUTE,
    ]);
    expect(desired.map((item) => item.offset)).toEqual([60, 10]);
    expect(desired[0].key).toBe(
      await email_reminder_key(SALT, "evt-1", START, 60),
    );
  });

  it("skips reminders that are past or too close", async () => {
    expect(
      await desired_email_reminders(
        make_event({ email_reminders: [10] }),
        SALT,
        START - 10 * MINUTE - 30 * 1000,
      ),
    ).toEqual([]);
  });

  it("covers recurring events only inside the rolling window", async () => {
    const desired = await desired_email_reminders(
      make_event({
        email_reminders: [10],
        recurrence: {
          frequency: "daily",
          interval: 1,
          by_weekday: [],
          count: null,
          until: null,
        },
      }),
      SALT,
      NOW,
    );

    expect(desired.length).toBeGreaterThan(10);
    expect(
      desired.every(
        (item) =>
          item.fire_at > NOW && item.fire_at <= NOW + EMAIL_REMINDER_WINDOW_MS,
      ),
    ).toBe(true);
    expect(new Set(desired.map((item) => item.key)).size).toBe(desired.length);
  });
});

describe("plan", () => {
  async function job_for(
    event_id: string,
    occurrence: number,
    offset: number,
    digest: string,
  ) {
    return {
      key: await email_reminder_key(SALT, event_id, occurrence, offset),
      id: `sched-${event_id}-${offset}`,
      fire_at: occurrence - offset * MINUTE,
      digest,
      occurrence,
      offset,
    };
  }

  it("keeps matching jobs and creates nothing", async () => {
    const event = make_event({ email_reminders: [10] });
    const desired = await desired_email_reminders(event, SALT, NOW);
    const stored = [await job_for("evt-1", START, 10, desired[0].digest)];
    const plan = await plan_email_reminders(
      "evt-1",
      SALT,
      stored,
      desired,
      NOW,
    );

    expect(plan).toEqual({ cancel: [], create: [], keep: stored, drop: [] });
    expect(plan_changes_blob(plan)).toBe(false);
  });

  it("cancels and recreates when the event changes", async () => {
    const event = make_event({ email_reminders: [10], title: "Moved" });
    const desired = await desired_email_reminders(event, SALT, NOW);
    const stale = await job_for("evt-1", START, 10, "0".repeat(16));
    const plan = await plan_email_reminders(
      "evt-1",
      SALT,
      [stale],
      desired,
      NOW,
    );

    expect(plan.cancel).toEqual([stale]);
    expect(plan.create).toEqual(desired);
  });

  it("cancels jobs for a removed offset", async () => {
    const stored = [await job_for("evt-1", START, 10, "0".repeat(16))];
    const plan = await plan_email_reminders("evt-1", SALT, stored, [], NOW);

    expect(plan.cancel).toEqual(stored);
    expect(plan.create).toEqual([]);
  });

  it("drops copied jobs from another event without canceling them", async () => {
    const foreign = await job_for("evt-source", START, 10, "0".repeat(16));
    const plan = await plan_email_reminders("evt-1", SALT, [foreign], [], NOW);

    expect(plan.drop).toEqual([foreign]);
    expect(plan.cancel).toEqual([]);
  });

  it("drops sent and imminent jobs instead of canceling them", async () => {
    const sent = await job_for("evt-1", START, 10, "0".repeat(16));
    const plan = await plan_email_reminders(
      "evt-1",
      SALT,
      [sent],
      [],
      sent.fire_at - 30 * 1000,
    );

    expect(plan.drop).toEqual([sent]);
    expect(plan.cancel).toEqual([]);
  });

  it("ignores malformed stored jobs", () => {
    expect(normalize_email_reminder_jobs([{ key: "x" }, null, 3])).toEqual([]);
  });
});
