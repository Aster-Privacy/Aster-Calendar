// @vitest-environment jsdom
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

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FullPageLoader } from "@/components/common/full_page_loader";
import { I18nProvider } from "@/lib/i18n/context";
import { cleanup_dom, render_dom } from "@/tests/render_dom";

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

function day_label(): string | null | undefined {
  return document.querySelector(".boot_day text")?.textContent;
}

describe("day number in the loading icon", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup_dom();
    document.body.innerHTML = "";
  });

  it.each([5, 22])("shows day %i on the first paint", (day) => {
    vi.setSystemTime(new Date(2026, 11, day, 12));

    const page = new DOMParser().parseFromString(
      read("index.html"),
      "text/html",
    );

    page.querySelectorAll("script").forEach((node) => node.remove());
    document.body.innerHTML = page.body.innerHTML;
    window.eval(read("public/boot_screen.js"));

    expect(day_label()).toBe(String(day));
  });

  it.each([5, 22])("shows day %i in the app loader", (day) => {
    vi.setSystemTime(new Date(2026, 11, day, 12));
    render_dom(
      <I18nProvider>
        <FullPageLoader />
      </I18nProvider>,
    );

    expect(day_label()).toBe(String(day));
  });
});
