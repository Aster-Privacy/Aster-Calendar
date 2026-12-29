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
import {
  create_session_renewal,
  renewal_delay_ms,
  type SessionRenewal,
} from "./session_renewal";
import {
  clear_handoff_token,
  read_handoff_csrf,
  read_handoff_token,
  save_handoff_csrf,
  save_handoff_token,
} from "./handoff_token_store";
import type { EncryptedVault } from "@/services/crypto/key_manager";
import type { User } from "@/services/account_manager";

import { sign_out_blocks_auto_sign_in } from "./sign_out_marker";
import { decrypt_vault_with_lock } from "./vault_decryption";

import {
  AUTO_SIGN_IN_BUDGET_MS,
  HandoffUnavailableError,
  open_bridge_channel,
  renew_sibling_session,
  request_sibling_session,
  request_sibling_session_auto,
} from "@/lib/session_handoff/session_handoff_client";
import {
  generate_grant_id,
  local_grant_storage,
  write_grant,
} from "@/lib/session_handoff/session_handoff_grant";
import {
  get_handoff_sibling_origin,
  is_handoff_grant_id,
  is_handoff_user_id,
  type HandoffSession,
} from "@/lib/session_handoff/session_handoff_protocol";
import { ignore_error } from "@/lib/ignore_error";
import {
  safe_local_get,
  safe_local_remove,
  safe_local_set,
  safe_session_get,
  safe_session_remove,
  safe_session_set,
} from "@/lib/safe_storage";
import { has_tauri_runtime } from "@/lib/tauri_runtime";
import { api_client } from "@/services/api/client";
import { API_BASE_URL } from "@/services/api/client/helpers";
import {
  get_csrf_token_from_cookie,
  read_csrf_cookies,
  set_csrf_token,
  clear_csrf_cache,
} from "@/services/api/csrf";
import { verify_auth_status } from "@/services/api/auth";
import { get_app_lock_config } from "@/services/app_lock_store";

const SKIPPED_PATH_PREFIXES = [
  "/register",
  "/signup",
  "/invite",
  "/forgot-password",
  "/guard/veto",
  "/cancel",
  "/reset-password",
  "/link-device",
  "/family",
  "/view",
  "/book",
];

export const HANDOFF_GRANT_HASH_PREFIX = "#handoff=";

const PENDING_GRANT_KEY = "aster_session_handoff_grant";
const PANEL_GRANT_TTL_MS = 60 * 1000;
const SHARED_ACCOUNT_MARKER_PREFIX = "astermail_shared_grant_epoch_";
const AUTO_SIGN_IN_PAUSED_KEY = "aster:sibling_auto_sign_in_paused";
const AUTO_SIGN_IN_ATTEMPT_KEY = "aster:sibling_auto_sign_in_attempt";
const AUTO_SIGN_IN_RETRY_GAP_MS = 15_000;

export interface SiblingSessionLogin {
  user: User;
  vault: EncryptedVault;
  passphrase: string;
  encrypted_vault: string;
  vault_nonce: string;
  access_token?: string;
  csrf_token?: string;
}

