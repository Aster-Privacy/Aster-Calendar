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
  ready_now: false,
  vault: { ratchet_identity_key: "key" } as object | null,
  account: { user: { id: "user-a" } } as { user: { id: string } } | null,
  reports: [] as string[],
  vault_calls: 0,
  running: 0,
  overlapped: false,
  sent: true,
  throws: false,
}));

vi.mock("./memory_key_store", () => ({
  get_vault_from_memory: () => h.vault,
  on_keys_ready: (callback: () => void) => {
    if (h.ready_now) callback();
    h.ready.add(callback);

    return () => h.ready.delete(callback);
  },
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => h.account,
}));

vi.mock("./envelope_capability", () => ({
  report_envelope_capability_at_start: async (user_id: string) => {
    h.reports.push(user_id);
    h.running += 1;
    h.overlapped ||= h.running > 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    h.running -= 1;
    if (h.throws) throw new Error("unavailable");

    return h.sent;
  },
}));

vi.mock("./ensure_ratchet_keys", () => ({
  report_capability: async () => {
    h.vault_calls += 1;
  },
  ensure_ratchet_keys: async () => {
    h.vault_calls += 1;
  },
}));

import { report_capability_when_ready } from "./capability_report_start";

import { emit_auth_ready } from "@/hooks/app_events";

const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

describe("report_capability_when_ready", () => {
  beforeEach(() => {
    h.ready.clear();
    h.ready_now = false;
    h.vault = { ratchet_identity_key: "key" };
    h.account = { user: { id: "user-a" } };
    h.reports = [];
    h.vault_calls = 0;
    h.overlapped = false;
    h.sent = true;
    h.throws = false;
  });

  it("sends one report for one start", async () => {
    h.ready_now = true;

    const stop = report_capability_when_ready();

    emit_auth_ready();
    h.ready.forEach((callback) => callback());
    await settle();
    emit_auth_ready();
    await settle();

    expect(h.reports).toEqual(["user-a"]);
    expect(h.vault_calls).toBe(0);
    stop();
    expect(h.ready.size).toBe(0);
  });

  it.each([{ sent: false }, { throws: true }])(
    "tries again at the next event after a report that failed: %o",
    async (failure) => {
      Object.assign(h, failure);

      const stop = report_capability_when_ready();

      emit_auth_ready();
      await settle();
      expect(h.reports).toHaveLength(1);

      Object.assign(h, { sent: true, throws: false });
      emit_auth_ready();
      emit_auth_ready();
      await settle();
      expect(h.reports).toHaveLength(2);
      expect(h.overlapped).toBe(false);
      stop();
    },
  );

  it("waits for the keys when sign-in finishes before they are loaded", async () => {
    h.vault = null;

    const stop = report_capability_when_ready();

    emit_auth_ready();
    await settle();
    expect(h.reports).toEqual([]);

    h.vault = { ratchet_identity_key: "key" };
    h.ready.forEach((callback) => callback());
    await settle();
    emit_auth_ready();
    await settle();
    expect(h.reports).toEqual(["user-a"]);
    stop();
  });

  it("waits for the account and sends nothing once stopped", async () => {
    h.account = null;

    const stop = report_capability_when_ready();

    emit_auth_ready();
    await settle();
    expect(h.reports).toEqual([]);

    h.account = { user: { id: "user-b" } };
    emit_auth_ready();
    stop();
    await settle();
    emit_auth_ready();
    await settle();

    expect(h.reports).toEqual([]);
  });
});
