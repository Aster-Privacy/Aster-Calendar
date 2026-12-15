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
  safe_local_get,
  safe_local_remove,
  safe_local_set,
} from "@/lib/safe_storage";

export const UNREADABLE_NOTICE_DISMISSED_PREFIX =
  "calendar_unreadable_notice_dismissed:";
export const UNREADABLE_NOTICE_CHANGED_EVENT =
  "aster:calendar-unreadable-notice-changed";

function storage_key(account_id: string): string {
  return `${UNREADABLE_NOTICE_DISMISSED_PREFIX}${account_id}`;
}

function fnv1a_hex(input: string): string {
  let hash = 0x811c9dc5;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return hash.toString(16).padStart(8, "0");
}

export function unreadable_notice_signature(
  calendar_ids: readonly string[],
  event_ids: readonly string[],
): string {
  if (calendar_ids.length === 0 && event_ids.length === 0) return "";

  const parts = [
    ...[...new Set(calendar_ids)].sort().map((id) => `c:${id}`),
    ...[...new Set(event_ids)].sort().map((id) => `e:${id}`),
  ];

  return `${parts.length}-${fnv1a_hex(parts.join("|"))}`;
}

export function is_unreadable_notice_dismissed(
  account_id: string | null,
  signature: string,
): boolean {
  if (!account_id || !signature) return false;

  return safe_local_get(storage_key(account_id)) === signature;
}

function notify_changed(): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(UNREADABLE_NOTICE_CHANGED_EVENT));
}

export function dismiss_unreadable_notice(
  account_id: string | null,
  signature: string,
): void {
  if (!account_id || !signature) return;

  safe_local_set(storage_key(account_id), signature);
  notify_changed();
}

export function clear_unreadable_notice_dismissal(
  account_id: string | null,
): void {
  if (!account_id) return;

  safe_local_remove(storage_key(account_id));
  notify_changed();
}
