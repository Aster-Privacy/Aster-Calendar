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
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";

import { TopBar } from "./top_bar";

const state = vi.hoisted(() => ({ is_minimized: false, has_offer: false }));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));

vi.mock("@/contexts/auth_context", () => ({
  use_auth: () => ({ user: { email: "sam@example.org", username: "sam" } }),
}));

vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({
    preferences: { sidebar_minimized: state.is_minimized },
    update_preference: () => {},
  }),
}));

vi.mock("@/hooks/use_plan_limits", () => ({
  use_plan_limits: () => ({ plan_code: "free" }),
}));

vi.mock("@/lib/primary_identity", () => ({
  use_primary_identity: () => ({ email: "sam@example.org" }),
}));

vi.mock("@/stores/special_offer_status", () => ({
  use_special_offer_status: () => ({ status: { available: state.has_offer } }),
}));

vi.mock("@/lib/special_offer", () => ({
  is_special_offer_available: () => state.has_offer,
}));

vi.mock("@/components/layout/workspace_switcher", () => ({
  WorkspaceSwitcher: ({ children }: { children?: ReactNode }) => (
    <>{children}</>
  ),
}));

vi.mock("@/components/ui/profile_avatar", () => ({
  ProfileAvatar: () => null,
}));

vi.mock("@/components/calendar/dated_calendar_logo", () => ({
  DatedCalendarLogo: () => null,
}));

vi.mock("@/components/icons/dated_calendar_image", () => ({
  DatedCalendarImage: () => null,
}));

vi.mock("@aster/ui", async (original) => ({
  ...(await original<typeof import("@aster/ui")>()),
  Tooltip: ({ children }: { children?: ReactNode }) => <>{children}</>,
}));

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("top bar actions", () => {
  let container: HTMLDivElement;
  let root: Root;

  const render_bar = async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <TopBar
            on_mobile_menu_toggle={() => {}}
            on_settings_click={() => {}}
            on_shortcuts_click={() => {}}
          />
        </MemoryRouter>,
      );
    });
  };

  const action_names = () =>
    Array.from(container.querySelectorAll<HTMLButtonElement>("button")).map(
      (button) =>
        button.getAttribute("aria-label") ?? button.textContent?.trim(),
    );

  beforeEach(() => {
    state.is_minimized = false;
    state.has_offer = false;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it.each([
    [false, "common.upgrade"],
    [true, "settings.special_offer_button"],
  ])(
    "puts the plan button before help, settings and apps (offer: %s)",
    async (has_offer, plan_button) => {
      state.has_offer = has_offer;
      await render_bar();

      const names = action_names();
      const start = names.indexOf(plan_button);

      expect(names.slice(start, start + 4)).toEqual([
        plan_button,
        "common.help",
        "settings.title",
        "common.aster_apps",
      ]);
    },
  );

  it("keeps the app launcher when the sidebar is collapsed", async () => {
    state.is_minimized = true;
    await render_bar();

    expect(container.querySelector("[data-app-switcher]")).not.toBeNull();
  });
});
