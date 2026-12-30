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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface ServerRow {
  id: string;
  calendar_id: string;
  encrypted_blob: string;
  blob_nonce: string;
  created_at: string;
  updated_at: string;
  version: number;
  deleted: boolean;
}

interface ServerCalendar {
  id: string;
  encrypted_blob: string;
  blob_nonce: string;
  is_default: boolean;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
  version: number;
}

const server = vi.hoisted(() => ({
  events: new Map<string, ServerRow>(),
  calendars: new Map<string, ServerCalendar>(),
  clock_ms: Date.UTC(2026, 4, 1),
}));

function next_stamp(): string {
  server.clock_ms += 1000;

  return new Date(server.clock_ms).toISOString();
}

function ok<T>(data: T) {
  return { data, error: null, status: 200 };
}

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: async (path: string) => {
      const [route] = path.split("?");

      if (route === "/calendar/v1/calendars") {
        const calendars = [...server.calendars.values()];

        return ok({
          calendars,
          total: calendars.length,
          server_time: next_stamp(),
          has_more: false,
        });
      }

      if (route === "/calendar/v1/events") {
        const events = [...server.events.values()].filter(
          (row) => !row.deleted,
        );

        return ok({
          events,
          total: events.length,
          server_time: next_stamp(),
          has_more: false,
        });
      }

      return ok({});
    },
    post: async (path: string, body: Record<string, unknown>) => {
      if (path === "/calendar/v1/calendars") {
        const id = String(body.id);
        const at = next_stamp();

        server.calendars.set(id, {
          id,
          encrypted_blob: String(body.encrypted_blob),
          blob_nonce: String(body.blob_nonce),
          is_default: body.is_default === true,
          is_visible: true,
          created_at: at,
          updated_at: at,
          version: 1,
        });

        return ok({ id, success: true, updated_at: at, version: 1 });
      }

      if (path === "/calendar/v1/events/batch") {
        const operations = body.operations as Array<{
          op: string;
          id?: string;
          event_id?: string;
          client_ref?: string;
          calendar_id?: string;
          encrypted_blob?: string;
          blob_nonce?: string;
        }>;
        const results = operations.map((operation) => {
          const at = next_stamp();

          if (operation.op === "delete" && operation.event_id) {
            const existing = server.events.get(operation.event_id);

            if (existing) {
              existing.deleted = true;
              existing.updated_at = at;
              existing.version += 1;
            }

            return { event_id: operation.event_id, updated_at: at, version: 2 };
          }

          if (operation.op === "update" && operation.event_id) {
            const existing = server.events.get(operation.event_id);
            const version = (existing?.version ?? 1) + 1;

            server.events.set(operation.event_id, {
              id: operation.event_id,
              calendar_id:
                operation.calendar_id ?? existing?.calendar_id ?? "cal-1",
              encrypted_blob: operation.encrypted_blob ?? "",
              blob_nonce: operation.blob_nonce ?? "",
              created_at: existing?.created_at ?? at,
              updated_at: at,
              version,
              deleted: false,
            });

            return { event_id: operation.event_id, updated_at: at, version };
          }

          const id = operation.id ?? crypto.randomUUID();

          server.events.set(id, {
            id,
            calendar_id: operation.calendar_id ?? "cal-1",
            encrypted_blob: operation.encrypted_blob ?? "",
            blob_nonce: operation.blob_nonce ?? "",
            created_at: at,
            updated_at: at,
            version: 1,
            deleted: false,
          });

          return {
            client_ref: operation.client_ref,
            event_id: id,
            updated_at: at,
            version: 1,
          };
        });

        return ok({ results });
      }

      return ok({});
    },
    put: async () => ok({}),
    patch: async () => ok({}),
    delete: async () => ok({}),
  },
}));

vi.mock("@/services/calendar/identity_guard", () => ({
  confirm_calendar_identity: async () => true,
  reset_calendar_identity: () => undefined,
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: () => "acct-preview",
}));

vi.mock("@/services/api/sessions", () => ({
  list_sessions: async () => ({ data: { current_session_id: "sess-own" } }),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => ({ identity_key: "test-identity" }),
  get_passphrase_from_memory: () => null,
  on_keys_ready: () => () => undefined,
  wait_for_account_key_load: async () => undefined,
}));

vi.mock("@/services/calendar/calendar_crypto", () => ({
  CALENDAR_BLOB_FORMAT_V1: 1,
  CALENDAR_BLOB_FORMAT_V2: 2,
  CALENDAR_BLOB_FORMAT_V3: 3,
  calendar_v3_floor: () => false,
  set_calendar_write_account: () => undefined,
  calendar_write_key: async () => null,
  encrypt_calendar_payload: async (payload: unknown) => ({
    ciphertext: JSON.stringify(payload),
    nonce: "nonce",
    format: 2,
    bound: true,
  }),
  decrypt_calendar_payload: async (record: { ciphertext: string }) => ({
    payload: JSON.parse(record.ciphertext),
    format: 2,
    bound: true,
  }),
}));

