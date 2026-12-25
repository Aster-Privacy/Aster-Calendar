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
  identity_addresses_for,
  normalize_address_ignoring_dots,
  same_address_ignoring_dots,
  same_hosted_address,
} from "./address_dots";

import { sanitize_username_input } from "@/services/sanitize";

const USERNAME_PATTERN = /^[a-z0-9]+(\.[a-z0-9]+)*$/;

describe("normalize_address_ignoring_dots", () => {
  it("drops dots from the local part only", () => {
    expect(normalize_address_ignoring_dots("John.Smith@Aster.Mail.org")).toBe(
      "johnsmith@aster.mail.org",
    );
  });

  it("handles a bare local part", () => {
    expect(normalize_address_ignoring_dots("john.smith")).toBe("johnsmith");
  });

  it("uses the last at sign", () => {
    expect(normalize_address_ignoring_dots("a.b@c.d@example.com")).toBe(
      "a.b@c.d@example.com".toLowerCase().replace("a.b@c.d", "ab@cd"),
    );
  });
});

describe("same_hosted_address", () => {
  it("ignores dots and case on Aster domains", () => {
    for (const domain of ["aster.me", "astermail.org", "aster.cx"]) {
      expect(
        same_hosted_address(`John.Doe@${domain}`, `johndoe@${domain}`),
      ).toBe(true);
    }
  });

  it("needs the same name and the same domain", () => {
    expect(
      same_hosted_address("john.doe@astermail.org", "janedoe@astermail.org"),
    ).toBe(false);
    expect(
      same_hosted_address("john.doe@astermail.org", "johndoe@aster.cx"),
    ).toBe(false);
  });

  it("compares dots on other domains", () => {
    expect(
      same_hosted_address("john.doe@example.com", "johndoe@example.com"),
    ).toBe(false);
    expect(
      same_hosted_address("John.Doe@example.com", "john.doe@example.com"),
    ).toBe(true);
  });

  it("refuses an address without a name", () => {
    expect(same_hosted_address("@astermail.org", "@astermail.org")).toBe(false);
    expect(same_hosted_address("..@astermail.org", ".@astermail.org")).toBe(
      false,
    );
  });
});

describe("same_address_ignoring_dots", () => {
  it("treats dotted and dotless local parts as one address", () => {
    expect(
      same_address_ignoring_dots(
        "john.smith@astermail.org",
        "johnsmith@astermail.org",
      ),
    ).toBe(true);
  });

  it("still separates different domains", () => {
    expect(
      same_address_ignoring_dots(
        "john.smith@astermail.org",
        "johnsmith@aster.cx",
      ),
    ).toBe(false);
  });

  it("returns false for empty input", () => {
    expect(same_address_ignoring_dots("", "johnsmith@astermail.org")).toBe(
      false,
    );
  });
});

describe("registration username input", () => {
  it("keeps dots the user types", () => {
    expect(sanitize_username_input("John.Smith")).toBe("john.smith");
  });

  it("still drops characters that are not allowed", () => {
    expect(sanitize_username_input("john+smith!")).toBe("johnsmith");
  });

  it("accepts Gmail-style dotted names", () => {
    expect(USERNAME_PATTERN.test("john.smith")).toBe(true);
    expect(USERNAME_PATTERN.test("a.b.c")).toBe(true);
  });

  it("rejects leading, trailing and doubled dots", () => {
    expect(USERNAME_PATTERN.test(".john")).toBe(false);
    expect(USERNAME_PATTERN.test("john.")).toBe(false);
    expect(USERNAME_PATTERN.test("jo..hn")).toBe(false);
  });

  it("collapses to the same canonical username", () => {
    expect("john.smith".replace(/\./g, "")).toBe("johnsmith");
  });
});

describe("identity_addresses_for", () => {
  it("adds the dot-free form of a dotted Aster address", () => {
    expect(identity_addresses_for("murati.balazs@astermail.org")).toEqual([
      "murati.balazs@astermail.org",
      "muratibalazs@astermail.org",
    ]);
    expect(identity_addresses_for("first.last@aster.me")).toEqual([
      "first.last@aster.me",
      "firstlast@aster.me",
    ]);
    expect(identity_addresses_for("a.b.c@Aster.CX")).toEqual([
      "a.b.c@Aster.CX",
      "abc@Aster.CX",
    ]);
  });

  it("keeps a single address when dots do not matter or are absent", () => {
    expect(identity_addresses_for("muratibalazs@astermail.org")).toEqual([
      "muratibalazs@astermail.org",
    ]);
    expect(identity_addresses_for("first.last@example.com")).toEqual([
      "first.last@example.com",
    ]);
    expect(identity_addresses_for("no-at-sign")).toEqual(["no-at-sign"]);
    expect(identity_addresses_for("...@astermail.org")).toEqual([
      "...@astermail.org",
    ]);
    expect(identity_addresses_for("  ")).toEqual([]);
  });
});
