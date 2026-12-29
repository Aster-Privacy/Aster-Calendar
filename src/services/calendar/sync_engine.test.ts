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

const get = vi.fn();
const post = vi.fn();
const put = vi.fn();
const patch = vi.fn();
const del = vi.fn();
const identity_ok = vi.fn(async (_account_id: string) => true);

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: (...args: unknown[]) => get(...args),
    post: (...args: unknown[]) => post(...args),
    put: (...args: unknown[]) => put(...args),
    patch: (...args: unknown[]) => patch(...args),
    delete: (...args: unknown[]) => del(...args),
  },
}));

vi.mock("@/services/calendar/identity_guard", () => ({
  confirm_calendar_identity: (account_id: string) => identity_ok(account_id),
  reset_calendar_identity: () => undefined,
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: () => "acct-1",
}));

vi.mock("@/services/api/sessions", () => ({
  list_sessions: async () => ({ data: { current_session_id: "sess-own" } }),
}));

const key_store = vi.hoisted(() => ({
  vault_present: true,
  listeners: new Set<() => void>(),
  account_key_load: Promise.resolve(),
  missing_key_ids: new Set<string>(),
  pq_secret: undefined as string | undefined,
  write_key_id: "first",
  on_encrypt: null as null | ((title: string) => Promise<void>),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () =>
    key_store.vault_present
      ? {
          identity_key: "test-identity",
          ratchet_pq_identity_key: key_store.pq_secret,
        }
      : null,
  on_keys_ready: (callback: () => void) => {
    key_store.listeners.add(callback);

    return () => {
      key_store.listeners.delete(callback);
    };
  },
  wait_for_account_key_load: () => key_store.account_key_load,
}));

const vault_refresh = vi.hoisted(() => ({
  server_key_ids: new Set<string>(),
  calls: 0,
  status: "current" as "current" | "adopted" | "unverified",
}));

vi.mock("@/services/calendar/vault_freshness", () => ({
  refresh_vault_from_server: async () => {
    vault_refresh.calls += 1;
    if (vault_refresh.server_key_ids.size === 0) return vault_refresh.status;
    for (const id of vault_refresh.server_key_ids) {
      key_store.missing_key_ids.delete(id);
    }
    vault_refresh.server_key_ids.clear();

    return "adopted";
  },
}));

const floor_state = vi.hoisted(() => ({ accounts: new Set<string>() }));

vi.mock("@/services/calendar/calendar_crypto", () => ({
  CALENDAR_BLOB_FORMAT_V1: 1,
  set_calendar_write_account: () => undefined,
  CALENDAR_BLOB_FORMAT_V2: 2,
  CALENDAR_BLOB_FORMAT_V3: 3,
  calendar_v3_floor: (account_id?: string | null) =>
    floor_state.accounts.has(account_id ?? ""),
  calendar_write_key: async () => ({
    format: 3,
    key: { id: key_store.write_key_id },
  }),
  encrypt_calendar_payload: async (payload: { title?: string }) => {
    await key_store.on_encrypt?.(payload.title ?? "");

    return {
      ciphertext: JSON.stringify(payload),
      nonce: "nonce",
      format: 2,
      bound: true,
    };
  },
  decrypt_calendar_payload: async (record: { ciphertext: string }) => {
    const payload = JSON.parse(record.ciphertext);

    if (key_store.missing_key_ids.has(payload.test_key_id)) {
      throw new Error("calendar key is not available");
    }

    return {
      payload,
      format: payload.test_format === 1 ? 1 : 2,
      bound: payload.test_format !== 1 && payload.test_unbound !== true,
    };
  },
}));

const { calendar_sync_engine, handle_calendar_mutation_frame } =
  await import("@/services/calendar/sync_engine");
const { MemorySyncStore, read_sync_meta, set_sync_store_adapter } =
  await import("@/services/calendar/sync_store");
const { apply_synced_tombstones, take_own_tombstones } = await import(
  "@/services/calendar/revision_ledger"
);

const {
  mark_account_key_load_settled,
  mark_account_key_load_started,
  notify_account_keys_added,
} = await import("@/services/crypto/account_key_events");

const ACCOUNT = "acct-1";

function event_blob(title: string) {
  return JSON.stringify({
    title,
    description: "",
    location: "",
    starts_at: "2026-10-09T09:00:00.000Z",
    ends_at: "2026-10-09T10:00:00.000Z",
    is_all_day: false,
    status: "confirmed",
    attendees: [],
    reminder_minutes: null,
  });
}

function server_event(id: string, title: string, version = 1) {
  return {
    id,
    calendar_id: "cal-1",
    encrypted_blob: event_blob(title),
    blob_nonce: `nonce-${id}`,
    created_at: "2026-10-09T08:00:00.000Z",
    updated_at: "2026-10-09T08:00:00.000Z",
    version,
  };
}

function cached_event(id: string, title: string, version = 1) {
  return {
    id,
    calendar_id: "cal-1",
    encrypted_blob: event_blob(title),
    blob_nonce: `nonce-${id}`,
    created_at: "2026-10-09T08:00:00.000Z",
    updated_at: "2026-10-09T08:00:00.000Z",
    version,
  };
}

function ok<T>(data: T) {
  return { data, error: null, status: 200 };
}

function empty_calendars() {
  return ok({
    calendars: [],
    total: 0,
    server_time: "2026-10-09T12:00:00.000Z",
    has_more: false,
  });
}

function set_online(value: boolean) {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    get: () => value,
  });
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let store: InstanceType<typeof MemorySyncStore>;