const { import_entries, read_import_preview } =
  await import("@/services/calendar/ics_import");
const { list_calendars, reset_calendar_seeding, trash_event } =
  await import("@/services/api/calendar");
const { calendar_sync_engine } =
  await import("@/services/calendar/sync_engine");
const { calendar_mutation_queue } =
  await import("@/services/calendar/mutation_queue");
const { MemorySyncStore, set_sync_store_adapter } =
  await import("@/services/calendar/sync_store");

function ics_file(events: string[], name = "import.ics"): File {
  const text = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aster//Test//EN",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");

  return new File([text], name, { type: "text/calendar" });
}

function vevent(lines: string[]): string {
  return ["BEGIN:VEVENT", ...lines, "END:VEVENT"].join("\r\n");
}

async function default_calendar_id(): Promise<string> {
  const listed = await list_calendars();
  const target = listed.data.find((calendar) => calendar.is_default);

  if (!target) {
    throw new Error("missing default calendar");
  }

  return target.id;
}

beforeEach(() => {
  server.events.clear();
  server.calendars.clear();
  server.clock_ms = Date.UTC(2026, 4, 1);
  reset_calendar_seeding();
  set_sync_store_adapter(new MemorySyncStore());
  calendar_mutation_queue.reset();
  calendar_sync_engine.reset();
});

afterEach(() => {
  calendar_mutation_queue.reset();
  calendar_sync_engine.reset();
  set_sync_store_adapter(null);
});

