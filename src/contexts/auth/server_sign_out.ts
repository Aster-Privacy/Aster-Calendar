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
import { ignore_error } from "@/lib/ignore_error";
import { safe_local_remove } from "@/lib/safe_storage";
import {
  get_account_tokens,
  get_all_accounts,
} from "@/services/account_manager";
import { api_client } from "@/services/api/client";
import {
  API_BASE_URL,
  CLIENT_PLATFORM_HEADER,
  CLIENT_VAULT_LEVEL,
  GUARD_HEADER,
  REFRESH_TOKEN_REVOKED_SERVER_CODE,
  VAULT_LEVEL_HEADER,
  with_declared_platform,
} from "@/services/api/client/helpers";
import { token_subject } from "@/services/api/client/token_subject";
import { get_csrf_token_from_cookie } from "@/services/api/csrf";
import {
  device_retrieve_strict,
  device_store,
} from "@/services/crypto/secure_storage";
import {
  get_effective_base_url,
  routed_fetch,
} from "@/services/routing/routing_provider";

export const SERVER_SIGN_OUT_KEY = "aster_server_sign_out";
export const SERVER_SIGN_OUT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

const REQUEST_TIMEOUT_MS = 15000;
const HOLD_TIMEOUT_MS = 1000;
const STORE_LOCK = "aster_server_sign_out_store";
const FINISH_LOCK = "aster_server_sign_out_finish";
export const REFRESH_PATH = "/core/v1/auth/refresh";
export const SIGN_OUT_PATH = "/core/v1/auth/logout";

export interface ServerSignOut {
  id: string;
  account_id: string;
  refresh_token: string | null;
  access_token: string | null;
  csrf_token: string | null;
  created_at: number;
}

type Outcome = "ended" | "keep";

interface RefreshedSession {
  csrf_token?: string;
  access_token?: string;
  refresh_token?: string;
}

let store_chain: Promise<unknown> = Promise.resolve();
let finish_in_flight: Promise<void> | null = null;
let retries_started = false;
let memory_only = false;
const page_entries = new Map<string, ServerSignOut>();

function lock_manager(): LockManager | null {
  return typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks
    : null;
}

function with_store<T>(work: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const locks = lock_manager();

    if (!locks) return work();

    return (await locks.request(STORE_LOCK, work)) as T;
  };
  const next = store_chain.then(run, run);

  store_chain = next.catch(() => undefined);

  return next;
}

function is_token(value: unknown): value is string | null {
  return value === null || (typeof value === "string" && value.length > 0);
}

function is_server_sign_out(value: unknown): value is ServerSignOut {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;

  return (
    typeof entry.id === "string" &&
    typeof entry.account_id === "string" &&
    is_token(entry.refresh_token) &&
    is_token(entry.access_token) &&
    is_token(entry.csrf_token) &&
    typeof entry.created_at === "number"
  );
}

function remember(entries: ServerSignOut[]): void {
  for (const entry of entries) page_entries.set(entry.id, entry);
}

async function load_stored_entries(): Promise<ServerSignOut[]> {
  try {
    const stored = await device_retrieve_strict<unknown>(SERVER_SIGN_OUT_KEY);

    return Array.isArray(stored) ? stored.filter(is_server_sign_out) : [];
  } catch (caught) {
    ignore_error("contexts/auth/server_sign_out:load_stored_entries", caught);

    return [];
  }
}

async function load_entries(): Promise<ServerSignOut[]> {
  if (memory_only) return [...page_entries.values()];

  const stored = await load_stored_entries();

  remember(stored);

  return memory_only ? [...page_entries.values()] : stored;
}

async function save_entries(entries: ServerSignOut[]): Promise<void> {
  remember(entries);

  if (memory_only || entries.length === 0) {
    safe_local_remove(SERVER_SIGN_OUT_KEY);

    return;
  }

  await device_store(SERVER_SIGN_OUT_KEY, entries);

  if (memory_only) safe_local_remove(SERVER_SIGN_OUT_KEY);
}

function settle_within<T>(task: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    task.catch((caught) => {
      ignore_error("contexts/auth/server_sign_out:settle_within", caught);

      return null;
    }),
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), ms);
    }),
  ]);
}

