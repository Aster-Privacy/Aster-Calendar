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
import type { StepUpCredentials } from "@/services/api/step_up";

export type BundleStepUpSubmit = (
  credentials: StepUpCredentials,
) => Promise<boolean>;

export interface BundleStepUpRequest {
  identity_key: string;
  submit: BundleStepUpSubmit;
}

type Listener = (request: BundleStepUpRequest) => void;

const ASK_AGAIN_AFTER_MS = 24 * 60 * 60 * 1000;
const DECLINED_AT_PREFIX = "aster_bundle_step_up_declined_at:";

const asked = new Set<string>();
let waiting: BundleStepUpRequest | null = null;
let listener: Listener | null = null;

export function register_bundle_step_up(next: Listener): () => void {
  listener = next;

  if (waiting) {
    const request = waiting;

    waiting = null;
    next(request);
  }

  return () => {
    if (listener === next) listener = null;
  };
}

export function decline_bundle_step_up(identity_key: string): void {
  try {
    localStorage.setItem(
      DECLINED_AT_PREFIX + identity_key,
      String(Date.now()),
    );
  } catch {
    return;
  }
}

export function note_bundle_step_up_shown(identity_key: string): () => void {
  const stop = () => document.removeEventListener("visibilitychange", save);

  function save(): void {
    if (document.visibilityState !== "visible") return;

    stop();
    decline_bundle_step_up(identity_key);
  }

  document.addEventListener("visibilitychange", save);
  save();

  return stop;
}

function declined_recently(identity_key: string): boolean {
  try {
    const declined_at = Number(
      localStorage.getItem(DECLINED_AT_PREFIX + identity_key),
    );
    const elapsed = Date.now() - declined_at;

    return declined_at > 0 && elapsed >= 0 && elapsed < ASK_AGAIN_AFTER_MS;
  } catch {
    return false;
  }
}

export function request_bundle_step_up(
  identity_key: string,
  submit: BundleStepUpSubmit,
): void {
  if (asked.has(identity_key) || declined_recently(identity_key)) return;
  asked.add(identity_key);

  const request = { identity_key, submit };

  if (listener) listener(request);
  else waiting = request;
}
