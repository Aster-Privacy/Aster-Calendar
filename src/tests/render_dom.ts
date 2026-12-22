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
import type { ReactElement } from "react";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const mounted: { root: Root; container: HTMLElement }[] = [];

function own_text(element: Element): string {
  return Array.from(element.childNodes)
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent ?? "")
    .join("")
    .trim();
}

export function render_dom(element: ReactElement): HTMLElement {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

  const container = document.createElement("div");
  const root = createRoot(container);

  document.body.appendChild(container);
  mounted.push({ root, container });
  act(() => root.render(element));

  return container;
}

export function cleanup_dom(): void {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
}

export function click_dom(element: HTMLElement): void {
  act(() => element.click());
}

export function find_text(text: string): HTMLElement {
  const match = Array.from(
    document.body.querySelectorAll<HTMLElement>("*"),
  ).find((element) => own_text(element) === text);

  if (!match) throw new Error(`No element with the text ${text}`);

  return match;
}
