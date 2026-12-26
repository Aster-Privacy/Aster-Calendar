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

import { describe, it, expect } from "vitest";

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8").replace(/\r\n/g, "\n");
}

const tokens_css = read("src/styles/ui_tokens.css");

function body_of(selector: string): string {
  const start = tokens_css.indexOf(`\n${selector} {`);
  const open = tokens_css.indexOf("{", start);

  return start < 0 ? "" : tokens_css.slice(open + 1, tokens_css.indexOf("}", open));
}

function px(body: string, pattern: RegExp): number {
  return Number(body.match(pattern)?.[1]);
}

describe("switch geometry", () => {
  it.each(["sm", "md", "lg"])("keeps the %s thumb inset equal on every side", (size) => {
    const track = body_of(`.aster_switch_${size} .aster_switch_track`);
    const thumb = body_of(`.aster_switch_${size} .aster_switch_thumb`);
    const checked = body_of(
      `.aster_switch_${size} .aster_switch_input:checked + .aster_switch_track .aster_switch_thumb`,
    );
    const track_width = px(track, /width: (\d+)px/);
    const track_height = px(track, /height: (\d+)px/);
    const thumb_size = px(thumb, /width: (\d+)px/);
    const left = px(thumb, /left: (\d+)px/);
    const top = px(thumb, /top: (\d+)px/);
    const travel = px(checked, /translateX\((\d+)px\)/);

    expect(left).toBe(4);
    expect(top).toBe(left);
    expect(track_height - thumb_size - top).toBe(left);
    expect(track_width - thumb_size - travel - left).toBe(left);
  });
});

describe("menu radius", () => {
  it("keeps items concentric with their menu", () => {
    const root = body_of(":root");
    const floating = px(root, /--aster-radius-floating: (\d+)px/);
    const pad = px(root, /--aster-floating-pad: (\d+)px/);

    expect(floating).toBe(16);
    expect(pad).toBe(6);
    expect(root.replace(/\s+/g, " ")).toContain(
      "--aster-radius-item: calc( var(--aster-radius-floating) - var(--aster-floating-pad) )",
    );
  });
});

describe("grouped rows", () => {
  it("take their gap and radius from shared tokens", () => {
    const settings_css = read("src/styles/settings.css");

    expect(settings_css).not.toMatch(/border-(start|end)-(start|end)-radius: \d/);
    expect(settings_css).not.toMatch(/\n  gap: 2px;/);
  });
});

describe("search field", () => {
  it("keeps its pill shape when the panel opens", () => {
    const source = read("src/components/calendar/calendar_search_bar.tsx");

    expect(source).not.toMatch(/rounded-[tb]-/);
    expect(source).toContain("top: rect.bottom + 6");
  });
});

describe("account menu groups", () => {
  it("use the shared stack gap and inner radius", () => {
    expect(body_of(".account_menu_group")).toContain(
      "gap: var(--aster-island-stack-gap)",
    );
    expect(tokens_css).not.toMatch(/radius: \d+px/);
  });
});

describe("black theme switch", () => {
  it("keeps the checked thumb visible on the light accent track", () => {
    expect(
      body_of(
        ".theme-black .aster_switch_input:checked + .aster_switch_track .aster_switch_thumb",
      ),
    ).toContain("background: var(--accent-fg)");
  });
});

describe("collapsed rail icons", () => {
  it("do not draw a key cap around the icon", () => {
    const globals = read("src/styles/globals.css");
    const start = globals.indexOf(
      '[data-sidebar-root][data-collapsed="true"] .sidebar-nav-btn > svg,',
    );
    const rule = globals.slice(start, globals.indexOf("}", start));

    expect(start).toBeGreaterThan(-1);
    expect(rule).not.toMatch(/box-shadow|padding|background/);
  });
});

describe("control alignment", () => {
  const component = (path: string) => read(`src/components/${path}`);

  it("moves phone day numbers below the week number", () => {
    expect(component("calendar/calendar_month_view.tsx")).toContain(
      'is_phone && show_week_numbers ? "pt-6" : "pt-1"',
    );
  });

  it("centers short timed chips", () => {
    expect(component("calendar/calendar_time_grid_view.tsx")).toContain(
      'chip_height < 34 ? "justify-center" : "justify-start"',
    );
  });

  it("aligns the reminder icon with the first reminder row", () => {
    expect(component("calendar/event_form_modal.tsx")).toMatch(
      /align_top\s+icon=\{<BellIcon/,
    );
  });

  it("insets up next like the settings navigation", () => {
    expect(component("settings/settings_content.tsx")).toContain(
      '<UpNextCard className="px-2.5"',
    );
  });

  it("centers the lock button and separates the paging buttons", () => {
    const header = component("calendar/calendar_header.tsx");

    expect(header).toContain("[&_button]:gap-0");
    expect(header).toContain(
      'className="flex flex-shrink-0 items-center gap-0.5"',
    );
    expect(header).toContain('items-center gap-1 ${can_page');
  });
});

describe("select menus", () => {
  it("do not pad the viewport on top of the floating pad", () => {
    expect(read("src/components/calendar/calendar_select.tsx")).toContain(
      "[&_[data-radix-select-viewport]]:!p-0",
    );
  });

  it("use the shared radius in settings", () => {
    const settings_css = read("src/styles/settings.css");
    const start = settings_css.indexOf(".settings_zone_menu {");
    const rule = settings_css.slice(start, start + 900);

    expect(rule).toContain("border-radius: var(--aster-radius-floating)");
    expect(rule).toContain("border-radius: var(--aster-radius-item)");
    expect(rule).not.toContain("corner-shape");
  });
});

describe("sidebar day grid", () => {
  it("separates week rows and the collapsed rail buttons", () => {
    const sidebar = read("src/components/calendar/calendar_sidebar.tsx");

    expect(sidebar).toContain('className="mt-0.5 grid grid-cols-7"');
    expect(sidebar).toContain('is_collapsed ? "mt-0.5" : "py-1"');
  });
});

describe("color swatches", () => {
  it("leave an equal 2px gap inside the selected ring", () => {
    expect(read("src/styles/globals.css")).toContain("inset: -4px");
  });
});

describe("theme picker ring", () => {
  it("sits 2px outside the preview and follows its curve", () => {
    const tokens = read("src/styles/ui_tokens.css");

    expect(tokens).toContain(".theme_card_preview > .aster_selection_mark {");
    expect(tokens).toContain("inset: -4px;\n  border-radius: calc(var(--radius-lg, 0.5rem) + 4px);");
    expect(read("src/components/settings/appearance/theme_card.tsx")).toContain(
      "theme_card_preview",
    );
  });
});

describe("narrow time gutter", () => {
  it("keeps the hour labels clear of the card edge", () => {
    expect(
      read("src/components/calendar/calendar_time_grid_view.tsx"),
    ).toContain('is_phone ? "end-1.5 text-[10px]"');
  });
});
