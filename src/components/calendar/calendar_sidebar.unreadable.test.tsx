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
import type { DecryptedCalendar } from "@/types/calendar";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const update_preference = vi.fn();
const update_preferences = vi.fn();
const show_toast = vi.fn();
const preferences_state: Record<string, unknown> = {};
const remove_unreadable = vi.fn();
const retry_decrypts = vi.fn();
const dismiss_notice = vi.fn();
const unreadable_state = {
  count: 3,
  loading: false,
  ready: true,
  restorable: false,
  dismissed: false,
};

vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({
    preferences: preferences_state,
    update_preference,
    update_preferences,
  }),
}));

vi.mock("@/contexts/auth/use_auth_hook", () => ({
  use_auth: () => ({ user: { id: "user-1" } }),
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key, language: "en" }),
}));

vi.mock("@/provider", () => ({
  use_should_reduce_motion: () => true,
}));

vi.mock("@/services/api/preferences", () => ({
  get_cached_sidebar_state: () => false,
  cache_sidebar_state: () => {},
}));

vi.mock("@/components/toast/simple_toast", () => ({
  show_toast: (...args: unknown[]) => show_toast(...args),
}));

vi.mock("@/services/api/calendar", () => ({
  update_calendar: vi.fn(),
}));

vi.mock("@/components/calendar/calendar_edit_dialog", () => ({
  CalendarClearDialog: () => null,
  CalendarDeleteDialog: () => null,
  CalendarEditDialog: () => null,
}));

vi.mock("@/components/calendar/use_unreadable_calendars", () => ({
  use_unreadable_calendar_count: () => unreadable_state.count,
  use_account_keys_state: () => ({
    loading: unreadable_state.loading,
    ready: unreadable_state.ready,
  }),
  use_retry_calendar_decrypts: () => ({
    is_retrying: false,
    retry: retry_decrypts,
  }),
  use_remove_unreadable_calendars: () => ({
    is_removing: false,
    remove: remove_unreadable,
  }),
  use_restorable_calendar_keys: () => ({
    restorable: unreadable_state.restorable,
    account_id: "account-1",
  }),
  use_unreadable_notice_dismissal: () => ({
    dismissed: unreadable_state.dismissed,
    dismiss: dismiss_notice,
  }),
}));

vi.mock("@/components/common/recover_data_modal", () => ({
  RecoverDataModal: ({ is_open }: { is_open: boolean }) =>
    is_open ? <div data-testid="recover-data-modal" /> : null,
}));

vi.mock("@/components/modals/confirmation_modal", () => ({
  ConfirmationModal: ({
    is_open,
    title,
    message,
    on_confirm,
  }: {
    is_open: boolean;
    title: string;
    message: string;
    on_confirm: () => void;
  }) =>
    is_open ? (
      <div data-testid="confirm-modal">
        <span>{title}</span>
        <span data-testid="confirm-modal-message">{message}</span>
        <button data-testid="confirm-modal-ok" type="button" onClick={on_confirm}>
          ok
        </button>
      </div>
    ) : null,
}));

vi.mock("@/components/calendar/calendar_world_clock", () => ({
  CalendarWorldClock: () => null,
}));

vi.mock("@/components/calendar/up_next_card", () => ({
  UpNextCard: () => null,
}));

vi.mock("@/components/layout/sidebar/sidebar_account_switcher", () => ({
  SidebarAccountSwitcher: () => null,
}));

vi.mock("@/components/layout/sidebar/rail_tip_layer", () => ({
  RailTipLayer: () => null,
}));

vi.mock("@/components/ui/context_menu", () => {
  const pass = ({ children }: { children?: ReactNode }) => <>{children}</>;

  return {
    ContextMenu: pass,
    ContextMenuTrigger: pass,
    ContextMenuContent: ({ children }: { children?: ReactNode }) => (
      <div data-menu="">{children}</div>
    ),
    ContextMenuItem: ({
      children,
      onClick,
      role,
      "aria-checked": aria_checked,
    }: {
      children?: ReactNode;
      onClick?: () => void;
      role?: string;
      "aria-checked"?: boolean;
    }) => (
      <button
        aria-checked={aria_checked}
        data-menu-item=""
        role={role ?? "menuitem"}
        type="button"
        onClick={onClick}
      >
        {children}
      </button>
    ),
    ContextMenuSeparator: () => null,
    ContextMenuSub: pass,
    ContextMenuSubTrigger: ({ children }: { children?: ReactNode }) => (
      <div data-sub-trigger="">{children}</div>
    ),
    ContextMenuSubContent: ({ children }: { children?: ReactNode }) => (
      <div data-sub-content="">{children}</div>
    ),
  };
});

vi.mock("framer-motion", async () => {
  const { forwardRef } = await import("react");
  const skip = new Set([
    "initial",
    "animate",
    "exit",
    "transition",
    "variants",
    "layout",
    "layoutId",
    "whileHover",
    "whileTap",
  ]);
  const cache = new Map<string, unknown>();

  return {
    motion: new Proxy(
      {},
      {
        get: (_target, key: string) => {
          if (!cache.has(key)) {
            cache.set(
              key,
              forwardRef<HTMLDivElement, { children?: ReactNode }>(
                ({ children, ...rest }, ref) => (
                  <div
                    ref={ref}
                    {...Object.fromEntries(
                      Object.entries(rest).filter(([prop]) => !skip.has(prop)),
                    )}
                  >
                    {children}
                  </div>
                ),
              ),
            );
          }

          return cache.get(key);
        },
      },
    ),
    AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
    useReducedMotion: () => true,
  };
});

