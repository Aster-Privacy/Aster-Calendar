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
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  ready: new Set<() => void>(),
  reports: 0,
  running: 0,
  overlapped: false,
  fails: false,
}));

vi.mock("./memory_key_store", () => ({
  on_keys_ready: (callback: () => void) => {
    h.ready.add(callback);

    return () => h.ready.delete(callback);
  },
}));

vi.mock("./ensure_ratchet_keys", () => ({
  report_capability: async () => {
    h.reports += 1;
    h.running += 1;
    h.overlapped ||= h.running > 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    h.running -= 1;
    if (h.fails) throw new Error("unavailable");
  },
}));

import { report_capability_when_ready } from "./capability_report_start";

import { emit_auth_ready } from "@/hooks/app_events";

describe("report_capability_when_ready", () => {
  beforeEach(() => {
    h.ready.clear();
    h.reports = 0;
    h.overlapped = false;
    h.fails = false;
  });

  it("reports when the keys are ready and when sign-in finishes", async () => {
    const stop = report_capability_when_ready();

    h.ready.forEach((callback) => callback());
    emit_auth_ready();

    await vi.waitFor(() => expect(h.reports).toBe(2));
    expect(h.overlapped).toBe(false);

    stop();
    emit_auth_ready();
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(h.ready.size).toBe(0);
    expect(h.reports).toBe(2);
  });

  it("reports again after a report that failed", async () => {
    h.fails = true;

    const stop = report_capability_when_ready();

    emit_auth_ready();
    await vi.waitFor(() => expect(h.reports).toBe(1));
    emit_auth_ready();
    await vi.waitFor(() => expect(h.reports).toBe(2));
    stop();
  });
});
