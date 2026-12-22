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

import postcss from "postcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox, IslandRow, SettingToggleRow } from "@aster/ui";

import { QuickToggle } from "@/components/settings/quick_settings_panel";
import {
  cleanup_dom,
  click_dom,
  find_text,
  render_dom,
} from "@/tests/render_dom";

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

const base_rules: { selectors: string[]; value: string }[] = [];

postcss.parse(read("src/styles/globals.css")).walkDecls("user-select", (decl) => {
  const rule = decl.parent as postcss.Rule;
  const layer = rule.parent as postcss.AtRule;

  if (layer.type === "atrule" && layer.name === "layer") {
    base_rules.push({ selectors: rule.selectors, value: decl.value });
  }
});

function is_selectable(start: Element): boolean {
  for (
    let node: Element | null = start;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const current = node;
    const match = base_rules
      .filter((rule) =>
        rule.selectors.some((selector) => current.matches(selector)),
      )
      .pop();

    if (match) return match.value !== "none";
  }

  return true;
}

afterEach(cleanup_dom);

describe("text selection on clickable rows", () => {
  it("does not select the text of a toggle row", () => {
    const on_change = vi.fn();

    render_dom(
      <SettingToggleRow
        checked={false}
        description="Row description"
        label="Row label"
        on_change={on_change}
      />,
    );

    const label = find_text("Row label");

    click_dom(label);
    expect(on_change).toHaveBeenCalledWith(true);
    expect(is_selectable(label)).toBe(false);
    expect(is_selectable(find_text("Row description"))).toBe(false);
  });

  it("does not select the text of a tree row", () => {
    render_dom(<div role="treeitem">Deleted event</div>);

    expect(is_selectable(find_text("Deleted event"))).toBe(false);
  });

  it("does not select quick toggle or checkbox labels", () => {
    render_dom(
      <>
        <QuickToggle checked label="Quick toggle" on_change={vi.fn()} />
        <Checkbox label="Checkbox label" />
      </>,
    );

    expect(is_selectable(find_text("Quick toggle"))).toBe(false);
    expect(is_selectable(find_text("Checkbox label"))).toBe(false);
  });

  it("keeps plain rows and marked addresses selectable", () => {
    render_dom(
      <>
        <IslandRow label="Address" value="plain@example.com" />
        <IslandRow
          description={<span data-selectable>marked@example.com</span>}
          label="Filter"
          toggle={{ checked: true, on_change: vi.fn(), aria_label: "Filter" }}
        />
      </>,
    );

    expect(is_selectable(find_text("plain@example.com"))).toBe(true);
    expect(is_selectable(find_text("marked@example.com"))).toBe(true);
    expect(is_selectable(find_text("Filter"))).toBe(false);
  });

  it("covers the contact merge rows and keeps their addresses selectable", () => {
    const source = read("src/components/contacts/contact_merge_modal.tsx");

    expect(source).toMatch(/cursor-pointer select-none items-center/);
    expect(source).toContain("<bdi data-selectable>");
  });
});
