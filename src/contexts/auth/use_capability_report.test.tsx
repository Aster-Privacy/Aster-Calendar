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
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({
  account_id: "user-a",
  vault: { ratchet_identity_key: "key" },
  paths: [] as string[],
  reply: async (): Promise<unknown> => ({ error: "Forbidden", status: 403 }),
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => ({ user: { id: h.account_id } }),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => h.vault,
  on_keys_ready: (callback: () => void) => {
    callback();

    return () => {};
  },
}));

vi.mock("@/services/crypto/ratchet_lane_key_store", () => ({
  KEYED_LANE_CAPABILITY_VERSION: 2,
  RECOVERY_LANE_CAPABILITY_VERSION: 3,
  readable_lane_version: async () => 2,
}));

vi.mock("@/services/api/client", () => {
  const call = (path: string) => {
    h.paths.push(path);

    return h.reply();
  };

  return { api_client: { get: call, put: call, post: call, delete: call } };
});

import { use_capability_report } from "./use_capability_report";

import { emit_auth_ready } from "@/hooks/app_events";

const REPORT_PATH = "/crypto/v1/ratchet/envelope-capability";
const REPORT_WAIT_MS = 10_000;

function Probe(props: { has_keys: boolean; account_id: string | null }) {
  use_capability_report(props.has_keys, props.account_id);

  return null;
}

describe("use_capability_report", () => {
  let root: Root;
  const shown = vi.fn();

  const render = async (
    has_keys: boolean,
    account_id: string | null,
    reports: number,
  ) => {
    await act(async () => {
      root.render(<Probe account_id={account_id} has_keys={has_keys} />);
    });
    emit_auth_ready();
    await vi.waitFor(
      () => expect(h.paths.length).toBeGreaterThanOrEqual(reports),
      { timeout: REPORT_WAIT_MS },
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
  };

  beforeEach(() => {
    localStorage.clear();
    h.account_id = "user-a";
    h.paths = [];
    shown.mockClear();
    root = createRoot(document.createElement("div"));
    for (const name of ["alert", "confirm", "prompt"] as const) {
      vi.stubGlobal(name, shown);
    }
    vi.spyOn(console, "error").mockImplementation(shown);
    vi.spyOn(console, "warn").mockImplementation(shown);
    process.on("unhandledRejection", shown);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    process.off("unhandledRejection", shown);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends one report per signed-in account and writes nothing else", async () => {
    h.reply = async () => ({
      data: { success: true, identity_verified: false },
    });

    await render(false, null, 0);
    expect(h.paths).toEqual([]);

    await render(true, "user-a", 1);
    await render(true, "user-a", 1);
    expect(h.paths).toEqual([REPORT_PATH]);

    h.account_id = "user-b";
    await render(true, "user-b", 2);
    expect(h.paths).toEqual([REPORT_PATH, REPORT_PATH]);
    expect(shown).not.toHaveBeenCalled();
  });

  it.each([
    async () => ({ error: "Forbidden", status: 403 }),
    async () => {
      throw new Error("offline");
    },
  ])("shows nothing when the report fails", async (reply) => {
    h.reply = reply;

    await render(true, "user-a", 1);

    expect(new Set(h.paths)).toEqual(new Set([REPORT_PATH]));
    expect(shown).not.toHaveBeenCalled();
  });
});
