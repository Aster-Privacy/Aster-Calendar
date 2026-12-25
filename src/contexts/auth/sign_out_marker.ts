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
import { sha256 } from "@noble/hashes/sha2.js";

import {
  safe_local_get,
  safe_local_remove,
  safe_local_set,
} from "@/lib/safe_storage";

export const SIGN_OUT_MARKER_KEY = "aster_finish_sign_out";

export const SIGN_OUT_MARK_BLOCK_MS = 30 * 24 * 60 * 60 * 1000;

const MARKS_PATTERN = /^([0-9a-f]{64}(?:,[0-9a-f]{64})*)@(\d{1,15})$/;

interface StoredMarks {
  marks: string[];
  saved_at: number;
}

export function session_mark(session_id: string): string {
  return Array.from(sha256(new TextEncoder().encode(session_id)))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function csrf_session_mark(csrf_token: string): string | null {
  const end = csrf_token.indexOf(":");

  return end > 0 ? session_mark(csrf_token.slice(0, end)) : null;
}

export function is_marked_csrf(csrf_token: string, marks: string[]): boolean {
  const mark = csrf_session_mark(csrf_token);

  return mark !== null && marks.includes(mark);
}

function read_stored_marks(): StoredMarks | null {
  const match = MARKS_PATTERN.exec(safe_local_get(SIGN_OUT_MARKER_KEY) ?? "");

  return match
    ? { marks: match[1].split(","), saved_at: Number(match[2]) }
    : null;
}

export function read_sign_out_marks(): string[] {
  return read_stored_marks()?.marks ?? [];
}

export function has_unfinished_sign_out(): boolean {
  return read_sign_out_marks().length > 0;
}

export function sign_out_blocks_auto_sign_in(
  read_csrf_tokens: () => string[],
  now: number = Date.now(),
): boolean {
  const stored = read_stored_marks();

  if (!stored) return false;

  const age = now - stored.saved_at;

  if (age >= 0 && age < SIGN_OUT_MARK_BLOCK_MS) return true;

  return read_csrf_tokens().some(
    (token) =>
      csrf_session_mark(token) === null || is_marked_csrf(token, stored.marks),
  );
}

export function save_sign_out_marks(marks: string[]): void {
  if (marks.length === 0) return;
  safe_local_set(
    SIGN_OUT_MARKER_KEY,
    `${[...new Set(marks)].join(",")}@${Date.now()}`,
  );
}

export function clear_sign_out_marks(): void {
  safe_local_remove(SIGN_OUT_MARKER_KEY);
}