describe("read_import_preview deduplication", () => {
  it("recognizes a reimported recurring series whose first date is excluded via EXDATE", async () => {
    const calendar_id = await default_calendar_id();
    const file = ics_file([
      vevent([
        "UID:exdate-series@example.com",
        "SUMMARY:Excluded First Weekly",
        "DTSTART:20260504T090000Z",
        "DTEND:20260504T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=4",
        "EXDATE:20260504T090000Z",
      ]),
    ]);

    const first = await read_import_preview([file]);

    expect(first.parsed).toHaveLength(1);
    expect(first.existing_count).toBe(0);
    expect(first.new_entries).toHaveLength(1);

    await import_entries(first.new_entries, calendar_id);

    const second = await read_import_preview([file]);

    expect(second.parsed).toHaveLength(1);
    expect(second.existing_count).toBe(1);
    expect(second.new_entries).toHaveLength(0);
  });

  it("dedupes both an EXDATE series and a control recurring series together with single events", async () => {
    const calendar_id = await default_calendar_id();
    const initial_file = ics_file([
      vevent([
        "UID:exdate-weekly@example.com",
        "SUMMARY:EXDATE Weekly",
        "DTSTART:20260504T090000Z",
        "DTEND:20260504T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=4",
        "EXDATE:20260504T090000Z",
      ]),
      vevent([
        "UID:control-weekly@example.com",
        "SUMMARY:Control Weekly",
        "DTSTART:20260504T110000Z",
        "DTEND:20260504T120000Z",
        "RRULE:FREQ=WEEKLY;COUNT=4",
      ]),
      vevent([
        "UID:single-existing@example.com",
        "SUMMARY:Existing Single",
        "DTSTART:20260505T130000Z",
        "DTEND:20260505T140000Z",
      ]),
    ]);

    const first = await read_import_preview([initial_file]);

    expect(first.existing_count).toBe(0);
    expect(first.new_entries).toHaveLength(3);

    await import_entries(first.new_entries, calendar_id);

    const followup_file = ics_file([
      vevent([
        "UID:exdate-weekly@example.com",
        "SUMMARY:EXDATE Weekly",
        "DTSTART:20260504T090000Z",
        "DTEND:20260504T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=4",
        "EXDATE:20260504T090000Z",
      ]),
      vevent([
        "UID:control-weekly@example.com",
        "SUMMARY:Control Weekly",
        "DTSTART:20260504T110000Z",
        "DTEND:20260504T120000Z",
        "RRULE:FREQ=WEEKLY;COUNT=4",
      ]),
      vevent([
        "UID:single-existing@example.com",
        "SUMMARY:Existing Single",
        "DTSTART:20260505T130000Z",
        "DTEND:20260505T140000Z",
      ]),
      vevent([
        "UID:single-new@example.com",
        "SUMMARY:Brand New Single",
        "DTSTART:20260506T150000Z",
        "DTEND:20260506T160000Z",
      ]),
    ]);

    const second = await read_import_preview([followup_file]);

    expect(second.parsed).toHaveLength(4);
    expect(second.existing_count).toBe(3);
    expect(second.new_entries.map((entry) => entry.uid)).toEqual([
      "single-new@example.com",
    ]);
  });

  it("dedupes detached RECURRENCE-ID overrides by (uid, recurrence_id) without false positives or negatives", async () => {
    const calendar_id = await default_calendar_id();
    const master_vevent = vevent([
      "UID:override-series@example.com",
      "SUMMARY:Weekly Sync",
      "DTSTART:20260504T090000Z",
      "DTEND:20260504T100000Z",
      "RRULE:FREQ=WEEKLY;COUNT=5",
    ]);
    const first_date_override = vevent([
      "UID:override-series@example.com",
      "RECURRENCE-ID:20260504T090000Z",
      "SUMMARY:Weekly Sync (Moved First)",
      "DTSTART:20260505T140000Z",
      "DTEND:20260505T150000Z",
    ]);
    const second_date_override = vevent([
      "UID:override-series@example.com",
      "RECURRENCE-ID:20260511T090000Z",
      "SUMMARY:Weekly Sync (Moved Second)",
      "DTSTART:20260512T160000Z",
      "DTEND:20260512T170000Z",
    ]);

    const with_first_override = ics_file([master_vevent, first_date_override]);
    const first = await read_import_preview([with_first_override]);

    expect(first.parsed).toHaveLength(2);
    expect(first.existing_count).toBe(0);
    expect(first.new_entries).toHaveLength(2);

    await import_entries(first.new_entries, calendar_id);

    const reimport_same = await read_import_preview([with_first_override]);

    expect(reimport_same.parsed).toHaveLength(2);
    expect(reimport_same.existing_count).toBe(2);
    expect(reimport_same.new_entries).toHaveLength(0);

    const with_second_override = ics_file([
      master_vevent,
      first_date_override,
      second_date_override,
    ]);
    const incremental = await read_import_preview([with_second_override]);

    expect(incremental.parsed).toHaveLength(3);
    expect(incremental.existing_count).toBe(2);
    expect(incremental.new_entries).toHaveLength(1);
    expect(incremental.new_entries[0]).toMatchObject({
      uid: "override-series@example.com",
      recurrence_id: "2026-05-11T09:00:00.000Z",
      title: "Weekly Sync (Moved Second)",
    });

    await import_entries(incremental.new_entries, calendar_id);

    const reimport_all = await read_import_preview([with_second_override]);

    expect(reimport_all.parsed).toHaveLength(3);
    expect(reimport_all.existing_count).toBe(3);
    expect(reimport_all.new_entries).toHaveLength(0);
  });

  it("allows reimporting an event that was moved to trash", async () => {
    const calendar_id = await default_calendar_id();
    const file = ics_file([
      vevent([
        "UID:trashed-series@example.com",
        "SUMMARY:Trashed Weekly",
        "DTSTART:20260504T090000Z",
        "DTEND:20260504T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=3",
        "EXDATE:20260504T090000Z",
      ]),
    ]);

    const first = await read_import_preview([file]);
    const [created_id] = await import_entries(first.new_entries, calendar_id);

    await trash_event(created_id);

    const after_trash = await read_import_preview([file]);

    expect(after_trash.existing_count).toBe(0);
    expect(after_trash.new_entries).toHaveLength(1);
  });

  it("does not cross-match a detached override against its missing master", async () => {
    const calendar_id = await default_calendar_id();
    const master_vevent = vevent([
      "UID:detached-only@example.com",
      "SUMMARY:Weekly Review",
      "DTSTART:20260504T090000Z",
      "DTEND:20260504T100000Z",
      "RRULE:FREQ=WEEKLY;COUNT=4",
      "EXDATE:20260504T090000Z",
    ]);
    const override_vevent = vevent([
      "UID:detached-only@example.com",
      "RECURRENCE-ID:20260511T090000Z",
      "SUMMARY:Weekly Review (Rescheduled)",
      "DTSTART:20260512T150000Z",
      "DTEND:20260512T160000Z",
    ]);

    const override_only = await read_import_preview([
      ics_file([override_vevent]),
    ]);

    await import_entries(override_only.new_entries, calendar_id);

    const combined = await read_import_preview([
      ics_file([master_vevent, override_vevent]),
    ]);

    expect(combined.parsed).toHaveLength(2);
    expect(combined.existing_count).toBe(1);
    expect(combined.new_entries).toHaveLength(1);
    expect(combined.new_entries[0]).toMatchObject({
      uid: "detached-only@example.com",
      recurrence_id: null,
    });
  });

  it("matches an existing master even when its saved date falls outside the imported file span", async () => {
    const calendar_id = await default_calendar_id();
    const earlier_file = ics_file([
      vevent([
        "UID:shifted-series@example.com",
        "SUMMARY:Shifted Series",
        "DTSTART:20260504T090000Z",
        "DTEND:20260504T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=3",
        "EXDATE:20260504T090000Z",
      ]),
    ]);
    const first = await read_import_preview([earlier_file]);

    await import_entries(first.new_entries, calendar_id);

    const later_span_file = ics_file([
      vevent([
        "UID:shifted-series@example.com",
        "SUMMARY:Shifted Series",
        "DTSTART:20260601T090000Z",
        "DTEND:20260601T100000Z",
        "RRULE:FREQ=WEEKLY;COUNT=3",
        "EXDATE:20260601T090000Z",
      ]),
    ]);
    const second = await read_import_preview([later_span_file]);

    expect(second.parsed).toHaveLength(1);
    expect(second.existing_count).toBe(1);
    expect(second.new_entries).toHaveLength(0);
  });
});