export function read_server_sign_outs(): Promise<ServerSignOut[]> {
  return with_store(load_entries);
}

export async function read_server_sign_outs_for_wipe(): Promise<
  ServerSignOut[]
> {
  const stored = await settle_within(
    read_server_sign_outs(),
    HOLD_TIMEOUT_MS,
  );

  return stored ?? [...page_entries.values()];
}

export async function restore_server_sign_outs(
  entries: ServerSignOut[],
): Promise<void> {
  if (entries.length === 0) return;
  const latest = entries.map((entry) => page_entries.get(entry.id) ?? entry);

  remember(latest);

  await with_store(async () => {
    const current = await load_entries();
    const known = new Set(current.map((entry) => entry.id));

    await save_entries([
      ...current,
      ...latest.filter((entry) => !known.has(entry.id)),
    ]);
  });
}

export async function restore_server_sign_outs_after_wipe(
  entries: ServerSignOut[],
): Promise<void> {
  await settle_within(restore_server_sign_outs(entries), HOLD_TIMEOUT_MS);
}

export async function keep_server_sign_outs_in_memory(): Promise<void> {
  memory_only = true;
  remember(
    (await settle_within(load_stored_entries(), HOLD_TIMEOUT_MS)) ?? [],
  );
  safe_local_remove(SERVER_SIGN_OUT_KEY);
}

export async function release_server_sign_out(id: string): Promise<void> {
  await with_store(async () => {
    const current = await load_entries();
    const kept = current.filter((entry) => entry.id !== id);

    page_entries.delete(id);
    if (kept.length !== current.length) await save_entries(kept);
  });
}

export async function finish_sign_out_online(
  id: string | null,
  request: Promise<{ error?: string }>,
): Promise<void> {
  const response = await request;

  if (id && !response.error) await release_server_sign_out(id);
}

async function save_renewed_session(
  id: string,
  renewed: Pick<
    ServerSignOut,
    "refresh_token" | "access_token" | "csrf_token"
  >,
): Promise<void> {
  await with_store(async () => {
    const current = await load_entries();

    if (!current.some((entry) => entry.id === id)) return;

    await save_entries(
      current.map((entry) =>
        entry.id === id ? { ...entry, ...renewed } : entry,
      ),
    );
  });
}

function owned_token(token: string | null, account_id: string): string | null {
  return token && token_subject(token) === account_id ? token : null;
}

async function build_entry(
  account_id: string,
  is_current: boolean,
): Promise<ServerSignOut | null> {
  const active_refresh = owned_token(
    api_client.get_active_refresh_token(),
    account_id,
  );
  const active_access = owned_token(api_client.get_access_token(), account_id);
  const cookie_csrf = get_csrf_token_from_cookie();
  const stored = await get_account_tokens(account_id).catch(() => ({
    access_token: null,
    refresh_token: null,
  }));
  const refresh_token = active_refresh || stored.refresh_token || null;
  const access_token =
    active_access || (is_current ? stored.access_token : null) || null;
  const csrf_token = access_token ? cookie_csrf || null : null;

  if (!refresh_token && !(access_token && csrf_token)) return null;

  return {
    id: crypto.randomUUID(),
    account_id,
    refresh_token,
    access_token: csrf_token ? access_token : null,
    csrf_token,
    created_at: Date.now(),
  };
}

export async function hold_server_sign_out(
  account_id: string | null | undefined,
): Promise<string | null> {
  if (!account_id) return null;

  const held = async (): Promise<string | null> => {
    const entry = await build_entry(account_id, true);

    if (!entry) return null;
    await restore_server_sign_outs([entry]);

    return entry.id;
  };

  return settle_within(held(), HOLD_TIMEOUT_MS);
}

export async function hold_every_server_sign_out(
  current_account_id: string | null | undefined,
): Promise<string | null> {
  const held = async (): Promise<string | null> => {
    const current = current_account_id
      ? await build_entry(current_account_id, true)
      : null;

    if (current) remember([current]);

    const accounts = await get_all_accounts().catch(() => []);
    const other_ids = new Set(accounts.map((account) => account.id));

    if (current_account_id) other_ids.delete(current_account_id);

    const others = await Promise.all(
      [...other_ids].map((id) => build_entry(id, false)),
    );
    const entries = [current, ...others].filter(
      (entry): entry is ServerSignOut => entry !== null,
    );

    await restore_server_sign_outs(entries);

    return current?.id ?? null;
  };

  return settle_within(held(), HOLD_TIMEOUT_MS);
}

