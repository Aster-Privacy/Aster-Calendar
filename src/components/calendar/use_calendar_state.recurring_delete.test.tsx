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
import type {
  CalendarEventDraft,
  DecryptedCalendarEvent,
  RecurrenceRule,
} from "@/types/calendar";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  calendar_timezone: "",
  list_events: vi.fn(),
}));

vi.mock("@/services/api/calendar", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  list_calendars: async () => ({
    data: [
      {
        id: "cal-1",
        name: "Personal",
        color: "#000000",
        icon: "calendar",
        is_visible: true,
        is_default: true,
      },
    ],
  }),
  list_events: mocks.list_events,
  list_trashed_events: async () => [],
}));
vi.mock("@/services/calendar/calendar_codec", async (import_original) => {
  const original =
    await import_original<
      typeof import("@/services/calendar/calendar_codec")
    >();

  return {
    ...original,
    require_vault: () => ({}),
    encrypt_event_draft: async (draft: CalendarEventDraft) => ({
      encrypted_blob: JSON.stringify(original.draft_to_blob(draft)),
      blob_nonce: "nonce",
      format: 3,
    }),
  };
});
vi.mock("@/services/calendar/rsvp_reply", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  deliver_rsvp_reply: async () => "needs_confirmation",
}));
vi.mock("@/lib/i18n/context", () => {
  const t = (key: string) => key;

  return { use_i18n: () => ({ t, language: "en-US" }) };
});
vi.mock("@/contexts/auth/use_auth_hook", () => {
  const user = { id: "user-1", email: "me@astermail.org" };

  return {
    use_auth: () => ({ user }),
    use_auth_safe: () => ({ user }),
  };
});
vi.mock("@/contexts/preferences_context", async () => {
  const { DEFAULT_PREFERENCES } = await vi.importActual<
    typeof import("@/services/api/preferences")
  >("@/services/api/preferences");

  return {
    use_preferences: () => ({
      preferences: {
        ...DEFAULT_PREFERENCES,
        calendar_default_view: "month",
        calendar_timezone: mocks.calendar_timezone,
      },
      update_preference: () => {},
      update_preferences: () => {},
      has_loaded_from_server: true,
      save_now: async () => true,
    }),
  };
});
vi.mock("@/components/calendar/use_invite_senders", () => ({
  use_invite_senders: () => ({
    all_options: [],
    options: [],
    pending_domain_names: [],
    loading: false,
    mail_default_email: null,
  }),
}));
vi.mock("@/components/toast/simple_toast", () => ({ show_toast: vi.fn() }));

const { use_calendar_state } =
  await import("@/components/calendar/use_calendar_state");
const { blob_to_event, event_to_draft } =
  await import("@/services/calendar/calendar_codec");
const { calendar_mutation_queue } =
  await import("@/services/calendar/mutation_queue");
const { calendar_sync_engine } =
  await import("@/services/calendar/sync_engine");
const { expand_event } = await import("@/services/calendar/recurrence");
const { set_active_view_zone, shift_event_to_view } =
  await import("@/services/calendar/view_zone");

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FIRST = "2026-07-15T13:00:00.000Z";
const WEEKLY: RecurrenceRule = {
  frequency: "weekly",
  interval: 1,
  by_weekday: [],
  count: 8,
  until: null,
};

interface QueuedOperation {
  kind?: string;
  op?: string;
  event_id?: string;
  calendar_id?: string;
  encrypted_blob?: string;
  operations?: QueuedOperation[];
}

const store = new Map<string, DecryptedCalendarEvent>();
let state: ReturnType<typeof use_calendar_state>;
let root: Root;

function week(index: number): string {
  return new Date(Date.parse(FIRST) + index * WEEK_MS).toISOString();
}

function weeks_without(skipped: number): string[] {
  return Array.from({ length: 8 }, (_, index) => week(index)).filter(
    (_, index) => index !== skipped,
  );
}

function make_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Planning",
    description: "",
    location: "",
    starts_at: FIRST,
    ends_at: "2026-07-15T14:00:00.000Z",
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
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    uid: "uid-1",
    ...overrides,
  };
}

function apply_operation(operation: QueuedOperation) {
  if (operation.operations) {
    operation.operations.forEach(apply_operation);

    return;
  }

  const event_id = operation.event_id ?? "created-1";

  if ((operation.op ?? operation.kind)?.endsWith("delete")) {
    store.delete(event_id);

    return;
  }

  store.set(
    event_id,
    blob_to_event(
      JSON.parse(operation.encrypted_blob ?? "null"),
      event_id,
      operation.calendar_id ?? "cal-1",
      "2026-01-02T00:00:00.000Z",
    ),
  );
}

function remaining(): string[] {
  return [...store.values()]
    .filter((event) => !event.trashed_at)
    .flatMap((event) =>
      expand_event(
        event,
        new Date("2026-07-01T00:00:00.000Z"),
        new Date("2026-12-31T00:00:00.000Z"),
      ),
    )
    .map((event) => event.starts_at);
}

function occurrence(index: number): DecryptedCalendarEvent {
  const master = store.get("evt-1") as DecryptedCalendarEvent;
  const start = new Date(week(index));

  return shift_event_to_view(expand_event(master, start, start)[0]);
}

