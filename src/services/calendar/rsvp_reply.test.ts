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
import type { ReplyIdentity } from "@/services/calendar/invite_sender";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/lib/i18n/translations/en";

interface QueuedEmail {
  to: string[];
  subject: string;
  on_complete: () => void;
}

const queue_email = vi.fn();
const get_preferences = vi.fn();

vi.mock("@/services/send_queue", () => ({
  queue_email: (...args: unknown[]) => queue_email(...args),
}));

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
  get_preferences: (...args: unknown[]) => get_preferences(...args),
}));

vi.mock("@/services/crypto/hosted_contact_route", () => ({
  external_route_status: async () => "open",
  has_open_route: () => false,
}));

vi.mock("@/services/account_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_current_account_id: async () => "acct-1",
}));

const { decide_rsvp_reply } = await import("@/services/calendar/invite_mail");
const rsvp_reply_module = await import("@/services/calendar/rsvp_reply");
const { build_rsvp_reply_request, deliver_rsvp_reply } = rsvp_reply_module;
const { parse_ics_events } = await import("@/services/calendar/ics_file");
const { event_organizer_email } = await import("@/services/calendar/itip");

const t = (key: string, params: Record<string, string | number> = {}) =>
  `${key}${Object.keys(params).length > 0 ? ` ${JSON.stringify(params)}` : ""}`;

const IDENTITY: ReplyIdentity = {
  attendee_email: "me@astermail.org",
  reply_email: "me@astermail.org",
  display_name: "Me",
  sender: null,
  resolved: true,
};

function make_event(
  overrides: Partial<DecryptedCalendarEvent> = {},
): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Planning",
    description: "",
    location: "",
    starts_at: "2026-03-04T09:00:00.000Z",
    ends_at: "2026-03-04T09:30:00.000Z",
    is_all_day: false,
    status: "confirmed",
    attendees: [
      {
        email: "host@example.com",
        display_name: "Host",
        response: "accepted",
        is_organizer: true,
      },
      {
        email: IDENTITY.attendee_email,
        display_name: null,
        response: "accepted",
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
    created_at: "2026-03-01T00:00:00.000Z",
    updated_at: "2026-03-01T00:00:00.000Z",
    uid: "uid-1",
    sequence: 1,
    organizer_email: "host@example.com",
    ...overrides,
  };
}

function request(
  event: DecryptedCalendarEvent,
  overrides: Partial<Parameters<typeof deliver_rsvp_reply>[0]> = {},
): Parameters<typeof deliver_rsvp_reply>[0] {
  return {
    event,
    organizer_email: event_organizer_email(event) ?? "",
    identity: IDENTITY,
    response: "accepted",
    authenticated_sender: null,
    confirmed_organizer: false,
    t,
    language: "en-US",
    ...overrides,
  };
}

beforeEach(() => {
  queue_email.mockReset();
  queue_email.mockImplementation((email: QueuedEmail) => {
    queueMicrotask(() => email.on_complete());

    return "queued-1";
  });
  get_preferences.mockReset();
  get_preferences.mockResolvedValue({
    data: { require_encryption: false },
    loaded_from_server: true,
  });
});

describe("decide_rsvp_reply", () => {
  it("sends when the organizer matches the authenticated sender", () => {
    expect(decide_rsvp_reply("Host@Example.com", "host@example.com")).toEqual({
      kind: "send",
      to: "Host@Example.com",
    });
  });

  it("asks for confirmation when nothing verifies the organizer", () => {
    expect(decide_rsvp_reply("host@example.com", null)).toEqual({
      kind: "confirm",
      organizer: "host@example.com",
    });
    expect(decide_rsvp_reply("host@example.com", null, true)).toEqual({
      kind: "send",
      to: "host@example.com",
    });
    expect(decide_rsvp_reply("", null)).toEqual({ kind: "none" });
  });
});

