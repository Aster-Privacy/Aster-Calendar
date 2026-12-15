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

const remove_events = vi.fn();
const retry = vi.fn();
const banner_state = {
  failures: 41,
  unreadable_events: 41,
  loading: false,
  ready: true,
  restorable: false,
};

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key, language: "en" }),
}));

vi.mock("@/services/calendar/sync_engine", () => ({
  calendar_sync_engine: {
    decrypt_failure_count: () => banner_state.failures,
    unreadable_event_rows: () =>
      Array.from({ length: banner_state.unreadable_events }),
  },
  subscribe_calendar_sync: () => () => {},
}));

vi.mock("@/components/calendar/use_unreadable_calendars", () => ({
  use_account_keys_state: () => ({
    loading: banner_state.loading,
    ready: banner_state.ready,
  }),
  use_retry_calendar_decrypts: () => ({ is_retrying: false, retry }),
  use_remove_unreadable_events: () => ({
    is_removing: false,
    remove: remove_events,
  }),
  use_restorable_calendar_keys: () => ({
    restorable: banner_state.restorable,
    account_id: "account-1",
  }),
}));

vi.mock("@/components/common/recover_data_modal", () => ({
  RecoverDataModal: ({ is_open }: { is_open: boolean }) =>
    is_open ? <div data-testid="recover-data-modal" /> : null,
}));

vi.mock("@/components/modals/confirmation_modal", () => ({
  ConfirmationModal: ({
    is_open,
    on_confirm,
  }: {
    is_open: boolean;
    on_confirm: () => void;
  }) =>
    is_open ? (
      <div data-testid="confirm-modal">
        <button data-testid="confirm-modal-ok" type="button" onClick={on_confirm}>
          ok
        </button>
      </div>
    ) : null,
}));

import { CalendarDecryptBanner } from "@/components/calendar/calendar_decrypt_banner";

let root: Root | null = null;
let container: HTMLDivElement | null = null;

function render() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(<CalendarDecryptBanner />));
}

function find(test_id: string): HTMLElement | null {
  return container!.querySelector<HTMLElement>(`[data-testid="${test_id}"]`);
}

beforeEach(() => {
  banner_state.failures = 41;
  banner_state.unreadable_events = 41;
  banner_state.loading = false;
  banner_state.ready = true;
  banner_state.restorable = false;
  remove_events.mockReset();
  remove_events.mockResolvedValue(0);
  retry.mockReset();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("CalendarDecryptBanner", () => {
  it("offers recovery instead of removal when an earlier key set can be restored", () => {
    banner_state.restorable = true;
    render();

    expect(find("calendar-decrypt-banner-remove")).toBeNull();
    expect(find("calendar-decrypt-banner-recover")).not.toBeNull();

    act(() => find("calendar-decrypt-banner-recover")!.click());

    expect(find("recover-data-modal")).not.toBeNull();
    expect(remove_events).not.toHaveBeenCalled();
  });

  it("stays hidden while the account keys are still loading", () => {
    banner_state.loading = true;
    banner_state.ready = false;
    render();

    expect(find("calendar-decrypt-banner")).toBeNull();
  });

  it("offers retry but not removal when the account keys failed to load", () => {
    banner_state.ready = false;
    render();

    expect(find("calendar-decrypt-banner")).not.toBeNull();
    expect(find("calendar-decrypt-banner-retry")).not.toBeNull();
    expect(find("calendar-decrypt-banner-remove")).toBeNull();
  });

  it("asks for confirmation before removing unreadable items", async () => {
    render();

    act(() => find("calendar-decrypt-banner-remove")!.click());

    expect(remove_events).not.toHaveBeenCalled();
    expect(find("confirm-modal")).not.toBeNull();

    await act(async () => {
      find("confirm-modal-ok")!.click();
    });

    expect(remove_events).toHaveBeenCalledTimes(1);
  });

  it("puts the actions on their own row below the message on phones", () => {
    render();

    const card = find("calendar-decrypt-banner")!.firstElementChild!;
    const actions = find("calendar-decrypt-banner-actions")!;

    expect(card.className).toContain("flex-col");
    expect(card.className).toContain("md:flex-row");
    expect(actions.parentElement).toBe(card);
    expect(actions.contains(find("calendar-decrypt-banner-count"))).toBe(false);
    for (const button of Array.from(actions.querySelectorAll("button"))) {
      if (button.textContent) {
        expect(button.className).toContain("whitespace-nowrap");
      }
    }
  });

  it("shows one dismiss button per layout without hiding the button itself", () => {
    render();

    const compact = find("calendar-decrypt-banner-dismiss-compact")!;
    const wide = find("calendar-decrypt-banner-dismiss")!;

    for (const button of [compact, wide]) {
      expect(button.className.split(/\s+/)).not.toContain("hidden");
      expect(button.className).not.toMatch(/md:(hidden|inline-flex|flex)/);
    }
    expect(compact.parentElement!.className.split(/\s+/)).toContain(
      "md:hidden",
    );
    expect(wide.parentElement!.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["hidden", "md:flex"]),
    );
  });
});
