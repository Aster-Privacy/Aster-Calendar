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

const grants = new Map<string, Map<string, string>>();

function grant_key(account_id: string, calendar_id: string): string {
  return "aster_busy_permission:" + JSON.stringify([account_id, calendar_id]);
}

export function prepare_busy_permission(
  account_id: string,
  calendar_id: string,
): () => boolean {
  if (!account_id || !calendar_id) return () => false;

  const key = grant_key(account_id, calendar_id);
  const token = crypto.randomUUID();

  if (!safe_local_set(key, token)) return () => false;

  const entries = grants.get(account_id) ?? new Map<string, string>();

  grants.set(account_id, entries);

  return () => {
    if (grants.get(account_id) !== entries || safe_local_get(key) !== token) {
      return false;
    }
    entries.set(calendar_id, token);

    return true;
  };
}

export function grant_busy_permission(account_id: string, id: string): boolean {
  return prepare_busy_permission(account_id, id)();
}

export function permitted_busy_calendars(
  account_id: string | null,
  calendars: readonly string[],
): string[] {
  if (!account_id) return [];

  const entries = grants.get(account_id);

  if (!entries) return [];

  return calendars.filter((id) => {
    const token = entries.get(id);

    return token !== undefined && token === safe_local_get(grant_key(account_id, id));
  });
}

export function revoke_busy_permission(account_id: string, id: string): void {
  grants.get(account_id)?.delete(id);
  safe_local_remove(grant_key(account_id, id));
}

export function forget_busy_permissions(account_id: string): void {
  grants.delete(account_id);
}

export function retain_busy_permissions(
  account_id: string,
  calendars: readonly string[],
): void {
  const entries = grants.get(account_id);

  if (!entries) return;

  for (const id of entries.keys()) {
    if (!calendars.includes(id)) revoke_busy_permission(account_id, id);
  }
}
