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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

import { EventKindPicker } from "@/components/calendar/event_kind_picker";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const LONG_OPTIONS = [
  { value: "default" as const, label: "Événement" },
  { value: "task" as const, label: "Tâche" },
  { value: "out_of_office" as const, label: "Absent du bureau" },
  { value: "focus_time" as const, label: "Temps de concentration" },
  { value: "working_location" as const, label: "Lieu de travail" },
  { value: "birthday" as const, label: "Anniversaire" },
];

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("event kind picker", () => {
  it("wraps in two even halves and never truncates an option", () => {
    act(() =>
      root.render(
        <EventKindPicker
          aria_label="Type"
          on_change={vi.fn()}
          options={LONG_OPTIONS}
          value="focus_time"
        />,
      ),
    );
    const group = container.querySelector("[role=group]") as HTMLElement;
    const buttons = Array.from(group.querySelectorAll("button"));

    expect(buttons.map((button) => button.textContent)).toEqual(
      LONG_OPTIONS.map((option) => option.label),
    );
    for (const button of buttons) {
      expect(button.classList.contains("truncate")).toBe(false);
      expect(button.classList.contains("min-w-0")).toBe(false);
    }
    expect(group.classList.contains("flex-wrap")).toBe(true);
    expect(
      Array.from(group.children).map(
        (half) => half.querySelectorAll("button").length,
      ),
    ).toEqual([3, 3]);
    expect(
      buttons
        .filter((button) => button.getAttribute("aria-pressed") === "true")
        .map((button) => button.textContent),
    ).toEqual(["Temps de concentration"]);
  });

  it("reports the chosen kind", () => {
    const on_change = vi.fn();

    act(() =>
      root.render(
        <EventKindPicker
          aria_label="Type"
          on_change={on_change}
          options={LONG_OPTIONS}
          value="default"
        />,
      ),
    );
    act(() =>
      (container.querySelectorAll("button")[2] as HTMLButtonElement).click(),
    );
    expect(on_change).toHaveBeenCalledWith("out_of_office");
  });
});
