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
import type { ComponentProps } from "react";
import type { EventFormModal } from "@/components/calendar/event_form_modal";
import type { InviteSendDialog } from "@/components/calendar/invite_send_dialog";
import type { RecurrenceScopeDialog } from "@/components/calendar/recurrence_scope_dialog";
import type {
  CalendarEventDraft,
  DecryptedCalendarEvent,
  RecurrenceEditScope,
  RecurrenceRule,
} from "@/types/calendar";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface QueuedEmail {
  body: string;
  attachments: Array<{ data: ArrayBuffer }>;
  on_complete: () => void;
}

const mocks = vi.hoisted(() => ({
  calendar_timezone: "",
  submit: vi.fn(),
  queue_email: vi.fn(),
  confirm: null as unknown,
  form: null as unknown,
  scope: null as unknown,
  on_state: vi.fn(),
  invite: null as unknown,
}));

vi.mock("@/services/api/calendar", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  list_calendars: async () => ({ data: [] }),
  list_events: async () => ({ data: [] }),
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
vi.mock("@/services/send_queue", () => ({ queue_email: mocks.queue_email }));
vi.mock("@/services/api/keys", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  discover_external_keys_batch: async () => ({ data: [] }),
  get_recipient_public_key: async () => ({
    error: "User not found",
    code: "NOT_FOUND",
    status: 404,
  }),
}));
vi.mock("@/services/api/preferences", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_preferences: async () => ({
    data: { require_encryption: false },
    loaded_from_server: true,
  }),
}));
vi.mock("@/services/crypto/hosted_contact_route", () => ({
  external_route_status: async () => "open",
  has_open_route: () => false,
}));
vi.mock("@/services/account_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_current_account_id: async () => "acct-1",
}));
vi.mock("@/lib/i18n/context", () => {
  const t = (key: string, params?: Record<string, unknown>) =>
    params ? `${key} ${JSON.stringify(params)}` : key;

  return { use_i18n: () => ({ t, language: "en-US" }) };
});
vi.mock("@/contexts/auth/use_auth_hook", () => {
  const user = { id: "user-1", email: "host@astermail.org" };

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
vi.mock("@/components/calendar/calendar_header", () => ({
  CalendarHeader: () => null,
}));
vi.mock("@/components/calendar/calendar_month_view", () => ({
  CalendarMonthView: () => null,
}));
vi.mock("@/components/calendar/event_detail_popover", () => ({
  EventDetailPopover: () => null,
}));
vi.mock("@/components/calendar/quick_create_popover", () => ({
  QuickCreatePopover: () => null,
}));
vi.mock("@/components/calendar/calendar_import_dialog", () => ({
  CalendarImportDialog: () => null,
}));
vi.mock("@/components/calendar/calendar_print_dialog", () => ({
  CalendarPrintDialog: () => null,
}));
vi.mock("@/components/calendar/rsvp_reply_confirm_dialog", () => ({
  RsvpReplyConfirmDialog: () => null,
}));
vi.mock("@/components/modals/confirmation_modal", () => ({
  ConfirmationModal: (props: { title: string }) => {
    if (props.title === "calendar.delete_event") mocks.confirm = props;

    return null;
  },
}));
vi.mock("@/components/toast/simple_toast", () => ({ show_toast: vi.fn() }));
vi.mock("@/components/toast/action_toast", () => ({
  get_current_action_toast: () => null,
  settle_undo_toast: () => false,
  show_action_toast: vi.fn(),
}));
vi.mock("@/components/calendar/event_form_modal", () => ({
  EventFormModal: (props: unknown) => {
    mocks.form = props;

    return null;
  },
}));
vi.mock("@/components/calendar/recurrence_scope_dialog", () => ({
  RecurrenceScopeDialog: (props: { mode: string }) => {
    if (props.mode === "edit") mocks.scope = props;

    return null;
  },
}));
vi.mock("@/components/calendar/invite_send_dialog", () => ({
  InviteSendDialog: (props: unknown) => {
    mocks.invite = props;

    return null;
  },
}));

const { CalendarContent } =
  await import("@/components/calendar/calendar_content");
const { use_calendar_state } =
  await import("@/components/calendar/use_calendar_state");
const { event_to_draft } = await import("@/services/calendar/calendar_codec");
const { calendar_mutation_queue } =
  await import("@/services/calendar/mutation_queue");
const { calendar_sync_engine } =
  await import("@/services/calendar/sync_engine");
const { expand_events } = await import("@/services/calendar/recurrence");
const { parse_itip_message } = await import("@/services/calendar/itip");
const { set_active_view_zone, shift_event_to_view } =
  await import("@/services/calendar/view_zone");

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const HOST = "host@astermail.org";
const NEW_YORK = "America/New_York";
const original_tz = process.env.TZ;

let root: Root;
let container: HTMLDivElement;

function Harness() {
  const state = use_calendar_state();

  mocks.on_state(state);

  return (
    <CalendarContent has_load_error={false} on_retry={() => {}} state={state} />
  );
}

interface SavedOperation {
  encrypted_blob?: string;
  operations?: SavedOperation[];
}

function saved_events(): CalendarEventDraft[] {
  return mocks.submit.mock.calls
    .flatMap(
      ([operation]: SavedOperation[]) => operation.operations ?? [operation],
    )
    .map((operation) => JSON.parse(operation.encrypted_blob ?? "null"));
}

function store(event: DecryptedCalendarEvent) {
  vi.spyOn(calendar_sync_engine, "get_event").mockImplementation((id) =>
    id === event.id ? event : undefined,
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
    starts_at: "2026-07-15T13:00:00.000Z",
    ends_at: "2026-07-15T14:00:00.000Z",
    is_all_day: false,
    status: "confirmed",
    attendees: [
      {
        email: "guest@example.com",
        display_name: null,
        response: "needs_action",
        is_organizer: false,
      },
    ],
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
    sequence: 2,
    organizer_email: HOST,
    ...overrides,
  };
}

function form_draft(
  start: Date,
  end: Date,
  overrides: Partial<CalendarEventDraft> = {},
): CalendarEventDraft {
  return {
    ...event_to_draft(make_event()),
    starts_at: start.toISOString(),
    ends_at: end.toISOString(),
    ...overrides,
  };
}

function current_state() {
  return mocks.on_state.mock.lastCall?.[0] as ReturnType<
    typeof use_calendar_state
  >;
}

async function mount(device_zone: string, calendar_zone: string) {
  process.env.TZ = device_zone;
  mocks.calendar_timezone = calendar_zone;
  await act(async () => root.render(<Harness />));
}

async function submit(draft: CalendarEventDraft) {
  await act(async () =>
    (mocks.form as ComponentProps<typeof EventFormModal>).on_submit(draft),
  );
}

async function edit(event: DecryptedCalendarEvent) {
  if (!event.recurrence_master_id) store(event);
  await act(async () =>
    current_state().handle_edit_event(shift_event_to_view(event)),
  );
}

async function choose_scope(scope: RecurrenceEditScope) {
  await act(async () =>
    (mocks.scope as ComponentProps<typeof RecurrenceScopeDialog>).on_confirm(
      scope,
    ),
  );
}

async function send_invite() {
  const dialog = mocks.invite as ComponentProps<typeof InviteSendDialog>;

  expect(dialog.is_open).toBe(true);
  await act(async () => dialog.on_send());
  await vi.waitFor(() => expect(mocks.queue_email).toHaveBeenCalledTimes(1));
  await act(async () => {});

  const email = mocks.queue_email.mock.calls[0][0] as QueuedEmail;
  const ics = new TextDecoder().decode(email.attachments[0].data);
  const message = parse_itip_message(ics);

  if (!message) throw new Error("unreadable invitation");

  return { body: email.body, ics, message };
}

beforeEach(() => {
  for (const mock of [mocks.submit, mocks.queue_email, mocks.on_state]) {
    mock.mockReset();
  }
  mocks.submit.mockResolvedValue({
    ok: true,
    queued: false,
    id_map: {},
    acks: {},
  });
  vi.spyOn(calendar_mutation_queue, "submit").mockImplementation(mocks.submit);
  vi.spyOn(calendar_sync_engine, "ensure_loaded").mockResolvedValue(undefined);
  mocks.queue_email.mockImplementation((email: QueuedEmail) => {
    queueMicrotask(() => email.on_complete());

    return "queued-1";
  });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  set_active_view_zone(null);
  vi.restoreAllMocks();
  if (original_tz === undefined) delete process.env.TZ;
  else process.env.TZ = original_tz;
});

describe("invitation times", () => {
  it.each([
    [
      "UTC",
      "January",
      0,
      "2026-01-15T14:00:00.000Z",
      "2026-01-15T15:00:00.000Z",
    ],
    ["UTC", "July", 6, "2026-07-15T13:00:00.000Z", "2026-07-15T14:00:00.000Z"],
    [
      "Asia/Manila",
      "January",
      0,
      "2026-01-15T14:00:00.000Z",
      "2026-01-15T15:00:00.000Z",
    ],
    [
      "Asia/Manila",
      "July",
      6,
      "2026-07-15T13:00:00.000Z",
      "2026-07-15T14:00:00.000Z",
    ],
  ])(
    "sends the saved instant for a new meeting on a %s device in %s",
    async (device_zone, _label, month, starts_at, ends_at) => {
      await mount(device_zone, NEW_YORK);
      await submit(
        form_draft(new Date(2026, month, 15, 9), new Date(2026, month, 15, 10)),
      );

      expect(saved_events()[0]).toMatchObject({
        starts_at,
        ends_at,
      });

      const { message } = await send_invite();

      expect(message.method).toBe("REQUEST");
      expect(message.event).toMatchObject({ starts_at, ends_at });
      expect(message.uid).toBe(saved_events()[0].uid);
    },
  );

  it("sends the saved instant when the event has its own time zone", async () => {
    await mount("UTC", NEW_YORK);
    await submit(
      form_draft(new Date(2026, 6, 15, 9), new Date(2026, 6, 15, 10), {
        start_time_zone: "Europe/Berlin",
        end_time_zone: "Europe/Berlin",
      }),
    );

    const { ics, message } = await send_invite();

    expect(ics).toContain("DTSTART;TZID=Europe/Berlin:20260715T150000");
    expect(message.event).toMatchObject({
      starts_at: "2026-07-15T13:00:00.000Z",
      ends_at: "2026-07-15T14:00:00.000Z",
    });
  });

  it("sends a new series in the calendar time zone", async () => {
    await mount("UTC", NEW_YORK);
    await submit(
      form_draft(new Date(2026, 0, 15, 9), new Date(2026, 0, 15, 10), {
        recurrence: {
          frequency: "weekly",
          interval: 1,
          count: null,
          until: null,
          by_weekday: [],
        },
      }),
    );

    const { ics } = await send_invite();

    expect(ics).toContain("DTSTART;TZID=America/New_York:20260115T090000");
  });

  it("sends the saved instant after an edit", async () => {
    await mount("Asia/Manila", NEW_YORK);
    await edit(make_event());
    await submit(
      form_draft(new Date(2026, 6, 15, 11), new Date(2026, 6, 15, 12)),
    );

    const { message } = await send_invite();

    expect(message.sequence).toBe(3);
    expect(message.event).toMatchObject({
      starts_at: "2026-07-15T15:00:00.000Z",
      ends_at: "2026-07-15T16:00:00.000Z",
    });
    expect(saved_events()[0]).toMatchObject({
      starts_at: message.event.starts_at,
      ends_at: message.event.ends_at,
    });
  });

  it("sends the saved instant to a guest added later", async () => {
    const event = make_event();

    await mount("Asia/Manila", NEW_YORK);
    await edit(event);
    await submit(
      form_draft(new Date(2026, 6, 15, 9), new Date(2026, 6, 15, 10), {
        attendees: [
          ...event.attendees,
          { ...event.attendees[0], email: "late@example.com" },
        ],
      }),
    );

    const { message } = await send_invite();

    expect(message.sequence).toBe(2);
    expect(message.event).toMatchObject({
      starts_at: event.starts_at,
      ends_at: event.ends_at,
    });
  });

  describe("a later occurrence of a finite series", () => {
    const recurrence: RecurrenceRule = {
      frequency: "weekly",
      interval: 1,
      count: 4,
      until: null,
      by_weekday: [],
      time_zone: NEW_YORK,
    };
    const third_start = "2026-03-16T13:00:00.000Z";

    async function move_third(
      scope: RecurrenceEditScope,
      overrides: Partial<DecryptedCalendarEvent> = {},
    ) {
      const master = make_event({
        starts_at: "2026-03-02T14:00:00.000Z",
        ends_at: "2026-03-02T15:00:00.000Z",
        recurrence,
        ...overrides,
      });

      await mount("Asia/Manila", NEW_YORK);
      store(master);

      const third = expand_events(
        [master],
        new Date("2026-03-01T00:00:00.000Z"),
        new Date("2026-04-30T00:00:00.000Z"),
      )[2];

      expect(third.starts_at).toBe(third_start);
      await edit(third);
      await submit(
        form_draft(new Date(2026, 2, 16, 11), new Date(2026, 2, 16, 12), {
          recurrence,
        }),
      );
      await choose_scope(scope);

      return send_invite();
    }

    it("sends the series start and full count when the whole series moves", async () => {
      const { ics, message } = await move_third("series");
      const [saved] = saved_events();

      expect(ics).toContain("DTSTART;TZID=America/New_York:20260302T110000");
      expect(ics).toContain("DTEND;TZID=America/New_York:20260302T120000");
      expect(ics).toMatch(/RRULE:.*COUNT=4/);
      expect(message.recurrence_id).toBeNull();
      expect(message.uid).toBe("uid-1");
      expect(message.sequence).toBe(3);
      expect(message.event).toMatchObject({
        starts_at: "2026-03-02T16:00:00.000Z",
        ends_at: "2026-03-02T17:00:00.000Z",
      });
      expect(saved).toMatchObject({
        starts_at: message.event.starts_at,
        ends_at: message.event.ends_at,
        recurrence: { count: 4 },
      });
    });

    it("sends the new start and remaining count when following events move", async () => {
      const { ics, message } = await move_third("following");
      const [, saved] = saved_events();

      expect(ics).toContain("DTSTART;TZID=America/New_York:20260316T110000");
      expect(ics).toContain("DTEND;TZID=America/New_York:20260316T120000");
      expect(ics).toMatch(/RRULE:.*COUNT=2/);
      expect(message.recurrence_id).toBeNull();
      expect(message.event).toMatchObject({
        starts_at: "2026-03-16T15:00:00.000Z",
        ends_at: "2026-03-16T16:00:00.000Z",
      });
      expect(saved).toMatchObject({
        starts_at: message.event.starts_at,
        ends_at: message.event.ends_at,
        recurrence: { count: 2 },
      });
    });

    it("names the original instant when one event moves", async () => {
      const { ics, message } = await move_third("single");
      const [, saved] = saved_events();

      expect(ics).not.toMatch(/^RRULE:.*COUNT/m);
      expect(message.recurrence_id).toBe(third_start);
      expect(message.uid).toBe("uid-1");
      expect(message.sequence).toBe(3);
      expect(message.event).toMatchObject({
        starts_at: "2026-03-16T15:00:00.000Z",
        ends_at: "2026-03-16T16:00:00.000Z",
      });
      expect(saved).toMatchObject({
        starts_at: message.event.starts_at,
        ends_at: message.event.ends_at,
        recurrence_id: third_start,
      });
    });

    it("keeps the invitation identity when the series had no guests", async () => {
      const new_uid = vi.spyOn(crypto, "randomUUID");
      const { message } = await move_third("single", {
        attendees: [],
        organizer_email: null,
        uid: null,
      });

      expect(message.uid).toBe(
        `${new_uid.mock.results[0].value}@aster.calendar`,
      );
      expect(message.organizer?.email).toBe(HOST);
    });

    it("names the original instant when the series itself is opened", async () => {
      await mount("UTC", NEW_YORK);
      await edit(make_event({ recurrence }));
      await submit(
        form_draft(new Date(2026, 6, 15, 11), new Date(2026, 6, 15, 12), {
          recurrence,
        }),
      );
      await choose_scope("single");

      const { message } = await send_invite();

      expect(message.recurrence_id).toBe("2026-07-15T13:00:00.000Z");
      expect(message.event.starts_at).toBe("2026-07-15T15:00:00.000Z");
    });
  });

  it("cancels at the saved instant", async () => {
    const event = make_event();

    store(event);
    await mount("Asia/Manila", NEW_YORK);
    await act(async () =>
      current_state().set_event_to_delete(shift_event_to_view(event)),
    );
    await act(async () =>
      (mocks.confirm as { on_confirm: () => void }).on_confirm(),
    );

    const { message } = await send_invite();

    expect(message.method).toBe("CANCEL");
    expect(message.event).toMatchObject({
      starts_at: event.starts_at,
      ends_at: event.ends_at,
    });
  });

  it("keeps the calendar day of an all-day meeting", async () => {
    await mount("Asia/Manila", NEW_YORK);
    await submit(
      form_draft(
        new Date(2026, 6, 15),
        new Date(2026, 6, 15, 23, 59, 59, 999),
        { is_all_day: true },
      ),
    );

    const { ics } = await send_invite();

    expect(ics).toContain("DTSTART;VALUE=DATE:20260715");
    expect(ics).toContain("DTEND;VALUE=DATE:20260716");
  });

  it.each([NEW_YORK, ""])(
    "leaves times alone when the calendar zone is %j on a New York device",
    async (calendar_zone) => {
      await mount(NEW_YORK, calendar_zone);
      await submit(
        form_draft(new Date(2026, 6, 15, 9), new Date(2026, 6, 15, 10)),
      );

      const { message } = await send_invite();

      expect(message.event).toMatchObject({
        starts_at: "2026-07-15T13:00:00.000Z",
        ends_at: "2026-07-15T14:00:00.000Z",
      });
    },
  );
});
