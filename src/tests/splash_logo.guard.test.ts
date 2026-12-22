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
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, it, expect } from "vitest";

const root = process.cwd();
const html = readFileSync(join(root, "index.html"), "utf8");
const shell = new DOMParser().parseFromString(html, "text/html");
const MAX_SPLASH_LOGO_BYTES = 16 * 1024;

function lockup_urls(): string[] {
  return [
    ...html.matchAll(/url\("(\/aster_calendar_boot_[a-z]+\.webp)"\)/g),
  ].map((match) => match[1]);
}

describe("splash logo", () => {
  it("renders the product lockup without an image element", () => {
    const lockup = shell.querySelector("#initial-loader .boot_lockup");

    expect(lockup?.getAttribute("role")).toBe("img");
    expect(lockup?.getAttribute("aria-label")).toBe("Aster Calendar");
    expect(shell.querySelector('link[rel="preload"][as="image"]')).toBeNull();
    expect(shell.querySelector("#initial-loader img")).toBeNull();
  });

  it("draws a light and a dark lockup sized for the splash", () => {
    const urls = lockup_urls();

    expect(urls).toEqual([
      "/aster_calendar_boot_dark.webp",
      "/aster_calendar_boot_light.webp",
    ]);
    expect(
      urls.filter(
        (url) =>
          statSync(join(root, "public", url)).size > MAX_SPLASH_LOGO_BYTES,
      ),
    ).toEqual([]);
  });
});