export async function post_detached(
  path: string,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
  credentials: RequestCredentials = "omit",
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await routed_fetch(
      `${get_effective_base_url(API_BASE_URL)}${path}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Aster-Client": CLIENT_PLATFORM_HEADER,
          "X-Aster-Client-Level": "1",
          [VAULT_LEVEL_HEADER]: CLIENT_VAULT_LEVEL,
          [GUARD_HEADER]: "1",
          ...headers,
        },
        body: with_declared_platform(path, JSON.stringify(body)),
        credentials,
        signal: controller.signal,
      },
    );
  } finally {
    clearTimeout(timer);
  }
}

function post_sign_out(
  access_token: string,
  csrf_token: string,
): Promise<Response> {
  return post_detached(
    SIGN_OUT_PATH,
    {},
    {
      Authorization: `Bearer ${access_token}`,
      "X-CSRF-Token": csrf_token,
    },
  );
}

function is_refused(response: Response): boolean {
  return response.status === 401 || response.status === 403;
}

async function is_session_over(response: Response): Promise<boolean> {
  if (response.status !== 401) return false;

  const body = (await response.json().catch(() => null)) as {
    code?: unknown;
  } | null;

  return body?.code === REFRESH_TOKEN_REVOKED_SERVER_CODE;
}

async function end_session(entry: ServerSignOut): Promise<Outcome> {
  if (entry.access_token && entry.csrf_token) {
    const response = await post_sign_out(entry.access_token, entry.csrf_token);

    if (response.ok) return "ended";
    if (!is_refused(response)) return "keep";
  }

  const refresh_token = owned_token(entry.refresh_token, entry.account_id);

  if (!refresh_token) return "keep";

  const saved = { refresh_token, expected_user_id: entry.account_id };
  const direct = await post_detached(SIGN_OUT_PATH, saved);

  if (direct.ok) return "ended";
  if (!is_refused(direct)) return "keep";

  const refreshed = await post_detached(REFRESH_PATH, saved);

  if (!refreshed.ok) {
    const is_over =
      direct.status !== 403 && (await is_session_over(refreshed));

    return is_over ? "ended" : "keep";
  }

  const session = (await refreshed.json()) as RefreshedSession;
  const access_token = session.access_token || null;
  const csrf_token = session.csrf_token || null;

  await save_renewed_session(entry.id, {
    refresh_token: session.refresh_token || refresh_token,
    access_token,
    csrf_token,
  });

  if (!access_token || !csrf_token) return "keep";

  const response = await post_sign_out(access_token, csrf_token);

  return response.ok ? "ended" : "keep";
}

function is_too_old(entry: ServerSignOut): boolean {
  return Date.now() - entry.created_at >= SERVER_SIGN_OUT_MAX_AGE_MS;
}

async function finish_each(): Promise<void> {
  for (const entry of await read_server_sign_outs()) {
    let outcome: Outcome = "keep";

    if (is_too_old(entry)) {
      outcome = "ended";
    } else {
      try {
        outcome = await end_session(entry);
      } catch (caught) {
        ignore_error("contexts/auth/server_sign_out:finish_each", caught);
      }
    }

    if (outcome === "ended") await release_server_sign_out(entry.id);
  }
}

async function finish_once(): Promise<void> {
  const locks = lock_manager();

  if (!locks) return finish_each();

  await locks.request(FINISH_LOCK, { ifAvailable: true }, async (lock) => {
    if (lock) await finish_each();
  });
}

export function finish_server_sign_outs(): Promise<void> {
  finish_in_flight ??= finish_once()
    .catch((caught) =>
      ignore_error(
        "contexts/auth/server_sign_out:finish_server_sign_outs",
        caught,
      ),
    )
    .finally(() => {
      finish_in_flight = null;
    });

  return finish_in_flight;
}

export function start_server_sign_out_retries(): void {
  void finish_server_sign_outs();

  if (retries_started || typeof window === "undefined") return;
  retries_started = true;
  window.addEventListener("online", () => void finish_server_sign_outs());
}
