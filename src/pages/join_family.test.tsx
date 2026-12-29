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
import { describe, it, expect, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";

import JoinFamilyPage from "@/pages/join_family";

const opened = vi.fn();

vi.mock("@/utils/open_link", () => ({
  open_external: (url: string) => opened(url),
}));
vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));
vi.mock("@/components/auth/auth_styles", () => ({ Logo: () => null }));
vi.mock("@/contexts/auth/use_auth_hook", () => ({
  use_auth: () => ({ is_authenticated: true, is_loading: false }),
}));

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("family join page", () => {
  it("hands the link to Aster Mail instead of joining here", () => {
    const container = document.createElement("div");
    const root = createRoot(container);

    act(() => {
      root.render(
        <MemoryRouter initialEntries={["/join/family?token=a%26b"]}>
          <JoinFamilyPage />
        </MemoryRouter>,
      );
    });

    const buttons = [...container.querySelectorAll("button")];

    expect(buttons.map((button) => button.textContent)).toEqual([
      "calendar.open_mail",
    ]);
    act(() => buttons[0].click());
    expect(opened).toHaveBeenCalledWith(
      "https://app.astermail.org/join/family?token=a%26b",
    );
    act(() => root.unmount());
  });
});
