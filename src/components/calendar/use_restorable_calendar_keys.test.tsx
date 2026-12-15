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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const hook_state = vi.hoisted(() => ({
  inactive: 2 as number | null,
  retries: 0,
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key, language: "en" }),
}));

vi.mock("@/components/toast/simple_toast", () => ({
  show_toast: () => undefined,
}));

vi.mock("@/contexts/auth/use_auth_hook", () => ({
  use_auth_safe: () => ({ user: { id: "account-1" } }),
}));

vi.mock("@/services/api/calendar", () => ({
  remove_unreadable_calendars: vi.fn(),
  remove_unreadable_events: vi.fn(),
}));

vi.mock("@/services/calendar/restorable_keys", () => ({
  restorable_key_set_count: async () => hook_state.inactive,
}));

vi.mock("@/services/calendar/sync_engine", () => ({
  calendar_sync_engine: {
    retry_failed_decrypts: async () => {
      hook_state.retries += 1;

      return 0;
    },
    unreadable_calendar_count: () => 0,
    decrypt_failure_count: () => 0,
  },
  subscribe_calendar_sync: () => () => undefined,
}));

const { use_restorable_calendar_keys } = await import(
  "@/components/calendar/use_unreadable_calendars"
);
const { LOCKED_DATA_CHANGED_EVENT } = await import(
  "@/services/locked_sent_mail_store"
);

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let latest: { restorable: boolean; account_id: string | null } | null = null;

function Probe({ active }: { active: boolean }) {
  latest = use_restorable_calendar_keys(active);

  return null;
}

async function render(active: boolean) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(<Probe active={active} />);
  });
}

beforeEach(() => {
  hook_state.inactive = 2;
  hook_state.retries = 0;
  latest = null;
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("use_restorable_calendar_keys", () => {
  it("reports restorable keys when earlier key sets exist", async () => {
    await render(true);

    expect(latest).toEqual({ restorable: true, account_id: "account-1" });
  });

  it("reports nothing restorable when the check fails", async () => {
    hook_state.inactive = null;
    await render(true);

    expect(latest?.restorable).toBe(false);
  });

  it("opens the calendar again after earlier keys are recovered", async () => {
    await render(true);
    hook_state.inactive = 0;

    await act(async () => {
      window.dispatchEvent(new CustomEvent(LOCKED_DATA_CHANGED_EVENT));
    });

    expect(hook_state.retries).toBe(1);
    expect(latest?.restorable).toBe(false);
  });

  it("stays idle while nothing is unreadable", async () => {
    await render(false);

    await act(async () => {
      window.dispatchEvent(new CustomEvent(LOCKED_DATA_CHANGED_EVENT));
    });

    expect(latest?.restorable).toBe(false);
    expect(hook_state.retries).toBe(0);
  });
});
