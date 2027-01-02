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
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const source = readFileSync(
  resolve(process.cwd(), "src/styles/globals.css"),
  "utf8",
);

const rules = [
  ...source.matchAll(/^(\.compact-mode [^{}]+?)\s*\{([^{}]*)\}/gm),
].map((match) => ({
  selector: match[1],
  properties: [...match[2].matchAll(/([\w-]+)\s*:/g)].map((found) => found[1]),
}));

describe("compact spacing", () => {
  it("changes spacing and text size only", () => {
    const allowed = /^(gap|padding|margin|font-size|line-height)(-\w+)?$/;

    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      expect(
        rule.properties.filter((property) => !allowed.test(property)),
        rule.selector,
      ).toEqual([]);
    }
  });

  it("defines each rule once", () => {
    const selectors = rules.map((rule) => rule.selector);

    expect(selectors).toEqual([...new Set(selectors)]);
  });
});
