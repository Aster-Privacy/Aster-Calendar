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
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

import { TimeField, with_typed_time } from "./time_field";
import {
  chosen_end_minutes,
  effective_end_minutes,
  parsed_time_window,
} from "./quick_create_popover";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const QUARTER_HOURS = Array.from({ length: 96 }, (_, index) => {
  const total = index * 15;

  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
});

let root: Root | null = null;
let container: HTMLDivElement | null = null;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
});

function type_into(input: HTMLInputElement, text: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;

  setter?.call(input, text);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("time field minute precision", () => {
  it("lists a typed minute between the quarter hours and highlights it", () => {
    const on_change = vi.fn();

    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root!.render(
        <TimeField
          aria_label="Start time"
          format_label={(value) => value}
          invalid_message="Invalid"
          list_label="Suggestions"
          on_change={on_change}
          options={QUARTER_HOURS}
          value="09:00"
        />,
      );
    });

    const input = container.querySelector("input") as HTMLInputElement;

    act(() => {
      input.focus();
      type_into(input, "9:07");
    });

    const labels = Array.from(document.querySelectorAll('[role="option"]')).map(
      (option) => option.textContent,
    );

    expect(labels.slice(36, 39)).toEqual(["09:00", "09:07", "09:15"]);

    const active = input.getAttribute("aria-activedescendant");

    expect(active).toBeTruthy();
    expect(document.getElementById(active!)?.textContent).toBe("09:07");

    act(() => {
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      );
    });

    expect(on_change).toHaveBeenCalledWith("09:07");
  });

  it("inserts a typed time in order and keeps existing options unchanged", () => {
    expect(with_typed_time(["09:00", "09:15"], "09:07")).toEqual([
      "09:00",
      "09:07",
      "09:15",
    ]);
    expect(with_typed_time(["09:00", "09:15"], "23:59")).toEqual([
      "09:00",
      "09:15",
      "23:59",
    ]);
    expect(with_typed_time(["09:00", "09:15"], "09:15")).toEqual([
      "09:00",
      "09:15",
    ]);
    expect(with_typed_time(["09:00"], null)).toEqual(["09:00"]);
  });
});

describe("quick create parsed times", () => {
  it("keeps the exact minute typed in the title", () => {
    expect(parsed_time_window(12 * 60 + 10, null)).toEqual({
      start: 12 * 60 + 10,
      end: 13 * 60 + 10,
    });
    expect(parsed_time_window(9 * 60 + 7, 9 * 60 + 52)).toEqual({
      start: 9 * 60 + 7,
      end: 9 * 60 + 52,
    });
  });

  it("keeps an end equal to the start as a zero length event", () => {
    expect(chosen_end_minutes(17 * 60, 17 * 60)).toBe(17 * 60);
    expect(chosen_end_minutes(17 * 60, 18 * 60)).toBe(18 * 60);
    expect(chosen_end_minutes(23 * 60, 1 * 60)).toBe(25 * 60);
  });

  it("keeps a short span that ends after the start", () => {
    expect(effective_end_minutes(9 * 60, 9 * 60 + 5)).toBe(9 * 60 + 5);
    expect(effective_end_minutes(9 * 60, 9 * 60)).toBe(9 * 60);
    expect(effective_end_minutes(9 * 60, 8 * 60)).toBe(9 * 60 + 15);
  });

  it("keeps a late start inside the day", () => {
    expect(parsed_time_window(23 * 60 + 58, null)).toEqual({
      start: 23 * 60 + 58,
      end: 24 * 60,
    });
  });
});
