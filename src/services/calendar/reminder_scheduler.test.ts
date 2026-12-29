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

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  create_memory_shown_store,
  record_shown_reminder,
} from "@/lib/shown_reminder_log";
import {
  absorb_background_shown_reminders,
  build_missed_reminder_targets,
  build_reminder_targets,
  claim_reminder,
  clear_fired_reminders,
  dismiss_shown_reminders,
  has_fired,
  mark_fired,
  show_desktop_reminder,
} from "@/services/calendar/reminder_scheduler";

const NOW = new Date("2026-03-04T09:00:00.000Z").getTime();

function make_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Standup",
    description: "",
    location: "",
    starts_at: new Date(NOW + 60 * 60 * 1000).toISOString(),
    ends_at: new Date(NOW + 90 * 60 * 1000).toISOString(),
    is_all_day: false,
    status: "confirmed",
    attendees: [],
    tags: [],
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
    reminder_minutes: null,
    created_at: "2026-03-01T00:00:00.000Z",
    updated_at: "2026-03-01T00:00:00.000Z",
    ...overrides,
  };
}

const BASE = {
  default_reminder_minutes: 30,
  now: NOW,
  only_accepted: false,
};

describe("build_reminder_targets", () => {
  it("schedules a reminder ahead of the event start", () => {
    const targets = build_reminder_targets([make_event()], BASE);

    expect(targets).toHaveLength(1);
    expect(targets[0].fire_at).toBe(NOW + 30 * 60 * 1000);
    expect(targets[0].event_id).toBe("evt-1");
  });

  it("prefers the event reminder over the default", () => {
    const targets = build_reminder_targets(
      [make_event({ reminder_minutes: 10 })],
      BASE,
    );

    expect(targets[0].fire_at).toBe(NOW + 50 * 60 * 1000);
  });

  it("uses the all-day default for all-day events", () => {
    const all_day = make_event({
      is_all_day: true,
      starts_at: new Date(NOW + 8 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(NOW + 32 * 60 * 60 * 1000).toISOString(),
    });

    const targets = build_reminder_targets([all_day], {
      ...BASE,
      default_all_day_reminder_minutes: 420,
    });

    expect(targets[0].fire_at).toBe(NOW + 60 * 60 * 1000);
  });

  it("keeps the timed default when no all-day default is set", () => {
    const all_day = make_event({
      is_all_day: true,
      starts_at: new Date(NOW + 8 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(NOW + 32 * 60 * 60 * 1000).toISOString(),
    });

    const targets = build_reminder_targets([all_day], BASE);

    expect(targets[0].fire_at).toBe(NOW + 8 * 60 * 60 * 1000 - 30 * 60 * 1000);
  });

  it("still prefers a per-event reminder on all-day events", () => {
    const all_day = make_event({
      is_all_day: true,
      reminder_minutes: 60,
      starts_at: new Date(NOW + 8 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(NOW + 32 * 60 * 60 * 1000).toISOString(),
    });

    const targets = build_reminder_targets([all_day], {
      ...BASE,
      default_all_day_reminder_minutes: 420,
    });

    expect(targets[0].fire_at).toBe(NOW + 7 * 60 * 60 * 1000);
  });

  it("skips cancelled events", () => {
    expect(
      build_reminder_targets([make_event({ status: "cancelled" })], BASE),
    ).toEqual([]);
  });

  it("skips events when reminders are disabled", () => {
    expect(
      build_reminder_targets([make_event({ reminder_minutes: -1 })], BASE),
    ).toEqual([]);
    expect(
      build_reminder_targets([make_event()], {
        ...BASE,
        default_reminder_minutes: -1,
      }),
    ).toEqual([]);
  });

  it("skips reminders whose fire time has already passed", () => {
    const targets = build_reminder_targets(
      [make_event({ starts_at: new Date(NOW + 5 * 60 * 1000).toISOString() })],
      BASE,
    );

    expect(targets).toEqual([]);
  });

  it("keeps a reminder that came due a few minutes ago", () => {
    const targets = build_reminder_targets(
      [make_event({ starts_at: new Date(NOW + 28 * 60 * 1000).toISOString() })],
      BASE,
    );

    expect(targets).toHaveLength(1);
    expect(targets[0].fire_at).toBe(NOW - 2 * 60 * 1000);
  });

  it("skips a reminder more than five minutes past due", () => {
    const targets = build_reminder_targets(
      [make_event({ starts_at: new Date(NOW + 24 * 60 * 1000).toISOString() })],
      BASE,
    );

    expect(targets).toEqual([]);
  });

  it("skips events beyond the lookahead window", () => {
    const targets = build_reminder_targets(
      [
        make_event({
          starts_at: new Date(NOW + 40 * 60 * 60 * 1000).toISOString(),
        }),
      ],
      BASE,
    );

    expect(targets).toEqual([]);
  });

  it("skips events with an unparseable start", () => {
    expect(
      build_reminder_targets([make_event({ starts_at: "nope" })], BASE),
    ).toEqual([]);
  });

  it("drops declined and unanswered events when only_accepted is set", () => {
    const attendees_for = (
      response: "accepted" | "declined" | "needs_action",
    ) => [
      {
        email: "me@example.com",
        display_name: null,
        response,
        is_organizer: false,
      },
    ];

    const options = {
      ...BASE,
      only_accepted: true,
      self_email: "me@example.com",
    };

    expect(
      build_reminder_targets(
        [make_event({ attendees: attendees_for("accepted") })],
        options,
      ),
    ).toHaveLength(1);
    expect(
      build_reminder_targets(
        [make_event({ attendees: attendees_for("declined") })],
        options,
      ),
    ).toEqual([]);
    expect(
      build_reminder_targets(
        [make_event({ attendees: attendees_for("needs_action") })],
        options,
      ),
    ).toEqual([]);
  });

  it("keeps events the user is not an attendee of", () => {
    const targets = build_reminder_targets([make_event()], {
      ...BASE,
      only_accepted: true,
      self_email: "me@example.com",
    });

    expect(targets).toHaveLength(1);
  });

  it("returns targets in fire order", () => {
    const targets = build_reminder_targets(
      [
        make_event({ id: "late", reminder_minutes: 5 }),
        make_event({ id: "early", reminder_minutes: 45 }),
        make_event({ id: "middle", reminder_minutes: 20 }),
      ],
      BASE,
    );

    expect(targets.map((target) => target.event_id)).toEqual([
      "early",
      "middle",
      "late",
    ]);
  });

  it("keys a target by event, start, and lead time so a reschedule re-arms", () => {
    const [first] = build_reminder_targets([make_event()], BASE);
    const [moved] = build_reminder_targets(
      [
        make_event({
          starts_at: new Date(NOW + 2 * 60 * 60 * 1000).toISOString(),
        }),
      ],
      BASE,
    );

    expect(first.key).not.toBe(moved.key);
  });
});

describe("build_reminder_targets with several reminders", () => {
  const hours_ahead = (hours: number) =>
    new Date(NOW + hours * 60 * 60 * 1000).toISOString();

  it("schedules one target per reminder", () => {
    const targets = build_reminder_targets(
      [
        make_event({
          starts_at: hours_ahead(2),
          reminder_minutes: 10,
          reminders: [10, 60],
        }),
      ],
      BASE,
    );

    expect(targets.map((target) => target.fire_at)).toEqual([
      NOW + 60 * 60 * 1000,
      NOW + 110 * 60 * 1000,
    ]);
    expect(new Set(targets.map((target) => target.key)).size).toBe(2);
  });

  it("fires a week-ahead reminder for an event a week away", () => {
    const targets = build_reminder_targets(
      [
        make_event({
          starts_at: hours_ahead(7 * 24 + 1),
          reminder_minutes: 10,
          reminders: [10, 10080],
        }),
      ],
      BASE,
    );

    expect(targets).toHaveLength(1);
    expect(targets[0].fire_at).toBe(NOW + 60 * 60 * 1000);
  });

  it("skips the default when the event has an empty reminder list", () => {
    expect(
      build_reminder_targets(
        [make_event({ reminder_minutes: null, reminders: [] })],
        BASE,
      ),
    ).toEqual([]);
  });

  it("reports one missed reminder per occurrence", () => {
    const targets = build_missed_reminder_targets(
      [
        make_event({
          starts_at: new Date(NOW - 10 * 60 * 1000).toISOString(),
          reminder_minutes: 30,
          reminders: [30, 60],
        }),
      ],
      BASE,
    );

    expect(targets).toHaveLength(1);
    expect(targets[0].fire_at).toBe(NOW - 40 * 60 * 1000);
  });
});

describe("build_missed_reminder_targets", () => {
  const minutes_ago = (minutes: number) =>
    new Date(NOW - minutes * 60 * 1000).toISOString();

  it("returns a reminder that came due while the app was closed", () => {
    const targets = build_missed_reminder_targets(
      [make_event({ starts_at: minutes_ago(-10) })],
      BASE,
    );

    expect(targets).toHaveLength(1);
    expect(targets[0].fire_at).toBe(NOW - 20 * 60 * 1000);
    expect(targets[0].key).toBe(`evt-1:${minutes_ago(-10)}:30`);
  });

  it("includes events that have already ended", () => {
    const targets = build_missed_reminder_targets(
      [
        make_event({
          ends_at: minutes_ago(120),
          reminder_minutes: 5,
          starts_at: minutes_ago(180),
        }),
      ],
      BASE,
    );

    expect(targets).toHaveLength(1);
  });

  it("leaves reminders inside the grace window to the live scheduler", () => {
    const live = make_event({ starts_at: new Date(NOW + 28 * 60 * 1000).toISOString() });

    expect(build_missed_reminder_targets([live], BASE)).toEqual([]);
    expect(build_reminder_targets([live], BASE)).toHaveLength(1);
  });

  it("ignores reminders older than a day", () => {
    const targets = build_missed_reminder_targets(
      [make_event({ reminder_minutes: 0, starts_at: minutes_ago(25 * 60) })],
      BASE,
    );

    expect(targets).toEqual([]);
  });

  it("ignores upcoming reminders", () => {
    expect(build_missed_reminder_targets([make_event()], BASE)).toEqual([]);
  });

  it("skips events created after their reminder time", () => {
    const targets = build_missed_reminder_targets(
      [
        make_event({
          created_at: minutes_ago(15),
          reminder_minutes: 0,
          starts_at: minutes_ago(30),
        }),
      ],
      BASE,
    );

    expect(targets).toEqual([]);
  });

  it("respects disabled reminders and cancelled events", () => {
    const past = minutes_ago(60);

    expect(
      build_missed_reminder_targets(
        [
          make_event({ reminder_minutes: -1, starts_at: past }),
          make_event({ id: "evt-2", starts_at: past, status: "cancelled" }),
        ],
        BASE,
      ),
    ).toEqual([]);
  });

  it("respects the only accepted setting", () => {
    const declined = make_event({
      attendees: [
        {
          email: "me@example.com",
          display_name: null,
          response: "declined",
          is_organizer: false,
        },
      ],
      starts_at: minutes_ago(60),
    });

    expect(
      build_missed_reminder_targets([declined], {
        ...BASE,
        only_accepted: true,
        self_email: "me@example.com",
      }),
    ).toEqual([]);
    expect(build_missed_reminder_targets([declined], BASE)).toHaveLength(1);
  });

  it("lists each occurrence once in fire order and keeps the latest twenty", () => {
    const events = Array.from({ length: 25 }, (_, index) =>
      make_event({
        id: `evt-${index}`,
        reminder_minutes: 0,
        starts_at: minutes_ago(60 + index * 10),
      }),
    );
    const targets = build_missed_reminder_targets(
      [...events, events[0]],
      BASE,
    );

    expect(targets).toHaveLength(20);
    expect(targets[19].event_id).toBe("evt-0");
    expect(targets[0].event_id).toBe("evt-19");
    expect(
      targets.every(
        (target, index) => index === 0 || target.fire_at > targets[index - 1].fire_at,
      ),
    ).toBe(true);
  });
});

describe("absorb_background_shown_reminders", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("marks reminders the service worker showed as fired", async () => {
    const store = create_memory_shown_store();
    const event = make_event({
      starts_at: new Date(NOW - 60 * 60 * 1000).toISOString(),
    });
    const [target] = build_missed_reminder_targets([event], BASE);

    await record_shown_reminder(store, target.key);
    expect(has_fired(target.key)).toBe(false);

    await absorb_background_shown_reminders(store);

    expect(has_fired(target.key)).toBe(true);
    expect(await claim_reminder(target.key)).toBe(false);
    expect(store.peek()).toEqual([]);
  });

  it("leaves reminders the service worker did not show", async () => {
    const store = create_memory_shown_store();

    await record_shown_reminder(store, "evt-9:x:0");
    await absorb_background_shown_reminders(store);

    expect(has_fired("evt-1:x:0")).toBe(false);
    expect(has_fired("evt-9:x:0")).toBe(true);
  });

  it("keeps working when the log cannot be read", async () => {
    await expect(
      absorb_background_shown_reminders({
        update: () => Promise.reject(new Error("blocked")),
        destroy: () => Promise.resolve(),
      }),
    ).resolves.toBeUndefined();
  });
});

describe("fired reminder bookkeeping", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("remembers a fired key", () => {
    expect(has_fired("evt-1:a:30")).toBe(false);
    mark_fired("evt-1:a:30");
    expect(has_fired("evt-1:a:30")).toBe(true);
  });

  it("keeps unrelated keys separate", () => {
    mark_fired("evt-1:a:30");

    expect(has_fired("evt-1:a:10")).toBe(false);
    expect(has_fired("evt-2:a:30")).toBe(false);
  });

  it("survives a reload of the stored value", () => {
    mark_fired("evt-9:b:15");

    const raw = window.localStorage.getItem("aster_calendar_fired_reminders");

    expect(raw).not.toBeNull();
    expect(raw).not.toContain("evt-9");
    expect(has_fired("evt-9:b:15")).toBe(true);
  });
});

describe("clear_fired_reminders", () => {
  it("forgets every fired key on sign-out", () => {
    mark_fired("evt-1:2026-03-04T10:00:00.000Z:30");
    mark_fired("evt-2:2026-03-04T11:00:00.000Z:10");

    expect(has_fired("evt-1:2026-03-04T10:00:00.000Z:30")).toBe(true);

    clear_fired_reminders();

    expect(has_fired("evt-1:2026-03-04T10:00:00.000Z:30")).toBe(false);
    expect(has_fired("evt-2:2026-03-04T11:00:00.000Z:10")).toBe(false);
  });
});

describe("claim_reminder", () => {
  const original = Object.getOwnPropertyDescriptor(navigator, "locks");

  function set_locks(value: unknown) {
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value,
    });
  }

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    if (original) Object.defineProperty(navigator, "locks", original);
    else set_locks(undefined);
  });

  it("lets only one caller fire a reminder through the lock manager", async () => {
    const held = new Set<string>();

    set_locks({
      request: async (
        name: string,
        _options: unknown,
        callback: (lock: unknown) => Promise<boolean>,
      ) => {
        if (held.has(name)) return callback(null);
        held.add(name);
        try {
          await new Promise((resolve) => setTimeout(resolve, 5));

          return await callback({ name });
        } finally {
          held.delete(name);
        }
      },
    });

    const results = await Promise.all([
      claim_reminder("evt-1:a:30"),
      claim_reminder("evt-1:a:30"),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(has_fired("evt-1:a:30")).toBe(true);
    expect(await claim_reminder("evt-1:a:30")).toBe(false);
  });

  it("falls back to a stored claim without the lock manager", async () => {
    set_locks(undefined);

    const results = await Promise.all([
      claim_reminder("evt-2:a:30"),
      claim_reminder("evt-2:a:30"),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    expect(has_fired("evt-2:a:30")).toBe(true);
  });

  it("yields when another tab takes over the claim before it settles", async () => {
    set_locks(undefined);

    const pending = claim_reminder("evt-3:a:30");
    const claim_key = Object.keys(window.localStorage).find((key) =>
      key.startsWith("aster_calendar_reminder_claim:"),
    );

    expect(claim_key).toBeDefined();
    window.localStorage.setItem(claim_key as string, `other-tab:${Date.now()}`);

    expect(await pending).toBe(false);
    expect(has_fired("evt-3:a:30")).toBe(false);
  });
});

describe("dismiss_shown_reminders", () => {
  class FakeNotification {
    static permission = "granted";
    static created: FakeNotification[] = [];
    closed = false;
    onclick: (() => void) | null = null;
    constructor() {
      FakeNotification.created.push(this);
    }
    close() {
      this.closed = true;
    }
  }

  beforeEach(async () => {
    FakeNotification.created = [];
    vi.stubGlobal("Notification", FakeNotification);
    await dismiss_shown_reminders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("closes reminders only for events that no longer exist", async () => {
    show_desktop_reminder("Kept", "09:00", "kept:2030-01-01T09:00:00Z:10");
    show_desktop_reminder("Gone", "09:00", "gone:2030-01-01T09:00:00Z:10");

    await dismiss_shown_reminders(["kept"]);

    expect(FakeNotification.created.map((item) => item.closed)).toEqual([
      false,
      true,
    ]);
  });

  it("closes a reminder when it is clicked or the app is opened", async () => {
    show_desktop_reminder("One", "09:00", "one:2030-01-01T09:00:00Z:10");
    show_desktop_reminder("Two", "09:00", "two:2030-01-01T09:00:00Z:10");

    FakeNotification.created[0].onclick?.();
    expect(FakeNotification.created[0].closed).toBe(true);

    await dismiss_shown_reminders();
    expect(FakeNotification.created[1].closed).toBe(true);
  });
});
