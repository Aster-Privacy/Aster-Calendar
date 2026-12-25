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
import { afterEach, describe, expect, it, vi } from "vitest";

import { get_version_label } from "./workspace_switcher";

import { en } from "@/lib/i18n/translations/en";

describe("account menu version label", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("names Aster Calendar", () => {
    vi.stubGlobal("__APP_VERSION__", "9.9.9");

    const label = get_version_label();

    expect(label?.product).toBe("Aster Calendar");
    expect(label?.text).toMatch(/^Aster Calendar \d+\.\d+\.\d+/);
  });
});

describe("account menu labels", () => {
  it("uses the same wording as Aster Mail", () => {
    expect(en.auth.sign_out).toBe("Sign out");
    expect(en.settings.manage_plan).toBe("Manage plan");
  });
});
