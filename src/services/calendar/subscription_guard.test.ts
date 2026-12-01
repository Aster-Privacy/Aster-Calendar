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
import { describe, expect, it } from "vitest";

import {
  keep_local_subscriptions,
  resolve_subscription_write,
} from "./subscription_guard";

const a = { id: "a", url: "https://x.example.com/a.ics", name: "A", color: "#111111" };
const b = { id: "b", url: "https://x.example.com/b.ics", name: "B", color: "#222222" };
const c = { id: "c", url: "https://x.example.com/c.ics", name: "C", color: "#333333" };

describe("resolve_subscription_write", () => {
  it("keeps entries the write did not remove", () => {
    expect(resolve_subscription_write([a, b], [a]).map((e) => e.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("drops only the explicitly removed entry", () => {
    expect(resolve_subscription_write([a, b], [a], ["b"])).toEqual([a]);
  });

  it("adds a new entry without losing existing ones", () => {
    expect(resolve_subscription_write([a, b], [a, b, c])).toEqual([a, b, c]);
  });

  it("refuses an empty write unless every entry is removed", () => {
    expect(resolve_subscription_write([a, b], [])).toEqual([a, b]);
    expect(resolve_subscription_write([a, b], [], ["a", "b"])).toEqual([]);
  });
});

describe("keep_local_subscriptions", () => {
  it("keeps the local list when the incoming list is empty", () => {
    const result = keep_local_subscriptions(
      { calendar_ics_subscriptions: [] },
      { calendar_ics_subscriptions: [a] },
    );

    expect(result.calendar_ics_subscriptions).toEqual([a]);
  });

  it("accepts a non-empty incoming list", () => {
    const result = keep_local_subscriptions(
      { calendar_ics_subscriptions: [b] },
      { calendar_ics_subscriptions: [a] },
    );

    expect(result.calendar_ics_subscriptions).toEqual([b]);
  });
});
