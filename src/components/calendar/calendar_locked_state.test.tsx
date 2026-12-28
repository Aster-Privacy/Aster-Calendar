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
import type { ReactNode } from "react";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const locked_state = { ready: true, restorable: false, calendars: 0 };

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key, language: "en" }),
}));

vi.mock("@/components/calendar/use_unreadable_calendars", () => ({
  use_account_keys_state: () => ({ loading: false, ready: locked_state.ready }),
  use_unreadable_calendar_count: () => locked_state.calendars,
  use_retry_calendar_decrypts: () => ({ is_retrying: false, retry: vi.fn() }),
  use_remove_unreadable_calendars: () => ({
    is_removing: false,
    remove: vi.fn(),
  }),
  use_unreadable_notice_dismissal: () => ({ dismiss: vi.fn() }),
  use_restorable_calendar_keys: () => ({
    restorable: locked_state.restorable,
    account_id: null,
  }),
}));

vi.mock("@/components/calendar/calendar_empty_state", () => ({
  CalendarEmptyState: ({
    action,
    body,
  }: {
    action: ReactNode;
    body: string;
  }) => (
    <div>
      <p data-testid="locked-body">{body}</p>
      {action}
    </div>
  ),
}));

vi.mock("@/components/common/recover_data_modal", () => ({
  RecoverDataModal: () => null,
}));

vi.mock("@/components/modals/confirmation_modal", () => ({
  ConfirmationModal: () => null,
}));

import { CalendarLockedState } from "@/components/calendar/calendar_locked_state";

let root: Root | null = null;
let container: HTMLDivElement | null = null;

function render() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(<CalendarLockedState />));
}

function find(test_id: string): HTMLElement | null {
  return container!.querySelector<HTMLElement>(`[data-testid="${test_id}"]`);
}

beforeEach(() => {
  locked_state.ready = true;
  locked_state.restorable = false;
  locked_state.calendars = 0;
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("CalendarLockedState", () => {
  it("only asks to try again when the calendars open but their events do not", () => {
    render();

    expect(find("locked-body")!.textContent).toBe(
      "calendar.locked_state_retry_body",
    );
    expect(find("calendar-locked-remove")).toBeNull();
  });

  it("only asks to try again while the keys are incomplete", () => {
    locked_state.ready = false;
    locked_state.calendars = 2;
    render();

    expect(find("locked-body")!.textContent).toBe(
      "calendar.locked_state_retry_body",
    );
    expect(find("calendar-locked-remove")).toBeNull();
  });

  it("mentions removal together with the button that does it", () => {
    locked_state.calendars = 2;
    render();

    expect(find("locked-body")!.textContent).toBe("calendar.locked_state_body");
    expect(find("calendar-locked-remove")).not.toBeNull();
  });

  it("points to recovery when an earlier key can be restored", () => {
    locked_state.restorable = true;
    render();

    expect(find("locked-body")!.textContent).toBe(
      "calendar.locked_state_recoverable_body",
    );
  });
});