describe("deliver_rsvp_reply", () => {
  it("sends directly to a verified organizer", async () => {
    const outcome = await deliver_rsvp_reply(
      request(make_event(), { authenticated_sender: "host@example.com" }),
    );

    expect(outcome).toBe("sent");
    expect(queue_email).toHaveBeenCalledTimes(1);
    expect((queue_email.mock.calls[0][0] as QueuedEmail).to).toEqual([
      "host@example.com",
    ]);
  });

  it("does not send to an unverified organizer without confirmation", async () => {
    const event = make_event();
    const outcome = await deliver_rsvp_reply(request(event));

    expect(outcome).toBe("needs_confirmation");
    expect(queue_email).not.toHaveBeenCalled();

    const confirmed = await deliver_rsvp_reply(
      request(event, { confirmed_organizer: true }),
    );

    expect(confirmed).toBe("sent");
    expect((queue_email.mock.calls[0][0] as QueuedEmail).to).toEqual([
      "host@example.com",
    ]);
  });

  it("does not reply to an imported ROLE=CHAIR attendee", async () => {
    const [imported] = parse_ics_events(
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        "UID:chair-1",
        "DTSTART:20260304T090000Z",
        "DTEND:20260304T093000Z",
        "SUMMARY:Imported",
        "ATTENDEE;ROLE=CHAIR;CN=Chair:mailto:victim@example.com",
        "ATTENDEE;PARTSTAT=NEEDS-ACTION:mailto:me@astermail.org",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n"),
    );

    expect(imported).toBeDefined();

    const event = make_event({
      title: imported.title,
      attendees: imported.attendees,
      organizer_email: null,
      uid: imported.uid,
    });

    expect(event_organizer_email(event)).toBeNull();

    const outcome = await deliver_rsvp_reply(request(event));

    expect(outcome).toBe("failed");
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("strips control characters from the reply subject", async () => {
    await deliver_rsvp_reply(
      request(make_event({ title: "Plan\u0007‮\r\nBcc: x@y.z" }), {
        confirmed_organizer: true,
      }),
    );

    const subject = (queue_email.mock.calls[0][0] as QueuedEmail).subject;

    expect(subject).not.toMatch(/[\u0000-\u001f\u007f‮]/);
    expect(subject).toContain("Plan Bcc: x@y.z");
  });
});

describe("a confirmed reply while the encryption setting cannot be read", () => {
  const failed_loads: [string, () => void][] = [
    [
      "the request fails",
      () => get_preferences.mockRejectedValue(new Error("offline")),
    ],
    [
      "only defaults are available",
      () =>
        get_preferences.mockResolvedValue({
          data: { require_encryption: false },
          loaded_from_server: false,
        }),
    ],
  ];

  it.each(failed_loads)(
    "names the encryption setting and sends nothing when %s",
    async (_name, fail_load) => {
      fail_load();

      const event = make_event();

      expect(await deliver_rsvp_reply(request(event))).toBe(
        "needs_confirmation",
      );

      const outcome = await deliver_rsvp_reply(
        request(event, { confirmed_organizer: true }),
      );

      expect(outcome).toBe("errors.encryption_setting_load_failed");
      expect(queue_email).not.toHaveBeenCalled();
      expect(rsvp_reply_module.rsvp_outcome_message(outcome)).toBe(
        "errors.encryption_setting_load_failed",
      );
      expect(rsvp_reply_module.rsvp_outcome_tone(outcome)).toBe("error");
      expect(en.errors.encryption_setting_load_failed).toBeTruthy();
    },
  );
});

describe("repeat replies to an unverified organizer", () => {
  it("asks again after an earlier reply to the same organizer was confirmed", async () => {
    const event = make_event();
    const first = build_rsvp_reply_request({
      event,
      organizer_email: "host@example.com",
      identity: IDENTITY,
      response: "accepted",
      t,
      language: "en-US",
    });

    expect(first.confirmed_organizer).toBe(false);
    expect(await deliver_rsvp_reply(first)).toBe("needs_confirmation");
    expect(
      await deliver_rsvp_reply({ ...first, confirmed_organizer: true }),
    ).toBe("sent");

    queue_email.mockClear();

    const second = build_rsvp_reply_request({
      event,
      organizer_email: " Host@Example.com ",
      identity: IDENTITY,
      response: "declined",
      t,
      language: "en-US",
    });

    expect(second).toMatchObject({
      authenticated_sender: null,
      confirmed_organizer: false,
    });
    expect(await deliver_rsvp_reply(second)).toBe("needs_confirmation");
    expect(queue_email).not.toHaveBeenCalled();
    expect(rsvp_reply_module).not.toHaveProperty("rsvp_confirmation_key");
  });
});

describe("rsvp outcome toast", () => {
  it("treats a canceled downgrade as neutral, not as a failure", () => {
    expect(rsvp_reply_module.rsvp_outcome_message("declined")).toBe(
      "calendar.invite_reply_not_sent_toast",
    );
    expect(rsvp_reply_module.rsvp_outcome_tone("declined")).toBe("info");
  });

  it("keeps real failures and blocks as errors", () => {
    expect(rsvp_reply_module.rsvp_outcome_message("failed")).toBe(
      "calendar.invite_card_reply_send_failed",
    );
    expect(rsvp_reply_module.rsvp_outcome_tone("failed")).toBe("error");
    expect(
      rsvp_reply_module.rsvp_outcome_message("errors.recipient_key_untrusted"),
    ).toBe("errors.recipient_key_untrusted");
    expect(
      rsvp_reply_module.rsvp_outcome_tone("errors.recipient_key_untrusted"),
    ).toBe("error");
    expect(rsvp_reply_module.rsvp_outcome_tone("sent")).toBe("success");
  });
});
