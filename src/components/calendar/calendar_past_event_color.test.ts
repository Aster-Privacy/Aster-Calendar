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

import {
  build_event_block_style,
  build_month_chip_style,
  contrast_ratio,
  EVENT_COLOR_OPTIONS,
  mix_past_event_hex,
  parse_color_channels,
  past_event_color,
  PAST_EVENT_COLOR_WEIGHT,
  PAST_EVENT_THEME,
} from "@/components/calendar/calendar_utils";

const THEMES = ["light", "dark"] as const;

const SAMPLE_COLORS = [
  ...EVENT_COLOR_OPTIONS.map((option) => option.fill),
  "#000000",
  "#ffffff",
  "#0aff0a",
  "#10f55a",
  "#ffff00",
  "#00ffff",
  "#ff00ff",
];

function saturation_of(color: string): number {
  const channels = parse_color_channels(color);

  if (channels === null) {
    return Number.NaN;
  }

  const values = [channels.red, channels.green, channels.blue].map(
    (channel) => channel / 255,
  );
  const max = Math.max(...values);
  const min = Math.min(...values);
  const lightness = (max + min) / 2;

  if (max === min) {
    return 0;
  }

  return (max - min) / (1 - Math.abs(2 * lightness - 1));
}

function css_block(source: string, selector_start: string): string {
  const start = source.indexOf(selector_start);

  expect(start).toBeGreaterThanOrEqual(0);

  return source.slice(start, source.indexOf("}", start));
}

describe("past event color", () => {
  it("mixes the event color mostly toward the theme gray", () => {
    expect(PAST_EVENT_COLOR_WEIGHT).toBeGreaterThanOrEqual(20);
    expect(PAST_EVENT_COLOR_WEIGHT).toBeLessThanOrEqual(25);
    expect(past_event_color("#c62f2f")).toBe(
      "color-mix(in srgb, var(--cal_color_red) 20%, var(--cal_past_fill))",
    );
    expect(past_event_color("var(--accent-color)")).toBe(
      "color-mix(in srgb, var(--accent-color) 20%, var(--cal_past_fill))",
    );
  });

  it("keeps a hint of the original hue but reads as gray", () => {
    for (const theme of THEMES) {
      for (const option of EVENT_COLOR_OPTIONS) {
        const mixed = mix_past_event_hex(option.fill, theme) ?? "";

        expect(saturation_of(mixed)).toBeLessThanOrEqual(
          Math.max(0.3, saturation_of(option.fill) * 0.4),
        );

        if (option.name !== "gray") {
          expect(mixed).not.toBe(PAST_EVENT_THEME[theme].fill);
        }
      }
    }
  });

  it("keeps chip text at 4.5:1 or better in both themes", () => {
    for (const theme of THEMES) {
      for (const color of SAMPLE_COLORS) {
        const mixed = mix_past_event_hex(color, theme) ?? "";
        const ratio = contrast_ratio(PAST_EVENT_THEME[theme].ink, mixed) ?? 0;

        expect(ratio, `${theme} ${color} -> ${mixed}`).toBeGreaterThanOrEqual(
          4.5,
        );
      }
    }
  });

  it("matches the theme values in the stylesheet", () => {
    const css = readFileSync(
      resolve(process.cwd(), "src/styles/globals.css"),
      "utf8",
    ).replace(/\r\n/g, "\n");
    const light = css_block(
      css,
      ":root,\n.calendar_surface,\n[data-calendar-surface] {",
    );
    const dark = css_block(
      css,
      ".dark,\n.dark .calendar_surface,\n.dark [data-calendar-surface] {",
    );

    expect(light).toContain(`--cal_past_fill: ${PAST_EVENT_THEME.light.fill};`);
    expect(light).toContain(`--cal_past_ink: ${PAST_EVENT_THEME.light.ink};`);
    expect(dark).toContain(`--cal_past_fill: ${PAST_EVENT_THEME.dark.fill};`);
    expect(dark).toContain(`--cal_past_ink: ${PAST_EVENT_THEME.dark.ink};`);
  });

  it("grays solid blocks and timed chips through the same helper", () => {
    const block = build_event_block_style("#3c62d6", { is_past: true });
    const all_day = build_month_chip_style("#3c62d6", {
      is_all_day: true,
      is_past: true,
    });
    const timed = build_month_chip_style("#3c62d6", { is_past: true });

    for (const style of [block, all_day, timed]) {
      expect(style["--cal_color"]).toBe(past_event_color("#3c62d6"));
      expect(style.filter).toBeUndefined();
      expect(style.opacity).toBeUndefined();
    }

    expect(block.color).toBe("var(--cal_past_ink)");
    expect(timed.color).toBe("var(--text-tertiary)");
  });

  it("leaves current and upcoming events in full color", () => {
    const block = build_event_block_style("#3c62d6");
    const timed = build_month_chip_style("#3c62d6");

    expect(block["--cal_color"]).toBe("var(--cal_color_blue)");
    expect(block.color).toBe("#ffffff");
    expect(timed["--cal_color"]).toBe("var(--cal_color_blue)");
    expect(timed.color).toBe("var(--text-primary)");
  });
});
