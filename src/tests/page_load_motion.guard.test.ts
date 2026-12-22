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
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

const STEP_PAGES = [
  "src/pages/sign_in.tsx",
  "src/pages/register.tsx",
  "src/pages/reset_password.tsx",
  "src/pages/verify_recovery_email.tsx",
  "src/pages/forgot_password/page.tsx",
  "src/pages/crypto_invoice/view.tsx",
  "src/components/common/desktop_code_sign_in.tsx",
  "src/components/common/desktop_pair_gate.tsx",
];

describe("page load motion", () => {
  it.each(STEP_PAGES)("%s shows its first step without a fade", (path) => {
    const wrappers =
      read(path).match(/<AnimatePresence[^>]*mode="wait"[^>]*>/g) ?? [];

    expect(wrappers.length).toBeGreaterThan(0);
    for (const wrapper of wrappers) {
      expect(wrapper).toContain("initial={false}");
    }
  });

  it("shows the app loader and the family page without a fade", () => {
    expect(read("src/styles/globals.css")).not.toContain("loader-reveal");
    expect(read("src/pages/family_claim.tsx")).not.toContain("opacity: 0");
  });

  it("shows the settings pages without a fade", () => {
    for (const path of [
      "src/components/settings/settings_skeleton.tsx",
      "src/components/settings/storage_section.tsx",
      "src/components/settings/security_section.tsx",
      "src/components/settings/security/passkey_section.tsx",
    ]) {
      expect(read(path)).not.toMatch(/opacity: 0\b|fade-in|animate-pulse/);
    }
  });
});
