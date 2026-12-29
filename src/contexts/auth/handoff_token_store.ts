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
  safe_session_get,
  safe_session_remove,
  safe_session_set,
} from "@/lib/safe_storage";

const HANDOFF_TOKEN_KEY_PREFIX = "aster_handoff_token_";
const HANDOFF_CSRF_KEY_PREFIX = "aster_handoff_csrf_";

export function save_handoff_token(
  user_id: string,
  access_token: string,
): void {
  safe_session_set(HANDOFF_TOKEN_KEY_PREFIX + user_id, access_token);
}

export function read_handoff_token(user_id: string): string | null {
  return safe_session_get(HANDOFF_TOKEN_KEY_PREFIX + user_id);
}

export function clear_handoff_token(user_id: string): void {
  safe_session_remove(HANDOFF_TOKEN_KEY_PREFIX + user_id);
  safe_session_remove(HANDOFF_CSRF_KEY_PREFIX + user_id);
}

export function save_handoff_csrf(user_id: string, csrf_token: string): void {
  safe_session_set(HANDOFF_CSRF_KEY_PREFIX + user_id, csrf_token);
}

export function read_handoff_csrf(user_id: string): string | null {
  return safe_session_get(HANDOFF_CSRF_KEY_PREFIX + user_id);
}