export function can_attempt_sibling_handoff(pathname: string): boolean {
  if (typeof window === "undefined") return false;
  if (has_tauri_runtime()) return false;
  if (sibling_app_origin() === null) return false;

  return !SKIPPED_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function has_sibling_session_cookie(): boolean {
  return get_csrf_token_from_cookie() !== null;
}

export function sibling_app_origin(): string | null {
  if (typeof window === "undefined") return null;
  if (has_tauri_runtime()) return null;

  return get_handoff_sibling_origin(window.location.origin);
}

function take_hash_grant(): string | null {
  const { hash, pathname, search } = window.location;

  if (!hash.startsWith(HANDOFF_GRANT_HASH_PREFIX)) return null;

  window.history.replaceState(window.history.state, "", pathname + search);

  const grant = hash.slice(HANDOFF_GRANT_HASH_PREFIX.length);

  return is_handoff_grant_id(grant) ? grant : null;
}

export function has_pending_handoff_grant(): boolean {
  if (typeof window === "undefined") return false;

  const { hash } = window.location;

  if (
    hash.startsWith(HANDOFF_GRANT_HASH_PREFIX) &&
    is_handoff_grant_id(hash.slice(HANDOFF_GRANT_HASH_PREFIX.length))
  ) {
    return true;
  }

  return is_handoff_grant_id(safe_session_get(PENDING_GRANT_KEY));
}

export function should_attempt_boot_handoff(
  has_current_account: boolean,
): boolean {
  return !has_current_account || has_pending_handoff_grant();
}

export function take_pending_handoff_grant(): string | null {
  const from_hash = take_hash_grant();
  const stored = safe_session_get(PENDING_GRANT_KEY);

  if (stored !== null) safe_session_remove(PENDING_GRANT_KEY);
  if (from_hash) return from_hash;

  return is_handoff_grant_id(stored) ? stored : null;
}

export function pause_sibling_auto_sign_in(): void {
  safe_local_set(AUTO_SIGN_IN_PAUSED_KEY, "1");
}

export function resume_sibling_auto_sign_in(): void {
  safe_local_remove(AUTO_SIGN_IN_PAUSED_KEY);
  safe_session_remove(AUTO_SIGN_IN_PAUSED_KEY);
}

export function is_sibling_auto_sign_in_paused(): boolean {
  return (
    safe_local_get(AUTO_SIGN_IN_PAUSED_KEY) !== null ||
    safe_session_get(AUTO_SIGN_IN_PAUSED_KEY) === "1"
  );
}

function claim_auto_sign_in_attempt(now: number): boolean {
  const last = Number.parseInt(
    safe_session_get(AUTO_SIGN_IN_ATTEMPT_KEY) ?? "",
    10,
  );

  if (
    Number.isFinite(last) &&
    now >= last &&
    now - last < AUTO_SIGN_IN_RETRY_GAP_MS
  ) {
    return false;
  }

  return safe_session_set(AUTO_SIGN_IN_ATTEMPT_KEY, String(now));
}

function visible_csrf_tokens(): string[] {
  const active = get_csrf_token_from_cookie();

  return active ? [active, ...read_csrf_cookies()] : read_csrf_cookies();
}

export function can_attempt_auto_sign_in(): boolean {
  if (is_sibling_auto_sign_in_paused()) return false;
  if (sign_out_blocks_auto_sign_in(visible_csrf_tokens)) return false;
  if (!has_sibling_session_cookie()) return false;

  return claim_auto_sign_in_attempt(Date.now());
}

export async function fetch_cookie_user_id(
  fetch_me: typeof fetch = fetch,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTO_SIGN_IN_BUDGET_MS);

  try {
    const response = await fetch_me(`${API_BASE_URL}/core/v1/auth/me`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      redirect: "error",
      headers: {
        Accept: "application/json",
        "X-Aster-Client": "web",
      },
      signal: controller.signal,
    });

    if (response.status !== 200) return null;

    const body = (await response.json()) as { user_id?: unknown } | null;
    const user_id = body?.user_id;

    return is_handoff_user_id(user_id) ? user_id : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function is_shared_account(user_id: string): boolean {
  try {
    return (
      window.localStorage.getItem(SHARED_ACCOUNT_MARKER_PREFIX + user_id) !==
      null
    );
  } catch {
    return true;
  }
}

export function mint_panel_handoff_grant(audience: string): string | null {
  if (typeof window === "undefined" || has_tauri_runtime()) return null;
  if (get_handoff_sibling_origin(window.location.origin) !== audience) {
    return null;
  }

  const user_id = api_client.get_cached_user_info()?.user_id;

  if (!user_id) return null;
  if (is_shared_account(user_id)) return null;
  if (get_app_lock_config(user_id) !== null) return null;

  const grant = generate_grant_id();
  const now = Date.now();
  const written = write_grant(
    local_grant_storage,
    grant,
    {
      user_id,
      audience,
      expires_at: now + PANEL_GRANT_TTL_MS,
      state: "approved",
    },
    now,
  );

  return written ? grant : null;
}

export function sibling_app_launch_url(target: string): string {
  let url: URL;

  try {
    url = new URL(target);
  } catch {
    return target;
  }

  if (url.origin !== sibling_app_origin()) return target;

  const grant = mint_panel_handoff_grant(url.origin);

  if (!grant) return target;

  url.hash = HANDOFF_GRANT_HASH_PREFIX + grant;

  return url.href;
}

const ME_TIMEOUT_MS = 4000;

async function confirm_token_session(
  access_token: string,
  expected_user_id: string,
  fetch_me: typeof fetch = fetch,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ME_TIMEOUT_MS);

  try {
    const response = await fetch_me(`${API_BASE_URL}/core/v1/auth/me`, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${access_token}`,
        "X-Aster-Expected-User": expected_user_id,
        "X-Aster-Client": "web",
      },
      signal: controller.signal,
    });

    if (response.status === 429 || response.status >= 500) {
      throw new HandoffUnavailableError();
    }
    if (response.status !== 200) return null;

    const me = (await response.json()) as { user_id?: unknown } | null;

    return typeof me?.user_id === "string" && me.user_id === expected_user_id
      ? me.user_id
      : null;
  } finally {
    clearTimeout(timer);
  }
}

export async function verify_token_session(
  access_token: string,
  expected_user_id: string,
  fetch_me: typeof fetch = fetch,
): Promise<string | null> {
  try {
    return await confirm_token_session(
      access_token,
      expected_user_id,
      fetch_me,
    );
  } catch {
    return null;
  }
}

async function verify_server_session(
  access_token?: string,
  expected_user_id?: string,
): Promise<string | null> {
  if (access_token && expected_user_id) {
    return verify_token_session(access_token, expected_user_id);
  }

  const valid = await verify_auth_status();

  if (!valid) return null;

  return api_client.get_cached_user_info()?.user_id ?? null;
}

let active_renewal: SessionRenewal | null = null;

const renewed_csrf = new Map<string, string>();

export async function renew_handoff_token(
  user_id: string,
  access_token: string,
): Promise<string | null> {
  const session = await renew_sibling_session(
    {
      origin: window.location.origin,
      has_session_cookie: has_sibling_session_cookie,
      verify_server_session: (token) =>
        confirm_token_session(token ?? "", user_id),
      has_local_lock: (id) => get_app_lock_config(id) !== null,
      open_channel: open_bridge_channel,
    },
    user_id,
    access_token,
  );

  if (session?.access_token && session.csrf_token) {
    renewed_csrf.set(session.access_token, session.csrf_token);
  }

  return session?.access_token ?? null;
}

function adopt_renewed_csrf(user_id: string, access_token: string): void {
  const csrf_token = renewed_csrf.get(access_token);

  renewed_csrf.clear();
  if (csrf_token) adopt_handoff_csrf(user_id, csrf_token);
}

export function adopt_handoff_csrf(user_id: string, csrf_token: string): void {
  set_csrf_token(csrf_token);
  save_handoff_csrf(user_id, csrf_token);
}

export function stop_handoff_renewal(): void {
  active_renewal?.stop();
  active_renewal = null;
  api_client.set_session_renewer(null);
}

export function start_handoff_renewal(
  user_id: string,
  access_token: string,
  on_failure: () => void,
): SessionRenewal {
  stop_handoff_renewal();

  const renewal = create_session_renewal(
    {
      now: () => Date.now(),
      set_timer: (callback, delay_ms) => setTimeout(callback, delay_ms),
      clear_timer: (handle) => clearTimeout(handle as number),
      on_visible: (callback) => {
        const listener = () => {
          if (document.visibilityState === "visible") callback();
        };

        document.addEventListener("visibilitychange", listener);

        return () => document.removeEventListener("visibilitychange", listener);
      },
      renew: renew_handoff_token,
      is_active_user: (id) => api_client.get_expected_user_id() === id,
      apply_token: (token, id) => {
        save_handoff_token(id, token);
        adopt_renewed_csrf(id, token);
        api_client.set_dev_token(token, undefined, id);
      },
      on_failure: () => {
        if (active_renewal === renewal) {
          active_renewal = null;
          api_client.set_session_renewer(null);
        }
        on_failure();
      },
    },
    user_id,
    access_token,
  );

  active_renewal = renewal;
  save_handoff_token(user_id, access_token);
  api_client.set_session_renewer(() => renewal.renew_now());

  return renewal;
}

export async function resume_handoff_session(
  user_id: string,
  on_failure: () => void,
): Promise<boolean> {
  const stored = read_handoff_token(user_id);

  if (!stored) return false;

  if (
    get_app_lock_config(user_id) !== null ||
    (has_sibling_session_cookie() &&
      (await fetch_cookie_user_id()) === user_id)
  ) {
    clear_handoff_token(user_id);

    return false;
  }

  let token: string | null = stored;
  const stored_csrf = read_handoff_csrf(user_id);

  if (stored_csrf) set_csrf_token(stored_csrf);

  if (renewal_delay_ms(stored, Date.now()) === 0) {
    try {
      token = await renew_handoff_token(user_id, stored);
    } catch (caught) {
      ignore_error(
        "contexts/auth/sibling_session_handoff:resume_handoff_session",
        caught,
      );
    }
  }

  if (!token) {
    clear_handoff_token(user_id);
    clear_csrf_cache();

    return false;
  }

  api_client.set_dev_token(token, undefined, user_id);
  adopt_renewed_csrf(user_id, token);
  start_handoff_renewal(user_id, token, on_failure);

  return true;
}

function blocks_handoff(user_id: string): boolean {
  return get_app_lock_config(user_id) !== null || is_shared_account(user_id);
}

async function obtain_handoff_session(
  grant: string | null,
  expected_user_id: string | undefined,
  allow_auto: boolean,
): Promise<HandoffSession | null> {
  if (grant) {
    return request_sibling_session(
      {
        origin: window.location.origin,
        has_session_cookie: has_sibling_session_cookie,
        verify_server_session: (access_token) =>
          verify_server_session(access_token, expected_user_id),
        has_local_lock: (user_id) => get_app_lock_config(user_id) !== null,
        open_channel: open_bridge_channel,
      },
      { grant, expected_user_id },
    );
  }

  if (!allow_auto || expected_user_id !== undefined) return null;
  if (!can_attempt_auto_sign_in()) return null;

  return request_sibling_session_auto({
    origin: window.location.origin,
    cookie_user_id: () => fetch_cookie_user_id(),
    has_local_lock: blocks_handoff,
    open_channel: open_bridge_channel,
  });
}

export async function obtain_sibling_session(
  pathname: string,
  expected_user_id?: string,
  allow_auto: boolean = false,
): Promise<SiblingSessionLogin | null> {
  if (!can_attempt_sibling_handoff(pathname)) return null;

  const session = await obtain_handoff_session(
    take_pending_handoff_grant(),
    expected_user_id,
    allow_auto,
  );

  if (!session) return null;

  let vault: EncryptedVault | null = null;

  try {
    vault = await decrypt_vault_with_lock(
      session.encrypted_vault,
      session.vault_nonce,
      session.passphrase,
      session.user.id,
    );
  } catch {
    vault = null;
  }

  if (!vault) return null;

  return {
    user: { ...session.user },
    vault,
    passphrase: session.passphrase,
    encrypted_vault: session.encrypted_vault,
    vault_nonce: session.vault_nonce,
    access_token: session.access_token,
    csrf_token: session.csrf_token,
  };
}