function Harness() {
  state = use_calendar_state();

  return null;
}

async function mount(calendar_zone = "") {
  mocks.calendar_timezone = calendar_zone;
  await act(async () => root.render(<Harness />));
}

async function open(event: DecryptedCalendarEvent) {
  await act(async () => state.handle_event_click(event));
}

async function delete_open_event(scope: "single" | "following" | "series") {
  const selected = state.selected_event;

  if (!selected) throw new Error("no open event");
  await act(async () => state.set_event_to_delete(selected));
  await act(async () => state.handle_confirm_delete(scope));
}

async function make_open_event_weekly() {
  const event = make_event();

  store.set(event.id, event);

  const shown = shift_event_to_view(event);

  await open(shown);
  await act(async () => state.handle_edit_event(shown));
  await act(async () => {
    await state.handle_form_submit({
      ...event_to_draft(shown),
      recurrence: WEEKLY,
    });
  });
}

function store_invite() {
  store.set(
    "evt-1",
    make_event({
      recurrence: WEEKLY,
      organizer_email: "host@example.com",
      attendees: [
        {
          email: "host@example.com",
          display_name: null,
          response: "accepted",
          is_organizer: true,
        },
        {
          email: "me@astermail.org",
          display_name: null,
          response: "needs_action",
          is_organizer: false,
        },
      ],
    }),
  );
}

beforeEach(() => {
  store.clear();
  mocks.list_events.mockReset();
  mocks.list_events.mockResolvedValue({ data: [] });
  vi.spyOn(calendar_mutation_queue, "submit").mockImplementation(
    async (operation) => {
      apply_operation(operation as QueuedOperation);

      return { ok: true, queued: false, id_map: {}, acks: {} };
    },
  );
  vi.spyOn(calendar_mutation_queue, "ensure_loaded").mockResolvedValue(
    undefined,
  );
  vi.spyOn(calendar_sync_engine, "ensure_loaded").mockResolvedValue(undefined);
  vi.spyOn(calendar_sync_engine, "pull_delta").mockResolvedValue(true);
  vi.spyOn(calendar_sync_engine, "get_event").mockImplementation((id) =>
    store.get(id),
  );
  vi.spyOn(calendar_sync_engine, "get_bound_event").mockImplementation((id) =>
    store.get(id),
  );
  root = createRoot(document.createElement("div"));
});

afterEach(async () => {
  await act(async () => root.unmount());
  set_active_view_zone(null);
  vi.restoreAllMocks();
});

describe.each(["", "Asia/Tokyo"])(
  "deleting from the open details in calendar zone '%s'",
  (calendar_zone) => {
    it("keeps the other seven after a one-off becomes weekly", async () => {
      await mount(calendar_zone);
      await make_open_event_weekly();

      const selected = state.selected_event;

      await delete_open_event("single");

      expect(remaining()).toEqual(weeks_without(0));
      expect(selected).toMatchObject({
        recurrence_master_id: "evt-1",
        occurrence_start: FIRST,
      });
    });

    it("keeps the other seven after answering a recurring invite", async () => {
      await mount(calendar_zone);
      store_invite();

      const third = occurrence(2);

      await open(third);
      await act(async () => state.handle_event_respond(third, "accepted"));

      const selected = state.selected_event;

      await delete_open_event("single");

      expect(remaining()).toEqual(weeks_without(2));
      expect(selected).toMatchObject({
        id: third.id,
        starts_at: third.starts_at,
        occurrence_start: week(2),
      });
      expect(selected?.attendees[1].response).toBe("accepted");
    });

    it.each(["color", "calendar"])(
      "keeps the other seven after changing the series %s",
      async (change) => {
        await mount(calendar_zone);
        store.set("evt-1", make_event({ recurrence: WEEKLY }));

        const third = occurrence(2);

        await open(third);
        await act(async () => {
          await (change === "color"
            ? state.handle_set_event_color(third, "#ff0000")
            : state.handle_move_event_to_calendar(third, "cal-2"));
        });

        const selected = state.selected_event;

        await delete_open_event("single");

        expect(remaining()).toEqual(weeks_without(2));
        expect(selected?.occurrence_start).toBe(week(2));
      },
    );

    it("removes only the reopened occurrence", async () => {
      await mount(calendar_zone);
      store.set("evt-1", make_event({ recurrence: WEEKLY }));
      await open(occurrence(3));
      await delete_open_event("single");

      expect(remaining()).toEqual(weeks_without(3));
    });

    it("moves the whole series to the trash for all events", async () => {
      await mount(calendar_zone);
      store.set("evt-1", make_event({ recurrence: WEEKLY }));
      await open(occurrence(3));
      await delete_open_event("series");

      expect(remaining()).toEqual([]);
      expect(store.get("evt-1")?.trashed_at).toBeTruthy();
    });
  },
);

describe("the saved event in the list", () => {
  it("is the first occurrence while the reload is pending", async () => {
    mocks.list_events.mockResolvedValue({ data: [make_event()] });
    await mount();
    mocks.list_events.mockReturnValue(new Promise(() => {}));
    await make_open_event_weekly();

    expect(state.events[0]).toMatchObject({
      id: state.selected_event?.id,
      recurrence_master_id: "evt-1",
      occurrence_start: FIRST,
    });
  });
});
