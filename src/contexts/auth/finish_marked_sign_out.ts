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
import { with_timeout } from "./auth_helpers";
import {
  REFRESH_PATH,
  SIGN_OUT_PATH,
  post_detached,
} from "./server_sign_out";
import {
  clear_sign_out_marks,
  csrf_session_mark,
  has_unfinished_sign_out,
  is_marked_csrf,
  read_sign_out_marks,
  session_mark,
} from "./sign_out_marker";

import { ignore_error } from "@/lib/ignore_error";
import { api_client } from "@/services/api/client";
import { token_session_id } from "@/services/api/client/token_subject";
import { read_csrf_cookies } from "@/services/api/csrf";

const BOOT_BUDGET_MS = 3000;
const FINISH_LOCK = "aster_finish_sign_out";

type Outcome = "ended" | "keep";
type CookieOwner = "nobody" | "marked" | "other" | "mixed";

let finish_in_flight: Promise<void> | null = null;
let retries_started = false;

function open_session_marks(): string[] {
  const session_id =
    token_session_id(api_client.get_access_token()) ??
    token_session_id(api_client.get_active_refresh_token());

  if (session_id) return [session_mark(session_id)];

  return read_csrf_cookies()
    .map(csrf_session_mark)
    .filter((mark): mark is string => mark !== null);
}

export function current_session_marks(): string[] {
  return [...new Set([...read_sign_out_marks(), ...open_session_marks()])];
}

function cookie_owner(tokens: string[], marks: string[]): CookieOwner {
  if (tokens.length === 0) return "nobody";

  const marked = tokens.filter((token) => is_marked_csrf(token, marks)).length;

  if (marked === 0) return "other";

  return marked === tokens.length ? "marked" : "mixed";
}

function post_cookie_sign_out(csrf_token: string): Promise<Response> {
  return post_detached(
    SIGN_OUT_PATH,
    {},
    { "X-CSRF-Token": csrf_token },
    "include",
  );
}

async function end_marked_session(marks: string[]): Promise<Outcome> {
  const cookies = read_csrf_cookies();
  const owner = cookie_owner(cookies, marks);

  if (owner === "other") return "ended";
  if (owner === "mixed") return "keep";

  if (owner === "marked") {
    const response = await post_cookie_sign_out(cookies[0]);

    if (response.ok) return "ended";
    if (response.status !== 401 && response.status !== 403) return "keep";

    const latest = cookie_owner(read_csrf_cookies(), marks);

    if (latest === "other") return "ended";
    if (latest === "mixed") return "keep";
  }

  const refreshed = await post_detached(REFRESH_PATH, {}, {}, "include");

  if (refreshed.status === 401) return "ended";
  if (!refreshed.ok) return "keep";

  const session = (await refreshed.json().catch(() => null)) as {
    csrf_token?: unknown;
  } | null;
  const current = read_csrf_cookies();
  const renewed =
    typeof session?.csrf_token === "string" ? [session.csrf_token] : current;
  const renewed_owner = cookie_owner(renewed, marks);

  if (renewed_owner === "other") return "ended";
  if (renewed_owner !== "marked") return "keep";
  if (current.some((token) => !is_marked_csrf(token, marks))) return "keep";

  return (await post_cookie_sign_out(renewed[0])).ok ? "ended" : "keep";
}

async function finish_marks(): Promise<void> {
  const marks = read_sign_out_marks();

  if (marks.length === 0) return;
  if ((await end_marked_session(marks)) === "ended") clear_sign_out_marks();
}

async function finish_once(): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.locks) {
    return finish_marks();
  }

  await navigator.locks.request(
    FINISH_LOCK,
    { ifAvailable: true },
    async (lock) => {
      if (lock) await finish_marks();
    },
  );
}

export function finish_marked_sign_out(): Promise<void> {
  finish_in_flight ??= finish_once()
    .catch((caught) =>
      ignore_error(
        "contexts/auth/finish_marked_sign_out:finish_marked_sign_out",
        caught,
      ),
    )
    .finally(() => {
      finish_in_flight = null;
    });

  return finish_in_flight;
}

export async function finish_marked_sign_out_at_boot(): Promise<void> {
  if (!retries_started && typeof window !== "undefined") {
    retries_started = true;
    window.addEventListener("online", () => void finish_marked_sign_out());
  }
  if (!has_unfinished_sign_out()) return;

  await with_timeout(finish_marked_sign_out(), BOOT_BUDGET_MS);
}
