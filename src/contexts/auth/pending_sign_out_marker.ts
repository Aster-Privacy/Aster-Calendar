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

export const PENDING_SIGN_OUT_KEY = "aster_pending_sign_out";
export const PENDING_SIGN_OUT_ATTEMPTS = 3;

export type PendingSignOut = { attempts?: number } & (
  | { kind: "all" }
  | { kind: "account"; account_id: string; survivor_id: string }
);

export function write_pending_sign_out(pending: PendingSignOut): void {
  safe_local_set(PENDING_SIGN_OUT_KEY, JSON.stringify(pending));
}

export function clear_pending_sign_out(): void {
  safe_local_remove(PENDING_SIGN_OUT_KEY);
}

function is_id(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

export function read_pending_sign_out(): PendingSignOut | null {
  const raw = safe_local_get(PENDING_SIGN_OUT_KEY);

  if (raw === null) return null;

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== "object" || parsed === null) return { kind: "all" };
    const record = parsed as Record<string, unknown>;
    const attempts =
      typeof record.attempts === "number" && record.attempts > 0
        ? Math.floor(record.attempts)
        : 0;
    const counted = attempts > 0 ? { attempts } : {};

    if (
      record.kind === "account" &&
      is_id(record.account_id) &&
      is_id(record.survivor_id)
    ) {
      return {
        kind: "account",
        account_id: record.account_id,
        survivor_id: record.survivor_id,
        ...counted,
      };
    }

    return { kind: "all", ...counted };
  } catch {
    return { kind: "all" };
  }
}

export function keep_pending_sign_out(pending: PendingSignOut): void {
  const attempts = (pending.attempts ?? 0) + 1;

  if (attempts < PENDING_SIGN_OUT_ATTEMPTS) {
    write_pending_sign_out({ ...pending, attempts });
  } else {
    clear_pending_sign_out();
  }
}

export function release_kept_sign_out(account_id: string): void {
  const pending = read_pending_sign_out();

  if (!pending?.attempts) return;
  if (pending.kind === "account" && pending.account_id !== account_id) return;
  clear_pending_sign_out();
}
