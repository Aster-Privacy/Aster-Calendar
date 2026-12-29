// @vitest-environment jsdom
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

import {
  clear_csrf_cache,
  get_csrf_token_from_cookie,
} from "@/services/api/csrf";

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
  clock_ms: 0,
  legacy_cap: 2000,
  page_cap: 500,
  requests: [] as string[],
}));

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

function tick(): string {
  server.clock_ms += 7;

  return iso(server.clock_ms);
}

function ok<T>(data: T) {
  return { data, error: null, status: 200 };
}

function bad_request(code: string) {
  return { data: null, error: code, code, status: 400 };
}

function live_events(include_deleted: boolean): ServerRow[] {
  return [...server.events.values()].filter(
    (row) => include_deleted || !row.deleted,
  );
}

function sorted_by_stamp(rows: ServerRow[]): ServerRow[] {
  return rows.sort((left, right) =>
    left.updated_at === right.updated_at
      ? left.id.localeCompare(right.id)
      : left.updated_at.localeCompare(right.updated_at),
  );
}

function server_time(): string {
  return iso(server.clock_ms - 120_000);
}

function handle_events_get(query: URLSearchParams) {
  const limit = query.get("limit");
  const since = query.get("since");

  if (since !== null) {
    if (limit !== null || query.has("cursor")) {
      return bad_request("INVALID_PARAMS");
    }
    const since_id = query.get("since_id") ?? "￿";
    const include_deleted = query.get("include_deleted") === "true";
    const rows = sorted_by_stamp(live_events(include_deleted)).filter(
      (row) =>
        row.updated_at > since ||
        (row.updated_at === since && row.id > since_id),
    );

    return ok({
      events: rows,
      total: rows.length,
      server_time: server_time(),
      has_more: false,
    });
  }

  if (limit !== null) {
    const size = Number(limit);

    if (!Number.isInteger(size) || size < 1 || size > server.page_cap) {
      return bad_request("INVALID_LIMIT");
    }
    const cursor = query.get("cursor");
    const ordered = live_events(false)
      .filter((row) => cursor === null || row.id > cursor)
      .sort((left, right) => left.id.localeCompare(right.id));
    const page = ordered.slice(0, size);
    const has_more = ordered.length > size;

    return ok({
      events: page,
      total: cursor === null ? live_events(false).length : undefined,
      server_time: server_time(),
      has_more,
      next_cursor: has_more ? page[page.length - 1].id : undefined,
    });
  }

  const rows = live_events(false);

  if (rows.length > server.legacy_cap) {
    return bad_request("PAGINATION_REQUIRED");
  }

  return ok({
    events: rows,
    total: rows.length,
    server_time: server_time(),
    has_more: false,
  });
}

function handle_calendars_get() {
  const calendars = [...server.calendars.values()];

  return ok({
    calendars,
    total: calendars.length,
    server_time: server_time(),
    has_more: false,
  });
}

function api_get(path: string) {
  server.requests.push(`GET ${path}`);
  const [route, raw_query] = path.split("?");
  const query = new URLSearchParams(raw_query ?? "");

  if (route === "/calendar/v1/events") return handle_events_get(query);
  if (route === "/calendar/v1/calendars") return handle_calendars_get();

  return ok({});
}

interface BatchOperation {
  op: string;
  id?: string;
  client_ref?: string;
  calendar_id: string;
  encrypted_blob: string;
  blob_nonce: string;
}

