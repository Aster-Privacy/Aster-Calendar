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

import { is_internal_email } from "./keys";

describe("is_internal_email", () => {
  it.each([
    "sam@astermail.org",
    "sam@aster.cx",
    "sam@aster.me",
    "Sam@Aster.Me",
  ])("recognizes %s as hosted here", (address) => {
    expect(is_internal_email(address)).toBe(true);
  });

  it.each([
    "sam@example.com",
    "sam@notaster.me",
    "sam@aster.me.example.com",
    "sam@mail.aster.me",
  ])("treats %s as hosted elsewhere", (address) => {
    expect(is_internal_email(address)).toBe(false);
  });
});