import { CalendarSidebar } from "@/components/calendar/calendar_sidebar";

const CALENDAR: DecryptedCalendar = {
  id: "cal-1",
  name: "Personal",
  color: "#2563eb",
  icon: "calendar" as DecryptedCalendar["icon"],
  is_visible: true,
  is_default: true,
};

let root: Root | null = null;
let container: HTMLDivElement | null = null;

function render(calendars: DecryptedCalendar[]) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root!.render(
      <CalendarSidebar
        anchor_date={new Date(2026, 10, 3)}
        available_tags={[]}
        calendars={calendars}
        events={[]}
        is_mobile_open={false}
        selected_date={new Date(2026, 10, 3)}
        selected_tags={[]}
        trash_count={0}
        visible_range={null}
        week_start_day={0}
        on_create={() => {}}
        on_create_in_calendar={() => {}}
        on_create_task={() => {}}
        on_day_click={() => {}}
        on_mobile_toggle={() => {}}
        on_open_trash={() => {}}
        on_settings_click={() => {}}
        on_toggle_calendar={() => {}}
        on_toggle_tag={() => {}}
      />,
    ),
  );
}

function find(test_id: string): HTMLElement | null {
  return container!.querySelector<HTMLElement>(`[data-testid="${test_id}"]`);
}

beforeEach(() => {
  unreadable_state.count = 3;
  unreadable_state.loading = false;
  unreadable_state.ready = true;
  unreadable_state.restorable = false;
  unreadable_state.dismissed = false;
  remove_unreadable.mockReset();
  retry_decrypts.mockReset();
  dismiss_notice.mockReset();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

describe("CalendarSidebar unreadable calendars", () => {
  it("offers recovery when an earlier key set can be restored", () => {
    unreadable_state.restorable = true;
    render([]);

    expect(find("calendar-sidebar-unreadable-recover")).not.toBeNull();

    act(() => find("calendar-sidebar-unreadable-recover")!.click());

    expect(find("recover-data-modal")).not.toBeNull();
    expect(remove_unreadable).not.toHaveBeenCalled();
  });

  it("lets you remove recoverable calendars after a warning", async () => {
    unreadable_state.restorable = true;
    render([]);

    act(() => find("calendar-sidebar-unreadable-remove")!.click());

    expect(find("confirm-modal-message")!.textContent).toBe(
      "calendar.unreadable_remove_recoverable_message",
    );
    expect(remove_unreadable).not.toHaveBeenCalled();

    await act(async () => {
      find("confirm-modal-ok")!.click();
    });

    expect(remove_unreadable).toHaveBeenCalledWith({
      include_recoverable: true,
    });
  });

  it("offers recovery and removal for partly unreadable calendars when keys can be restored", () => {
    unreadable_state.restorable = true;
    render([CALENDAR]);

    expect(find("calendar-sidebar-unreadable-partial-remove")).not.toBeNull();
    expect(find("calendar-sidebar-unreadable-partial-recover")).not.toBeNull();
  });

  it("dismisses the unreadable notice", () => {
    render([]);

    act(() => find("calendar-sidebar-unreadable-dismiss")!.click());

    expect(dismiss_notice).toHaveBeenCalledTimes(1);
  });

  it("shows the regular empty state once the notice is dismissed", () => {
    unreadable_state.dismissed = true;
    render([]);

    expect(find("calendar-sidebar-unreadable")).toBeNull();
    expect(find("calendar-sidebar-empty")).not.toBeNull();
  });

  it("hides the partial notice once it is dismissed", () => {
    unreadable_state.dismissed = true;
    render([CALENDAR]);

    expect(find("calendar-sidebar-unreadable-partial")).toBeNull();
  });

  it("hides the unreadable notice while the account keys are loading", () => {
    unreadable_state.loading = true;
    unreadable_state.ready = false;
    render([CALENDAR]);

    expect(find("calendar-sidebar-unreadable-partial")).toBeNull();
  });

  it("hides the empty unreadable state while the account keys are loading", () => {
    unreadable_state.loading = true;
    unreadable_state.ready = false;
    render([]);

    expect(find("calendar-sidebar-unreadable")).toBeNull();
  });

  it("offers retry but not removal when the account keys failed to load", () => {
    unreadable_state.ready = false;
    render([CALENDAR]);

    expect(find("calendar-sidebar-unreadable-partial")).not.toBeNull();
    expect(find("calendar-sidebar-unreadable-partial-retry")).not.toBeNull();
    expect(find("calendar-sidebar-unreadable-partial-remove")).toBeNull();
  });

  it("does not offer removal in the empty state when the keys failed to load", () => {
    unreadable_state.ready = false;
    render([]);

    expect(find("calendar-sidebar-unreadable-retry")).not.toBeNull();
    expect(find("calendar-sidebar-unreadable-remove")).toBeNull();
  });

  it("asks for confirmation before removing unreadable calendars", async () => {
    render([CALENDAR]);

    act(() => find("calendar-sidebar-unreadable-partial-remove")!.click());

    expect(remove_unreadable).not.toHaveBeenCalled();
    expect(find("confirm-modal")).not.toBeNull();

    await act(async () => {
      find("confirm-modal-ok")!.click();
    });

    expect(remove_unreadable).toHaveBeenCalledWith({
      include_recoverable: false,
    });
  });

  it("keeps each action label on one line on narrow screens", () => {
    render([CALENDAR]);

    const notice = find("calendar-sidebar-unreadable-partial")!;
    const buttons = Array.from(notice.querySelectorAll("button"));

    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button.className).toContain("whitespace-nowrap");
    }
    expect(notice.className).toContain("flex-col");
  });
});
