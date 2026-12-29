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
import { render, screen, fireEvent } from "@testing-library/react";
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

describe("family join page", () => {
  it("hands the link to Aster Mail instead of joining here", () => {
    render(
      <MemoryRouter initialEntries={["/join/family?token=a%26b"]}>
        <JoinFamilyPage />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "calendar.open_mail" }));

    expect(opened).toHaveBeenCalledWith(
      "https://app.astermail.org/join/family?token=a%26b",
    );
    expect(screen.queryByText("settings.family_join_accept")).toBeNull();
  });
});
