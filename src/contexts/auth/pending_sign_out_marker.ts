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

function is_same_sign_out(left: PendingSignOut, right: PendingSignOut): boolean {
  if (left.kind === "all" || right.kind === "all") {
    return left.kind === right.kind;
  }

  return left.account_id === right.account_id;
}

function store_pending_sign_outs(entries: PendingSignOut[]): void {
  const [first, ...others] = entries;

  if (!first) {
    clear_pending_sign_out();

    return;
  }

  safe_local_set(
    PENDING_SIGN_OUT_KEY,
    JSON.stringify(others.length > 0 ? { ...first, others } : first),
  );
}

function with_newest(
  pending: PendingSignOut,
  entries: PendingSignOut[],
): PendingSignOut[] {
  const rest = entries.filter((entry) => !is_same_sign_out(entry, pending));

  return [
    ...rest.filter((entry) => entry.kind === "all"),
    pending,
    ...rest.filter((entry) => entry.kind === "account"),
  ];
}

export function write_pending_sign_out(pending: PendingSignOut): void {
  const earlier = read_pending_sign_outs().map((entry) =>
    entry.kind === "account" && !entry.attempts
      ? { ...entry, attempts: 1 }
      : entry,
  );

  store_pending_sign_outs(with_newest(pending, earlier));
}

export function clear_pending_sign_out(): void {
  safe_local_remove(PENDING_SIGN_OUT_KEY);
}

function is_id(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function parse_entry(value: unknown): PendingSignOut | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const attempts =
    typeof record.attempts === "number" && record.attempts > 0
      ? Math.floor(record.attempts)
      : 0;
  const counted = attempts > 0 ? { attempts } : {};

  if (record.kind !== "account") return { kind: "all", ...counted };
  if (!is_id(record.account_id) || !is_id(record.survivor_id)) return null;

  return {
    kind: "account",
    account_id: record.account_id,
    survivor_id: record.survivor_id,
    ...counted,
  };
}

export function read_pending_sign_outs(): PendingSignOut[] {
  const raw = safe_local_get(PENDING_SIGN_OUT_KEY);

  if (raw === null) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    const others = (parsed as { others?: unknown } | null)?.others;
    const accounts = (Array.isArray(others) ? others : [])
      .map(parse_entry)
      .filter((entry) => entry?.kind === "account") as PendingSignOut[];

    return [parse_entry(parsed) ?? { kind: "all" }, ...accounts];
  } catch {
    return [{ kind: "all" }];
  }
}

export function read_pending_sign_out(): PendingSignOut | null {
  return read_pending_sign_outs()[0] ?? null;
}

export function is_sign_out_pending(pending: PendingSignOut): boolean {
  return read_pending_sign_outs().some((entry) =>
    is_same_sign_out(entry, pending),
  );
}

export function is_capped_sign_out(pending: PendingSignOut): boolean {
  return (pending.attempts ?? 0) >= PENDING_SIGN_OUT_ATTEMPTS;
}

export function complete_pending_sign_out(pending: PendingSignOut): void {
  if (pending.kind === "all") {
    clear_pending_sign_out();

    return;
  }

  store_pending_sign_outs(
    read_pending_sign_outs().filter(
      (entry) => !is_same_sign_out(entry, pending),
    ),
  );
}

export function keep_pending_sign_out(
  pending: PendingSignOut,
  entries: PendingSignOut[] = read_pending_sign_outs(),
): void {
  const is_listed = entries.some((entry) => is_same_sign_out(entry, pending));

  if (pending.kind === "account" && pending.attempts && !is_listed) return;

  const counted = {
    ...pending,
    attempts: Math.min((pending.attempts ?? 0) + 1, PENDING_SIGN_OUT_ATTEMPTS),
  };

  if (counted.kind === "all" && is_capped_sign_out(counted)) {
    store_pending_sign_outs(entries.filter((entry) => entry.kind !== "all"));
  } else if (is_listed) {
    store_pending_sign_outs(
      entries.map((entry) =>
        is_same_sign_out(entry, pending) ? counted : entry,
      ),
    );
  } else {
    store_pending_sign_outs(with_newest(counted, entries));
  }
}

export function release_kept_sign_out(account_id: string): void {
  const entries = read_pending_sign_outs();
  const remaining = entries.filter(
    (entry) =>
      !entry.attempts ||
      (entry.kind === "account" && entry.account_id !== account_id),
  );

  if (remaining.length < entries.length) store_pending_sign_outs(remaining);
}