beforeEach(() => {
  store = new MemorySyncStore();
  set_sync_store_adapter(store);
  calendar_sync_engine.reset();
  get.mockReset();
  post.mockReset();
  put.mockReset();
  patch.mockReset();
  del.mockReset();
  set_online(true);
  key_store.vault_present = true;
  key_store.account_key_load = Promise.resolve();
  key_store.missing_key_ids.clear();
  key_store.pq_secret = undefined;
  key_store.write_key_id = "first";
  key_store.on_encrypt = null;
  floor_state.accounts.clear();
  vault_refresh.server_key_ids.clear();
  vault_refresh.calls = 0;
  vault_refresh.status = "current";
});

afterEach(() => {
  set_sync_store_adapter(null);
  set_online(true);
});

describe("calendar sync engine", () => {
  it("renders cached rows before the delta pull finishes", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Cached standup")],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });

    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    get.mockImplementation(async () => {
      await gate;

      return empty_calendars();
    });

    const listener = vi.fn();

    calendar_sync_engine.subscribe(listener);
    const load = calendar_sync_engine.initial_load();

    await wait(10);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Cached standup"]);
    expect(listener).toHaveBeenCalled();

    release();
    await load;
  });

  it("reports a pending first sync while an empty cache waits on the server", async () => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    get.mockImplementation(async () => {
      await gate;

      return empty_calendars();
    });

    const listener = vi.fn();

    calendar_sync_engine.subscribe(listener);
    const load = calendar_sync_engine.initial_load();

    await wait(10);

    expect(calendar_sync_engine.awaiting_first_sync()).toBe(true);
    expect(calendar_sync_engine.has_settled_first_sync()).toBe(false);

    const calls_before_settle = listener.mock.calls.length;

    release();
    await load;

    expect(calendar_sync_engine.awaiting_first_sync()).toBe(false);
    expect(calendar_sync_engine.has_settled_first_sync()).toBe(true);
    expect(listener.mock.calls.length).toBeGreaterThan(calls_before_settle);

    calendar_sync_engine.reset();

    expect(calendar_sync_engine.has_settled_first_sync()).toBe(false);
  });

  it("does not hold back cached rows for the first sync", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Cached standup")],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });

    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    get.mockImplementation(async () => {
      await gate;

      return empty_calendars();
    });

    const load = calendar_sync_engine.initial_load();

    await wait(10);

    expect(calendar_sync_engine.awaiting_first_sync()).toBe(false);
    expect(calendar_sync_engine.has_settled_first_sync()).toBe(false);

    release();
    await load;

    expect(calendar_sync_engine.has_settled_first_sync()).toBe(true);
  });

  it("settles the first sync when the pull fails", async () => {
    set_online(false);

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.awaiting_first_sync()).toBe(false);
    expect(calendar_sync_engine.has_settled_first_sync()).toBe(true);
  });

  it("reports a completed pull only after one succeeds", async () => {
    set_online(false);

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.has_settled_first_sync()).toBe(true);
    expect(calendar_sync_engine.has_completed_pull()).toBe(false);

    set_online(true);
    get.mockResolvedValue(empty_calendars());

    expect(await calendar_sync_engine.pull_delta()).toBe(true);
    expect(calendar_sync_engine.has_completed_pull()).toBe(true);

    calendar_sync_engine.reset();

    expect(calendar_sync_engine.has_completed_pull()).toBe(false);
  });

  it("decrypts rows that arrived before the vault once keys are ready", async () => {
    key_store.vault_present = false;
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Early standup")],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockImplementation(async () => empty_calendars());

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);

    key_store.vault_present = true;
    key_store.listeners.forEach((callback) => callback());
    await wait(10);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Early standup"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("waits for the account key load before retrying failed rows", async () => {
    key_store.vault_present = false;
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Late key standup")],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockImplementation(async () => empty_calendars());

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);

    let finish_load: () => void = () => {};

    key_store.account_key_load = new Promise<void>((resolve) => {
      finish_load = resolve;
    });
    key_store.listeners.forEach((callback) => callback());
    await wait(10);

    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);

    key_store.vault_present = true;
    finish_load();
    await wait(10);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Late key standup"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  async function load_with_history_key_missing(title: string) {
    key_store.missing_key_ids.add("history");
    await store.apply_page(ACCOUNT, {
      events: [
        {
          ...cached_event("evt-1", title),
          encrypted_blob: JSON.stringify({
            ...JSON.parse(event_blob(title)),
            test_key_id: "history",
          }),
        },
      ],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockImplementation(async () => empty_calendars());
    mark_account_key_load_started();

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  }

  it("opens rows once the account key load finishes after the wait gave up", async () => {
    await load_with_history_key_missing("Slow phone standup");

    key_store.missing_key_ids.delete("history");
    mark_account_key_load_settled(true);
    await wait(10);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Slow phone standup"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("opens rows as soon as an older account key is added", async () => {
    await load_with_history_key_missing("History key standup");

    key_store.missing_key_ids.delete("history");
    notify_account_keys_added();
    await wait(400);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["History key standup"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
    mark_account_key_load_settled(true);
  });

  it("advances the events cursor only after every page is applied", async () => {
    get
      .mockResolvedValueOnce(empty_calendars())
      .mockResolvedValueOnce(
        ok({
          events: [server_event("evt-1", "First")],
          total: 2,
          server_time: "2026-10-09T12:00:00.000Z",
          has_more: true,
          next_cursor: "evt-1",
        }),
      )
      .mockResolvedValueOnce(
        ok({
          events: [server_event("evt-2", "Second")],
          total: 2,
          server_time: "2026-10-09T12:05:00.000Z",
          has_more: false,
        }),
      );

    await calendar_sync_engine.initial_load();

    const urls = get.mock.calls.map((call) => String(call[0]));

    expect(urls[1]).toBe("/calendar/v1/events?limit=500");
    expect(urls[2]).toBe("/calendar/v1/events?limit=500&cursor=evt-1");

    const meta = await read_sync_meta(ACCOUNT);

    expect(meta.events_cursor).toEqual({
      server_time: "2026-10-09T12:00:00.000Z",
      cursor_id: null,
    });
    expect(
      calendar_sync_engine
        .get_events()
        .map((event) => event.title)
        .sort(),
    ).toEqual(["First", "Second"]);
  });

  it("keeps the page cursor id while more pages remain", async () => {
    await store.apply_page(ACCOUNT, {
      meta: {
        events_cursor: {
          server_time: new Date(Date.now() - 60_000).toISOString(),
          cursor_id: null,
        },
      },
    });
    get
      .mockResolvedValueOnce(empty_calendars())
      .mockResolvedValueOnce(
        ok({
          events: [server_event("evt-1", "First")],
          total: 2,
          server_time: "2026-10-09T12:00:00.000Z",
          has_more: true,
          cursor_id: "evt-1",
        }),
      )
      .mockResolvedValueOnce({
        data: null,
        error: "offline",
        code: "NETWORK_ERROR",
      })
      .mockResolvedValue(empty_calendars());

    const load = calendar_sync_engine.initial_load();

    await wait(50);

    const meta = await read_sync_meta(ACCOUNT);

    expect(meta.events_cursor).toEqual({
      server_time: "2026-10-09T12:00:00.000Z",
      cursor_id: "evt-1",
    });
    expect((await store.get_events(ACCOUNT)).map((row) => row.id)).toEqual([
      "evt-1",
    ]);

    await load;
  });

  it("removes a cached event when a tombstone arrives", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Doomed", 2)],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockResolvedValueOnce(empty_calendars()).mockResolvedValueOnce(
      ok({
        events: [
          {
            id: "evt-1",
            deleted: true,
            version: 3,
            updated_at: "2026-10-09T12:00:00.000Z",
          },
        ],
        total: 1,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(await store.get_events(ACCOUNT)).toEqual([]);
  });

  it("ignores a tombstone older than the cached version", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Survivor", 5)],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockResolvedValueOnce(empty_calendars()).mockResolvedValueOnce(
      ok({
        events: [
          {
            id: "evt-1",
            deleted: true,
            version: 2,
            updated_at: "2026-10-09T12:00:00.000Z",
          },
        ],
        total: 1,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );

    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.get_events().map((event) => event.id)).toEqual([
      "evt-1",
    ]);
  });

  it("ignores an upsert older than the cached version", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-1", "Newer", 5)],
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get.mockResolvedValueOnce(empty_calendars()).mockResolvedValueOnce(
      ok({
        events: [
          {
            ...server_event("evt-1", "Older", 4),
            updated_at: "2026-10-09T12:00:00.000Z",
          },
        ],
        total: 1,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );

    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Newer"]);
    expect((await store.get_events(ACCOUNT))[0]?.version).toBe(5);
  });

  it("drops rows the server no longer returns on a full sync", async () => {
    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-stale", "Stale")],
    });
    get.mockResolvedValueOnce(empty_calendars()).mockResolvedValueOnce(
      ok({
        events: [server_event("evt-live", "Live")],
        total: 1,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );

    await calendar_sync_engine.initial_load();

    expect(String(get.mock.calls[1][0])).toBe("/calendar/v1/events?limit=500");
    expect(calendar_sync_engine.get_events().map((event) => event.id)).toEqual([
      "evt-live",
    ]);
  });

  it("keeps events saved while a full sync is on its way", async () => {
    const imported = server_event("evt-new", "Imported");

    await store.apply_page(ACCOUNT, {
      events: [cached_event("evt-stale", "Stale")],
    });

    let answer: (value: unknown) => void = () => {};
    const events_answer = new Promise((resolve) => {
      answer = resolve;
    });

    get
      .mockResolvedValueOnce(empty_calendars())
      .mockReturnValueOnce(events_answer);

    const load = calendar_sync_engine.initial_load();

    await vi.waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    await calendar_sync_engine.upsert_event_local(imported);
    answer(
      ok({
        events: [],
        total: 0,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );
    await load;

    const titles = () =>
      calendar_sync_engine.get_events().map((event) => event.title);

    expect(titles()).toEqual(["Imported"]);

    get.mockReset();
    get.mockImplementation(async (url: string) =>
      url.startsWith("/calendar/v1/events")
        ? ok({
            events: [imported],
            total: 1,
            server_time: "2026-10-09T12:05:00.000Z",
            has_more: false,
          })
        : empty_calendars(),
    );
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual(["Imported"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("keeps calendars saved while a full sync is on its way", async () => {
    let answer: (value: unknown) => void = () => {};
    const calendars_answer = new Promise((resolve) => {
      answer = resolve;
    });

    get.mockReturnValueOnce(calendars_answer).mockResolvedValue(
      ok({
        events: [],
        total: 0,
        server_time: "2026-10-09T12:00:00.000Z",
        has_more: false,
      }),
    );

    const load = calendar_sync_engine.initial_load();

    await vi.waitFor(() => expect(get).toHaveBeenCalledTimes(1));
    await calendar_sync_engine.upsert_calendar_local({
      id: "cal-new",
      encrypted_blob: JSON.stringify({
        name: "Imported",
        color: "#123456",
        description: "",
      }),
      blob_nonce: "nonce-cal-new",
      is_visible: true,
      is_default: false,
      updated_at: "2026-10-09T08:00:00.000Z",
      version: 1,
    });
    answer(empty_calendars());
    await load;

    expect(
      calendar_sync_engine.get_calendars().map((calendar) => calendar.name),
    ).toEqual(["Imported"]);
  });

  it("ignores realtime frames from its own session", async () => {
    get.mockResolvedValue(empty_calendars());
    await calendar_sync_engine.initial_load();
    get.mockClear();

    await handle_calendar_mutation_frame({
      type: "calendar_mutation",
      action: "update",
      ids: ["evt-1"],
      origin_device: "sess-own",
    });
    await wait(400);

    expect(get).not.toHaveBeenCalled();
  });

  it("pulls a delta for frames from another device", async () => {
    get.mockResolvedValue(empty_calendars());
    await calendar_sync_engine.initial_load();
    get.mockClear();

    await handle_calendar_mutation_frame({
      type: "calendar_mutation",
      action: "update",
      ids: ["evt-1"],
      origin_device: "sess-other",
    });
    await handle_calendar_mutation_frame({
      type: "calendar_mutation",
      action: "update",
      ids: ["evt-2"],
      origin_device: "sess-other",
    });
    await wait(450);

    expect(get).toHaveBeenCalledTimes(2);
  });

  it("refuses to pull when the server session belongs to another account", async () => {
    get.mockResolvedValue(empty_calendars());
    await calendar_sync_engine.initial_load();
    get.mockClear();
    identity_ok.mockResolvedValue(false);

    try {
      expect(await calendar_sync_engine.pull_delta()).toBe(false);
      expect(get).not.toHaveBeenCalled();
      expect(identity_ok).toHaveBeenCalledWith(ACCOUNT);
    } finally {
      identity_ok.mockResolvedValue(true);
    }
  });

  it("skips the pull while offline and resumes on the online event", async () => {
    get.mockResolvedValue(empty_calendars());
    await calendar_sync_engine.initial_load();
    get.mockClear();
    set_online(false);

    expect(await calendar_sync_engine.pull_delta()).toBe(false);
    expect(get).not.toHaveBeenCalled();

    set_online(true);
    window.dispatchEvent(new Event("online"));
    await wait(50);

    expect(get).toHaveBeenCalled();
  });

  it("pulls again once rows newer than the sync horizon settle", async () => {
    const horizon = new Date(Date.now() - 120_000).toISOString();

    await store.apply_page(ACCOUNT, {
      meta: {
        events_cursor: { server_time: horizon, cursor_id: null },
        calendars_cursor: { server_time: horizon, cursor_id: null },
      },
    });
    get
      .mockResolvedValueOnce(
        ok({ calendars: [], total: 0, server_time: horizon, has_more: false }),
      )
      .mockResolvedValueOnce(
        ok({
          events: [
            {
              ...server_event("evt-1", "Fresh"),
              updated_at: new Date().toISOString(),
            },
          ],
          total: 1,
          server_time: horizon,
          has_more: false,
        }),
      )
      .mockResolvedValue(
        ok({
          calendars: [],
          events: [],
          total: 0,
          server_time: horizon,
          has_more: false,
        }),
      );
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    try {
      await calendar_sync_engine.initial_load();

      expect(get).toHaveBeenCalledTimes(2);

      await vi.advanceTimersByTimeAsync(124_000);

      expect(get).toHaveBeenCalledTimes(2);

      await vi.advanceTimersByTimeAsync(2_000);

      expect(get.mock.calls.length).toBeGreaterThan(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not pull again when every row is older than the sync horizon", async () => {
    const horizon = new Date(Date.now() - 120_000).toISOString();

    await store.apply_page(ACCOUNT, {
      meta: {
        events_cursor: { server_time: horizon, cursor_id: null },
        calendars_cursor: { server_time: horizon, cursor_id: null },
      },
    });
    get
      .mockResolvedValueOnce(
        ok({ calendars: [], total: 0, server_time: horizon, has_more: false }),
      )
      .mockResolvedValueOnce(
        ok({
          events: [server_event("evt-1", "Settled")],
          total: 1,
          server_time: horizon,
          has_more: false,
        }),
      );
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });

    try {
      await calendar_sync_engine.initial_load();
      await vi.advanceTimersByTimeAsync(130_000);

      expect(get).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears the cursors after a 400 so the next pull is a full sync", async () => {
    await store.apply_page(ACCOUNT, {
      meta: {
        events_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
        calendars_cursor: {
          server_time: new Date().toISOString(),
          cursor_id: null,
        },
      },
    });
    get
      .mockResolvedValueOnce({ data: null, error: "bad cursor", status: 400 })
      .mockResolvedValue(empty_calendars());

    const load = calendar_sync_engine.initial_load();

    await wait(20);

    const meta = await read_sync_meta(ACCOUNT);

    expect(meta.events_cursor).toBeUndefined();
    expect(meta.calendars_cursor).toBeUndefined();

    await load;
  });
});

describe("calendar sync engine binding ledger", () => {
  function loose_blob(title: string, extra: Record<string, unknown>) {
    return JSON.stringify({ ...JSON.parse(event_blob(title)), ...extra });
  }

  function events_page(events: unknown[]) {
    return ok({
      events,
      total: events.length,
      server_time: "2026-10-09T12:00:00.000Z",
      has_more: false,
    });
  }

  function serve(events: unknown[]) {
    get.mockImplementation(async (url: unknown) =>
      String(url).includes("events") ? events_page(events) : empty_calendars(),
    );
  }

  it("reports the lowest format a write may use for a stored row", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.write_floor("evt-1")).toBe(2);
    expect(calendar_sync_engine.write_floor("evt-unknown")).toBe(1);
    expect(calendar_sync_engine.write_floor("evt-1", true)).toBe(1);
  });

  it("applies the stored account floor to the first pull after a reload", async () => {
    floor_state.accounts.add(ACCOUNT);
    serve([server_event("evt-1", "Replayed v2")]);
    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("does not apply another account's stored floor", async () => {
    floor_state.accounts.add("acct-2");
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Bound"]);
  });

  it("keeps a row whose key left the keyring and opens it when the key returns", async () => {
    key_store.missing_key_ids.add("pruned");
    serve([
      {
        ...server_event("evt-1", "Old key"),
        encrypted_blob: loose_blob("Old key", { test_key_id: "pruned" }),
      },
    ]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.pull_delta();
    await calendar_sync_engine.retry_failed_decrypts();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
    expect(calendar_sync_engine.legacy_event_rows()).toEqual([]);
    expect((await store.get_events(ACCOUNT)).map((row) => row.id)).toEqual([
      "evt-1",
    ]);
    expect(post).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
    expect(patch).not.toHaveBeenCalled();
    expect(del).not.toHaveBeenCalled();

    key_store.missing_key_ids.clear();
    key_store.listeners.forEach((callback) => callback());
    await wait(10);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Old key"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("rejects an unbound blob for a row that was bound before", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Bound"]);
    expect((await read_sync_meta(ACCOUNT)).bound_event_ids).toEqual(["evt-1"]);

    serve([
      {
        ...server_event("evt-1", "Swapped", 2),
        encrypted_blob: loose_blob("Swapped", { test_unbound: true }),
      },
    ]);
    await calendar_sync_engine.pull_delta();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);

    await calendar_sync_engine.pull_delta();
    await calendar_sync_engine.retry_failed_decrypts();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("does not offer a rejected row for removal", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();
    serve([
      {
        ...server_event("evt-1", "Swapped", 2),
        encrypted_blob: loose_blob("Swapped", { test_unbound: true }),
      },
    ]);
    await calendar_sync_engine.pull_delta();

    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
    expect(calendar_sync_engine.failed_decrypt_ids().event_ids).toEqual([]);
  });

  it("offers a row it cannot open for removal", async () => {
    key_store.missing_key_ids.add("pruned");
    serve([
      {
        ...server_event("evt-1", "Old key"),
        encrypted_blob: loose_blob("Old key", { test_key_id: "pruned" }),
      },
    ]);
    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.failed_decrypt_ids().event_ids).toEqual([
      "evt-1",
    ]);
    key_store.missing_key_ids.clear();
  });

  it("rejects an old format blob for a row that was bound before", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();
    serve([
      {
        ...server_event("evt-1", "Rolled back", 2),
        encrypted_blob: loose_blob("Rolled back", { test_format: 1 }),
      },
    ]);
    await calendar_sync_engine.pull_delta();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("keeps rejecting the swapped row after a reload from the cache", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();

    const swapped = {
      ...server_event("evt-1", "Swapped", 2),
      encrypted_blob: loose_blob("Swapped", { test_unbound: true }),
    };

    serve([swapped]);
    await calendar_sync_engine.pull_delta();
    calendar_sync_engine.reset();
    serve([swapped]);
    await calendar_sync_engine.initial_load();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("accepts a bound blob again after a rejected one", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();
    serve([
      {
        ...server_event("evt-1", "Swapped", 2),
        encrypted_blob: loose_blob("Swapped", { test_unbound: true }),
      },
    ]);
    await calendar_sync_engine.pull_delta();
    serve([server_event("evt-1", "Bound again", 3)]);
    await calendar_sync_engine.pull_delta();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Bound again"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("shows an unbound row that was never bound and queues it for migration", async () => {
    serve([
      {
        ...server_event("evt-1", "Fresh"),
        encrypted_blob: loose_blob("Fresh", { test_unbound: true }),
      },
    ]);
    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Fresh"]);
    expect(
      calendar_sync_engine.legacy_event_rows().map((row) => row.id),
    ).toEqual(["evt-1"]);
    expect((await read_sync_meta(ACCOUNT)).bound_event_ids ?? []).toEqual([]);
  });

  it("keeps temp and pending rows out of the migration list", async () => {
    serve([
      {
        ...server_event("evt-1", "Fresh"),
        encrypted_blob: loose_blob("Fresh", { test_unbound: true }),
      },
      {
        ...server_event("evt-2", "Pending"),
        encrypted_blob: loose_blob("Pending", { test_unbound: true }),
      },
      {
        ...server_event("local-temp", "Temp"),
        encrypted_blob: loose_blob("Temp", { test_unbound: true }),
      },
    ]);
    calendar_sync_engine.set_pending_lookup((id) => id === "evt-2");
    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.legacy_event_rows().map((row) => row.id),
    ).toEqual(["evt-1"]);
    calendar_sync_engine.set_pending_lookup(() => false);
  });

  it("accepts its own old format write and the echo of it", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();

    const own = {
      ...cached_event("evt-1", "Own write", 2),
      encrypted_blob: loose_blob("Own write", { test_format: 1 }),
    };

    await calendar_sync_engine.upsert_event_local(own);

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Own write"]);
    expect((await read_sync_meta(ACCOUNT)).bound_event_ids).toEqual([]);

    serve([own]);
    await calendar_sync_engine.pull_delta();
    calendar_sync_engine.reset();
    serve([own]);
    await calendar_sync_engine.initial_load();

    expect(
      calendar_sync_engine.get_events().map((event) => event.title),
    ).toEqual(["Own write"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
  });

  it("keeps the binding record of a locally deleted row", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.remove_event_local("evt-1");

    expect((await read_sync_meta(ACCOUNT)).bound_event_ids).toEqual(["evt-1"]);
  });

  it("rejects an unbound blob served for an id after its tombstone", async () => {
    serve([server_event("evt-1", "Bound")]);
    await calendar_sync_engine.initial_load();
    serve([{ ...server_event("evt-1", "Bound", 2), deleted: true }]);
    await calendar_sync_engine.pull_delta();

    expect(calendar_sync_engine.get_events()).toEqual([]);

    serve([
      {
        ...server_event("evt-1", "Resurrected", 3),
        encrypted_blob: loose_blob("Resurrected", { test_unbound: true }),
      },
    ]);
    await calendar_sync_engine.pull_delta();

    expect(calendar_sync_engine.get_events()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });
});

describe("calendar sync engine revision ledger", () => {
  function stamped(title: string, rev_at: number, version: number) {
    return {
      ...server_event("evt-1", title, version),
      encrypted_blob: JSON.stringify({
        ...JSON.parse(event_blob(title)),
        rev_at,
      }),
    };
  }

  function serve(events: unknown[]) {
    get.mockImplementation(async (url: unknown) =>
      String(url).includes("events")
        ? ok({
            events,
            total: events.length,
            server_time: "2026-10-09T12:00:00.000Z",
            has_more: false,
          })
        : empty_calendars(),
    );
  }

  function titles() {
    return calendar_sync_engine.get_events().map((event) => event.title);
  }

  it("rejects a server copy older than one this device has seen", async () => {
    serve([stamped("Newer", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual(["Newer"]);
    expect((await read_sync_meta(ACCOUNT)).event_revisions).toEqual({
      "evt-1": 2000,
    });

    serve([stamped("Older", 1000, 3)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("keeps the good cached row when a rolled back copy is rejected", async () => {
    serve([stamped("Newer", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([stamped("Older", 1000, 3)]);
    await calendar_sync_engine.pull_delta();

    const rows = await store.get_events(ACCOUNT);

    expect(rows).toHaveLength(1);
    expect(JSON.parse(rows[0].encrypted_blob).title).toBe("Newer");
    expect(rows[0].version).toBe(2);
  });

  it("rejects a copy with no revision once a stamped copy was seen", async () => {
    serve([stamped("Stamped", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([server_event("evt-1", "Unstamped", 3)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);
  });

  it("keeps rejecting the older copy after a reload from the cache", async () => {
    serve([stamped("Newer", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([stamped("Older", 1000, 3)]);
    await calendar_sync_engine.pull_delta();
    calendar_sync_engine.reset();
    serve([stamped("Older", 1000, 3)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual([]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
  });

  it("accepts the same or a newer revision", async () => {
    serve([stamped("First", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([stamped("Same", 2000, 3)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual(["Same"]);

    serve([stamped("Later", 3000, 4)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual(["Later"]);
  });

  it("reads unstamped rows when nothing newer was seen", async () => {
    serve([server_event("evt-1", "Legacy")]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual(["Legacy"]);
  });

  function stamped_calendar(name: string, rev_at: number, version: number) {
    return {
      id: "cal-1",
      encrypted_blob: JSON.stringify({
        name,
        color: "#123456",
        description: "",
        rev_at,
      }),
      blob_nonce: "nonce-cal-1",
      is_visible: true,
      is_default: false,
      created_at: "2026-10-09T08:00:00.000Z",
      updated_at: "2026-10-09T08:00:00.000Z",
      version,
    };
  }

  function serve_all(calendars: unknown[], events: unknown[]) {
    get.mockImplementation(async (url: unknown) =>
      String(url).includes("events")
        ? ok({
            events,
            total: events.length,
            server_time: "2026-10-09T12:00:00.000Z",
            has_more: false,
          })
        : ok({
            calendars,
            total: calendars.length,
            server_time: "2026-10-09T12:00:00.000Z",
            has_more: false,
          }),
    );
  }

  function calendar_names() {
    return calendar_sync_engine
      .get_calendars()
      .map((calendar) => calendar.name);
  }

  it("rejects the pre-delete copy of an event deleted on this device", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.remove_event_local("evt-1");

    expect((await read_sync_meta(ACCOUNT)).event_tombstones).toEqual({
      "evt-1": 2000,
    });

    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);
  });

  it("rejects the pre-delete copy of an event deleted on another device", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([{ ...stamped("Meeting", 2000, 3), deleted: true }]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);

    serve([stamped("Meeting", 2000, 4)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);
  });

  it("keeps rejecting a resurrected event after a reload", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.remove_event_local("evt-1");
    calendar_sync_engine.reset();
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual([]);

    calendar_sync_engine.reset();
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual([]);
  });

  it("hides an event deleted on another device once the shared tombstone arrives", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual(["Meeting"]);

    apply_synced_tombstones({ event: { "evt-1": 2000 }, calendar: {} });
    await calendar_sync_engine.recheck_tombstoned_rows();

    expect(titles()).toEqual([]);

    calendar_sync_engine.reset();
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual([]);
  });

  it("refuses a replayed deleted event on a fresh device with the shared tombstone", async () => {
    serve([]);
    await calendar_sync_engine.initial_load();
    apply_synced_tombstones({ event: { "evt-1": 2000 }, calendar: {} });
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual([]);

    serve([stamped("Moved", 2500, 3)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual(["Moved"]);
  });

  it("finishes a delete the shared tombstone left on the server", async () => {
    const finisher = vi.fn(async () => undefined);

    calendar_sync_engine.set_tombstone_finisher(finisher);
    try {
      serve([stamped("Meeting", 2000, 1)]);
      await calendar_sync_engine.initial_load();
      apply_synced_tombstones({ event: { "evt-1": 2000 }, calendar: {} });
      await calendar_sync_engine.recheck_tombstoned_rows();

      expect(titles()).toEqual([]);
      expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
      expect(calendar_sync_engine.unreadable_event_rows()).toEqual([]);
      expect(finisher).toHaveBeenCalledTimes(1);
      expect(
        (finisher.mock.calls[0] as unknown as [Array<{ id: string }>])[0].map(
          (row) => row.id,
        ),
      ).toEqual(["evt-1"]);

      await calendar_sync_engine.pull_delta();

      expect(finisher).toHaveBeenCalledTimes(1);
    } finally {
      calendar_sync_engine.set_tombstone_finisher(null);
    }
  });

  it("counts a rolled back copy without a tombstone as unreadable", async () => {
    const finisher = vi.fn(async () => undefined);

    calendar_sync_engine.set_tombstone_finisher(finisher);
    try {
      serve([stamped("Meeting", 3000, 2)]);
      await calendar_sync_engine.initial_load();
      serve([stamped("Meeting", 2000, 3)]);
      await calendar_sync_engine.pull_delta();

      expect(calendar_sync_engine.decrypt_failure_count()).toBe(1);
      expect(finisher).not.toHaveBeenCalled();
    } finally {
      calendar_sync_engine.set_tombstone_finisher(null);
    }
  });

  it("does not share server deletes as own deletes", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    serve([{ ...stamped("Meeting", 2000, 3), deleted: true }]);
    await calendar_sync_engine.pull_delta();

    expect(take_own_tombstones().event).toEqual({});
    expect((await read_sync_meta(ACCOUNT)).event_observed_tombstones).toEqual({
      "evt-1": 2000,
    });
  });

  it("accepts a deleted event again at a higher revision", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.remove_event_local("evt-1");
    serve([stamped("Restored", 3000, 3)]);
    await calendar_sync_engine.pull_delta();

    expect(titles()).toEqual(["Restored"]);
    expect((await read_sync_meta(ACCOUNT)).event_tombstones).toEqual({});
  });

  it("rejects a resurrected calendar and its events until a newer copy", async () => {
    serve_all(
      [stamped_calendar("Work", 2000, 2)],
      [stamped("Meeting", 2000, 2)],
    );
    await calendar_sync_engine.initial_load();

    expect(calendar_names()).toEqual(["Work"]);
    expect(titles()).toEqual(["Meeting"]);

    await calendar_sync_engine.remove_calendar_local("cal-1");

    expect(calendar_names()).toEqual([]);
    expect(titles()).toEqual([]);

    serve_all(
      [stamped_calendar("Work", 2000, 2)],
      [stamped("Meeting", 2000, 2)],
    );
    await calendar_sync_engine.pull_delta();

    expect(calendar_names()).toEqual([]);
    expect(titles()).toEqual([]);

    calendar_sync_engine.reset();
    serve_all(
      [stamped_calendar("Work", 2000, 2)],
      [stamped("Meeting", 2000, 2)],
    );
    await calendar_sync_engine.initial_load();

    expect(calendar_names()).toEqual([]);
    expect(titles()).toEqual([]);

    serve_all(
      [stamped_calendar("Work again", 3000, 3)],
      [stamped("Meeting", 2000, 2)],
    );
    await calendar_sync_engine.pull_delta();

    expect(calendar_names()).toEqual(["Work again"]);
    expect(titles()).toEqual(["Meeting"]);
  });

  it("forgets tombstones when the account is cleared", async () => {
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();
    await calendar_sync_engine.remove_event_local("evt-1");
    await calendar_sync_engine.clear_local();
    calendar_sync_engine.reset();
    serve([stamped("Meeting", 2000, 2)]);
    await calendar_sync_engine.initial_load();

    expect(titles()).toEqual(["Meeting"]);
  });

  it("stamps each write above the newest revision it has seen", async () => {
    const { encrypt_event_draft } =
      await import("@/services/calendar/calendar_codec");
    const future = Date.now() + 60_000;

    serve([stamped("Future", future, 2)]);
    await calendar_sync_engine.initial_load();

    const draft = {
      ...JSON.parse(event_blob("Edit")),
      calendar_id: "cal-1",
    };
    const vault = { identity_key: "test-identity" } as never;
    const first = await encrypt_event_draft(draft, vault, "evt-1");
    const second = await encrypt_event_draft(draft, vault, "evt-1");

    expect(JSON.parse(first.encrypted_blob).rev_at).toBe(future + 1);
    expect(JSON.parse(second.encrypted_blob).rev_at).toBe(future + 2);
  });
});

describe("calendar sync engine vault refresh", () => {
  function calendar_row(id: string, name: string, key_id: string) {
    return {
      id,
      encrypted_blob: JSON.stringify({
        name,
        color: "#123456",
        description: "",
        test_key_id: key_id,
      }),
      blob_nonce: `nonce-${id}`,
      is_visible: true,
      is_default: id === "cal-home",
      created_at: "2026-11-15T23:56:53.000Z",
      updated_at: "2026-11-15T23:56:53.000Z",
      version: 1,
    };
  }

  function event_row(id: string, calendar_id: string, key_id: string) {
    return {
      ...server_event(id, `Event ${id}`),
      calendar_id,
      encrypted_blob: JSON.stringify({
        ...JSON.parse(event_blob(`Event ${id}`)),
        test_key_id: key_id,
      }),
    };
  }

  function serve_all(calendars: unknown[], events: unknown[]) {
    get.mockImplementation(async (url: unknown) =>
      String(url).includes("events")
        ? ok({
            events,
            total: events.length,
            server_time: "2026-11-16T00:10:00.000Z",
            has_more: false,
          })
        : ok({
            calendars,
            total: calendars.length,
            server_time: "2026-11-16T00:10:00.000Z",
            has_more: false,
          }),
    );
  }

  function calendar_names() {
    return calendar_sync_engine
      .get_calendars()
      .map((calendar) => calendar.name)
      .sort();
  }

  function rotated_key_rows() {
    key_store.missing_key_ids.add("rotated");
    vault_refresh.server_key_ids.add("rotated");
    serve_all(
      [
        calendar_row("cal-home", "Home", "rotated"),
        calendar_row("cal-work", "Work", "rotated"),
        calendar_row("cal-family", "Family", "rotated"),
      ],
      [
        event_row("evt-1", "cal-home", "rotated"),
        event_row("evt-2", "cal-family", "rotated"),
      ],
    );
  }

  it("opens calendars written with a key from a newer server vault", async () => {
    rotated_key_rows();
    await calendar_sync_engine.initial_load();
    await wait(10);

    expect(calendar_names()).toEqual(["Family", "Home", "Work"]);
    expect(
      calendar_sync_engine
        .get_events()
        .map((event) => event.title)
        .sort(),
    ).toEqual(["Event evt-1", "Event evt-2"]);
    expect(calendar_sync_engine.decrypt_failure_count()).toBe(0);
    expect(calendar_sync_engine.unreadable_calendar_count()).toBe(0);
    expect(vault_refresh.calls).toBe(1);
    expect(del).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
  });

  it("refreshes the vault when the person retries", async () => {
    key_store.missing_key_ids.add("rotated");
    serve_all([calendar_row("cal-home", "Home", "rotated")], []);
    await calendar_sync_engine.initial_load();
    await wait(10);

    expect(calendar_names()).toEqual([]);
    expect(calendar_sync_engine.unreadable_calendar_count()).toBe(1);

    vault_refresh.server_key_ids.add("rotated");
    const remaining = await calendar_sync_engine.retry_failed_decrypts();

    expect(remaining).toBe(0);
    expect(calendar_names()).toEqual(["Home"]);
    expect(calendar_sync_engine.unreadable_calendar_count()).toBe(0);
  });

  it("does not ask the server again on every pull while rows stay unreadable", async () => {
    key_store.missing_key_ids.add("lost");
    serve_all([calendar_row("cal-home", "Home", "lost")], []);
    await calendar_sync_engine.initial_load();
    await wait(10);
    await calendar_sync_engine.pull_delta();
    await wait(10);
    await calendar_sync_engine.pull_delta();
    await wait(10);

    expect(vault_refresh.calls).toBe(1);
    expect(calendar_sync_engine.unreadable_calendar_count()).toBe(1);
    expect(del).not.toHaveBeenCalled();
  });

  it("does not ask the server when every row opens", async () => {
    serve_all([calendar_row("cal-home", "Home", "current")], []);
    await calendar_sync_engine.initial_load();
    await wait(10);

    expect(calendar_names()).toEqual(["Home"]);
    expect(vault_refresh.calls).toBe(0);
  });
});

describe("calendar resealing after a key change", () => {
  function row(id: string, key_id = "default") {
    return {
      ...server_event(id, id),
      encrypted_blob: JSON.stringify({
        ...JSON.parse(event_blob(id)),
        rev_at: 2000,
        test_key_id: key_id,
      }),
    };
  }

  async function load(events: ReturnType<typeof row>[]) {
    get.mockImplementation(async (url: unknown) =>
      String(url).includes("events")
        ? ok({
            events,
            total: events.length,
            server_time: "2026-10-09T12:00:00.000Z",
            has_more: false,
          })
        : empty_calendars(),
    );
    await calendar_sync_engine.initial_load();
    await wait(10);
  }

  function replace_keys() {
    key_store.pq_secret = btoa(String.fromCharCode(...new Uint8Array(2400)));
    key_store.write_key_id = "second";
  }

  function marked_ids() {
    return calendar_sync_engine
      .legacy_event_rows()
      .map((item) => item.id)
      .sort();
  }

  function batch_ids() {
    return post.mock.calls
      .filter((call) => String(call[0]).endsWith("/batch"))
      .flatMap((call) =>
        (call[1] as { operations: { event_id: string }[] }).operations.map(
          (item) => item.event_id,
        ),
      )
      .sort();
  }

  async function migrate() {
    const { migrate_legacy_calendar_blobs } = await import(
      "@/services/calendar/blob_migration"
    );

    return migrate_legacy_calendar_blobs();
  }

  beforeEach(async () => {
    const { reset_blob_migration_state } = await import(
      "@/services/calendar/blob_migration"
    );
    const { calendar_mutation_queue } = await import(
      "@/services/calendar/mutation_queue"
    );

    reset_blob_migration_state();
    calendar_mutation_queue.reset();
    post.mockResolvedValue(ok({ results: [] }));
    put.mockResolvedValue(
      ok({ id: "evt-1", version: 2, updated_at: "2026-10-09T13:00:00.000Z" }),
    );
  });

  it("marks readable rows and skips failed and rolled back ones", async () => {
    key_store.missing_key_ids.add("lost");
    await load([row("evt-1"), row("evt-2", "lost"), row("evt-3")]);
    apply_synced_tombstones({ event: { "evt-3": 2000 }, calendar: {} });

    expect(marked_ids()).toEqual([]);

    replace_keys();

    expect(await calendar_sync_engine.mark_rows_for_reseal()).toBe(true);
    expect(marked_ids()).toEqual(["evt-1"]);
  });

  it("stops marking when the account is reset", async () => {
    await load([row("evt-1")]);
    replace_keys();

    const marking = calendar_sync_engine.mark_rows_for_reseal();

    calendar_sync_engine.reset();

    expect(await marking).toBe(false);
    expect(marked_ids()).toEqual([]);
  });

  it("saves loaded rows again after the key changes", async () => {
    await load([row("evt-1"), row("evt-2")]);
    await migrate();

    expect(batch_ids()).toEqual([]);

    replace_keys();
    await migrate();

    expect(batch_ids()).toEqual(["evt-1", "evt-2"]);
  });

  it("leaves out a row edited while the batch was being prepared", async () => {
    await load([row("evt-1"), row("evt-2")]);
    await migrate();

    const { calendar_mutation_queue } = await import(
      "@/services/calendar/mutation_queue"
    );
    const edited = row("evt-1").encrypted_blob.replace("evt-1", "Edited");

    key_store.on_encrypt = async (title) => {
      if (title !== "evt-2") return;
      key_store.on_encrypt = null;
      await calendar_mutation_queue.submit({
        kind: "event_update",
        event_id: "evt-1",
        calendar_id: "cal-1",
        encrypted_blob: edited,
        blob_nonce: "nonce-edit",
        expected_version: 1,
      });
    };
    replace_keys();
    await migrate();

    expect(batch_ids()).toEqual(["evt-2"]);
    expect(
      calendar_sync_engine.get_event_row("evt-1")?.encrypted_blob,
    ).toBe(edited);
  });
});
