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

import { FONT_OPTIONS, get_font_stack } from "@/lib/font_options";

const GENERIC_SANS = /(^|,)\s*sans-serif\s*$/;

function css_variable(file: string, name: string): string {
  const source = readFileSync(resolve(process.cwd(), file), "utf8");
  const match = source.match(new RegExp(`${name}\\s*:\\s*([^;]+);`));

  return match ? match[1].trim() : "";
}

describe("default font stack", () => {
  it("falls back to a system sans-serif font in the Tailwind sans family", () => {
    const source = readFileSync(
      resolve(process.cwd(), "tailwind.config.js"),
      "utf8",
    );
    const match = source.match(/sans:\s*\[([^\]]*)\]/);
    const sans = (match ? match[1] : "")
      .split(",")
      .map((part) => part.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean)
      .join(", ");

    expect(sans).toMatch(/Google Sans Flex/);
    expect(sans).toMatch(/-apple-system/);
    expect(sans).toMatch(GENERIC_SANS);
  });

  it("falls back to a system sans-serif font in the --font-sans variable", () => {
    const value = css_variable("src/styles/fonts.css", "--font-sans");

    expect(value).toMatch(/Google Sans Flex/);
    expect(value).toMatch(/-apple-system/);
    expect(value).toMatch(GENERIC_SANS);
  });

  it("uses the default stack for an unknown font choice", () => {
    expect(get_font_stack("not_a_font")).toBe(FONT_OPTIONS[0].stack);
    expect(FONT_OPTIONS[0].stack).toMatch(GENERIC_SANS);
  });
});
