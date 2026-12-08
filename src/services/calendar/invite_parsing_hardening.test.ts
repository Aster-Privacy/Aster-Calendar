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

import { find_ics_blocks } from "@/services/calendar/ics_blocks";
import { export_uid, parse_ics_events } from "@/services/calendar/ics_file";
import { decide_rsvp_reply } from "@/services/calendar/invite_mail";
import { parse_itip_message } from "@/services/calendar/itip";
import { sanitize_calendar_email } from "@/services/calendar/sanitize";

const CRLF = String.fromCharCode(13, 10);
const CR = String.fromCharCode(13);

function request_with(lines: string[], separator = CRLF): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    "UID:hardening-1@example.com",
    "DTSTAMP:20261010T090000Z",
    "DTSTART:20261012T090000Z",
    "DTEND:20261012T100000Z",
    "SUMMARY:Planning",
    ...lines,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join(separator);
}

describe("one organizer parser", () => {
  it("reads the organizer the same way as the event import", () => {
    const text = request_with([
      "ORGANIZER;CN=Doe\\, Pat:mailto:pat@example.com",
    ]);
    const message = parse_itip_message(text);
    const imported = parse_ics_events(text)[0].attendees.find(
      (attendee) => attendee.is_organizer,
    );

    expect(message?.organizer).toEqual({ ...imported, response: "accepted" });
    expect(message?.organizer?.display_name).toBe("Doe, Pat");
  });
});

describe("line starts", () => {
  it("treats a bare carriage return as a line start", () => {
    const message = parse_itip_message(
      request_with([
        `ATTENDEE:mailto:guest@example.com${CR}ORGANIZER:mailto:host@example.com`,
      ]),
    );

    expect(message?.organizer?.email).toBe("host@example.com");
  });

  it("does not start a line at a unicode line or paragraph separator", () => {
    const message = parse_itip_message(
      request_with([
        "ORGANIZER:mailto:host@example.com",
        "COMMENT:note\u2028ORGANIZER:mailto:evil@example.com",
        "X-NOTE:note\u2029ATTENDEE;ROLE=CHAIR:mailto:evil@example.com",
      ]),
    );

    expect(message?.organizer?.email).toBe("host@example.com");
    expect(message?.attendees).toEqual([]);
  });

  it("unfolds a line continued after a bare carriage return", () => {
    const event = parse_ics_events(
      request_with([`DESCRIPTION:Plan${CR} ning`]),
    )[0];

    expect(event.description).toBe("Planning");
  });
});

describe("chair attendees", () => {
  it("does not treat a chair attendee as the organizer", () => {
    const message = parse_itip_message(
      request_with(["ATTENDEE;ROLE=CHAIR:mailto:chair@example.com"]),
    );

    expect(message?.organizer).toBeNull();
    expect(
      parse_ics_events(
        request_with(["ATTENDEE;ROLE=CHAIR:mailto:chair@example.com"]),
      )[0].attendees[0].is_organizer,
    ).toBe(false);
    expect(
      decide_rsvp_reply(message?.organizer?.email, "chair@example.com").kind,
    ).toBe("none");
  });
});

describe("organizer listed as an attendee first", () => {
  it("keeps the organizer flag on the existing entry", () => {
    const text = request_with([
      "ATTENDEE;PARTSTAT=ACCEPTED:mailto:host@example.com",
      "ATTENDEE:mailto:guest@example.com",
      "ORGANIZER;CN=Host:mailto:host@example.com",
    ]);
    const attendees = parse_ics_events(text)[0].attendees;

    expect(attendees).toHaveLength(2);
    expect(attendees[0]).toMatchObject({
      email: "host@example.com",
      is_organizer: true,
    });
    expect(parse_itip_message(text)?.organizer?.email).toBe("host@example.com");
  });
});

describe("address hygiene", () => {
  it("rejects addresses with quotes, brackets, colons, or control characters", () => {
    expect(sanitize_calendar_email('"pat"@example.com')).toBe("");
    expect(sanitize_calendar_email("pat<x@example.com")).toBe("");
    expect(sanitize_calendar_email("pat>x@example.com")).toBe("");
    expect(sanitize_calendar_email("pat:x@example.com")).toBe("");
    expect(sanitize_calendar_email("pat\u0001x@example.com")).toBe("");
    expect(sanitize_calendar_email("pat@exa\u0000mple.com")).toBe("");
    expect(sanitize_calendar_email("mailto:pat@example.com")).toBe(
      "pat@example.com",
    );
  });

  it("normalizes an internationalized domain", () => {
    expect(sanitize_calendar_email("pat@b\u00fccher.example")).toBe(
      "pat@xn--bcher-kva.example",
    );
    expect(sanitize_calendar_email("pat@bu\u0308cher.example")).toBe(
      "pat@xn--bcher-kva.example",
    );
  });

  it("strips every control character from an exported uid", () => {
    const uid = export_uid({
      id: "evt-1",
      uid: "abc\u0000def\u0085ghi\u2028jkl\u0007",
    } as DecryptedCalendarEvent);

    expect(uid).toBe("abcdefghijkl");
  });

  it("decodes caret escapes in a display name", () => {
    const message = parse_itip_message(
      request_with([
        "ORGANIZER;CN=\"Pat ^'The Boss^' ^^\":mailto:pat@example.com",
      ]),
    );

    expect(message?.organizer?.display_name).toBe('Pat "The Boss" ^');
  });

  it("keeps a nested component inside its parent block", () => {
    const text = [
      "BEGIN:VEVENT",
      "UID:outer",
      "BEGIN:VEVENT",
      "UID:inner",
      "ORGANIZER:mailto:evil@example.com",
      "END:VEVENT",
      "SUMMARY:Outer",
      "END:VEVENT",
    ].join(CRLF);
    const blocks = find_ics_blocks(text, "VEVENT", 10);

    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toContain("SUMMARY:Outer");

    const message = parse_itip_message(
      request_with([
        "ORGANIZER:mailto:host@example.com",
        "BEGIN:VEVENT",
        "UID:inner",
        "ORGANIZER:mailto:evil@example.com",
        "END:VEVENT",
        "SUMMARY:Outer",
      ]),
    );

    expect(message?.uid).toBe("hardening-1@example.com");
    expect(message?.event.title).toBe("Outer");
    expect(message?.organizer?.email).toBe("host@example.com");
  });
});