function api_post(path: string, body: Record<string, unknown>) {
  server.requests.push(`POST ${path}`);
  if (!get_csrf_token_from_cookie()) {
    return {
      data: null,
      error: "CSRF token required",
      server_code: "CSRF_INVALID",
      status: 403,
    };
  }
  if (path === "/calendar/v1/calendars") {
    const id = String(body.id);
    const at = tick();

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
    const operations = body.operations as BatchOperation[];

    if (operations.length > 50) return bad_request("TOO_MANY_OPERATIONS");
    const results = operations.map((operation) => {
      if (!server.calendars.has(operation.calendar_id)) {
        throw new Error(`unknown calendar ${operation.calendar_id}`);
      }
      const id = operation.id ?? crypto.randomUUID();
      const at = tick();

      server.events.set(id, {
        id,
        calendar_id: operation.calendar_id,
        encrypted_blob: operation.encrypted_blob,
        blob_nonce: operation.blob_nonce,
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
}

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: async (path: string) => api_get(path),
    post: async (path: string, body: Record<string, unknown>) =>
      api_post(path, body),
    put: async () => ok({}),
    patch: async () => ok({}),
    delete: async () => ok({}),
    get_cached_user_info: () => null,
    get_expected_user_id: () => null,
    set_dev_token: () => undefined,
    set_session_renewer: () => undefined,
  },
}));

vi.mock("@/services/calendar/identity_guard", () => ({
  confirm_calendar_identity: async () => true,
  reset_calendar_identity: () => undefined,
}));

vi.mock("@/contexts/auth/vault_decryption", () => ({
  decrypt_vault_with_lock: async () => null,
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: () => "acct-1",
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

const crypto_state = vi.hoisted(() => ({ poisoned: new Set<string>() }));

vi.mock("@/services/calendar/calendar_crypto", () => ({
  CALENDAR_BLOB_FORMAT_V1: 1,
  CALENDAR_BLOB_FORMAT_V2: 2,
  CALENDAR_BLOB_FORMAT_V3: 3,
  calendar_v3_floor: () => false,
  set_calendar_write_account: () => undefined,
  calendar_write_key: async () => null,
  encrypt_calendar_payload: async (
    payload: unknown,
    _vault: unknown,
    binding: { calendar_id?: string; event_id?: string },
  ) => ({
    ciphertext: JSON.stringify({ binding, payload }),
    nonce: "nonce",
    format: 2,
    bound: true,
  }),
  decrypt_calendar_payload: async (
    record: { ciphertext: string },
    _vault: unknown,
    binding: { calendar_id?: string; event_id?: string },
  ) => {
    const sealed = JSON.parse(record.ciphertext);

    if (
      sealed.binding.calendar_id !== binding.calendar_id ||
      (sealed.binding.event_id ?? null) !== (binding.event_id ?? null)
    ) {
      throw new Error("binding mismatch");
    }
    if (binding.event_id && crypto_state.poisoned.has(binding.event_id)) {
      throw new Error("tampered");
    }

    return { payload: sealed.payload, format: 2, bound: true };
  },
}));

const { parse_ics_events } = await import("@/services/calendar/ics_file");
const { import_entries } = await import("@/services/calendar/ics_import");
const { list_calendars, list_events, reset_calendar_seeding } =
  await import("@/services/api/calendar");
const { calendar_sync_engine } =
  await import("@/services/calendar/sync_engine");
const { calendar_mutation_queue } =
  await import("@/services/calendar/mutation_queue");
const { MemorySyncStore, set_sync_store_adapter } =
  await import("@/services/calendar/sync_store");
const { resume_handoff_session, stop_handoff_renewal } =
  await import("@/contexts/auth/sibling_session_handoff");

const USER_ID = "0b6f1c2e-4a3d-4c8e-9f10-2a3b4c5d6e7f";
const CSRF_TOKEN = `7e6d5c4b-3a2b-4c1d-8e0f-9a8b7c6d5e4f:1800000000.${"a".repeat(43)}`;
const RANGE_START = new Date("2026-01-01T00:00:00.000Z");
const RANGE_END = new Date("2027-01-01T00:00:00.000Z");
const COUNT = 23;

const SYNTHETIC_ICS = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Example//Export//EN",
  ...Array.from({ length: COUNT }, (_, index) => {
    const day = String(index + 1).padStart(2, "0");

    return [
      "BEGIN:VEVENT",
      `UID:sample-${index}@example.com`,
      `SUMMARY:Sample ${index}`,
      "DTSTAMP:20261001T000000Z",
      `DTSTART:202610${day}T090000Z`,
      `DTEND:202610${day}T100000Z`,
      "END:VEVENT",
    ].join("\r\n");
  }),
  "END:VCALENDAR",
].join("\r\n");

function access_token(): string {
  const now = Math.floor(Date.now() / 1000);

  return `aGVhZGVy.${btoa(JSON.stringify({ iat: now, exp: now + 300 })).replace(/=+$/, "")}.c2ln`;
}

async function open_shared_session(csrf_token: string | null): Promise<void> {
  stop_handoff_renewal();
  clear_csrf_cache();
  sessionStorage.clear();
  sessionStorage.setItem(`aster_handoff_token_${USER_ID}`, access_token());
  if (csrf_token) {
    sessionStorage.setItem(`aster_handoff_csrf_${USER_ID}`, csrf_token);
  }
  await resume_handoff_session(USER_ID, () => undefined);
}

function reload_page(): void {
  calendar_mutation_queue.reset();
  calendar_sync_engine.reset();
}

async function shown_titles(): Promise<string[]> {
  const listed = await list_events(RANGE_START, RANGE_END);

  return listed.data.map((event) => event.title).sort();
}

const EXPECTED_TITLES = Array.from(
  { length: COUNT },
  (_, index) => `Sample ${index}`,
).sort();

beforeEach(() => {
  server.events.clear();
  server.calendars.clear();
  server.requests.length = 0;
  server.clock_ms = Date.UTC(2026, 9, 1);
  reset_calendar_seeding();
  set_sync_store_adapter(new MemorySyncStore());
  reload_page();
});

afterEach(() => {
  stop_handoff_renewal();
  reload_page();
  set_sync_store_adapter(null);
});

describe("importing an ics file in a session shared without cookies", () => {
  it("keeps the events through reloads and saves them to the server", async () => {
    await open_shared_session(CSRF_TOKEN);
    await list_calendars();
    const target = [...server.calendars.values()].find((row) => row.is_default);

    await open_shared_session(null);
    await import_entries(parse_ics_events(SYNTHETIC_ICS), target!.id);
    expect(server.events.size).toBe(0);

    reload_page();
    expect(await shown_titles()).toEqual(EXPECTED_TITLES);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);

    await open_shared_session(CSRF_TOKEN);
    reload_page();
    await calendar_mutation_queue.ensure_loaded();
    await vi.waitFor(() => expect(server.events.size).toBe(COUNT));

    set_sync_store_adapter(new MemorySyncStore());
    reload_page();
    server.clock_ms += 60 * 60 * 1000;
    await list_calendars();
    expect(await shown_titles()).toEqual(EXPECTED_TITLES);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });
});
