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

import {
  default_signup_domain,
  is_account_domain,
  parse_signup_domain,
  primary_address_domains,
  signup_domains,
  to_account_domain,
} from "./mail_domains";

afterEach(() => vi.unstubAllEnvs());

describe("mail domains before launch", () => {
  it("offers the current sign-up domains", () => {
    vi.stubEnv("VITE_NEW_DOMAIN_LIVE", "");

    expect(signup_domains()).toEqual(["astermail.org", "aster.cx"]);
    expect(default_signup_domain()).toBe("astermail.org");
    expect(parse_signup_domain("aster.me")).toBeNull();
    expect(primary_address_domains()).not.toContain("aster.me");
  });
});

describe("mail domains after launch", () => {
  it("defaults to aster.me and stops offering aster.cx at sign-up", () => {
    vi.stubEnv("VITE_NEW_DOMAIN_LIVE", "true");

    expect(signup_domains()).toEqual(["aster.me", "astermail.org"]);
    expect(default_signup_domain()).toBe("aster.me");
    expect(parse_signup_domain("aster.cx")).toBeNull();
    expect(primary_address_domains()).toEqual([
      "aster.me",
      "astermail.org",
      "aster.cx",
    ]);
  });
});

const not_account_domains = [
  "notaster.me",
  "notastermail.org",
  "aster.me.example.com",
  "mail.aster.me",
  "@aster.me",
  " aster.me",
  "aster.me.",
  "astermail.me",
  "astermail.net",
  "example.com",
  "",
  null,
  undefined,
  42,
];

describe("account domains", () => {
  it.each(["", "true"])("refuses lookalikes with the flag set to %j", (flag) => {
    vi.stubEnv("VITE_NEW_DOMAIN_LIVE", flag);

    for (const raw of not_account_domains) {
      expect(is_account_domain(raw), String(raw)).toBe(false);
      expect(to_account_domain(raw), String(raw)).toBeNull();
    }
  });

  it("accepts every account domain before launch", () => {
    vi.stubEnv("VITE_NEW_DOMAIN_LIVE", "");

    expect(is_account_domain("astermail.org")).toBe(true);
    expect(is_account_domain("aster.cx")).toBe(true);
    expect(is_account_domain("aster.me")).toBe(true);
    expect(to_account_domain("aster.cx")).toBe("aster.cx");
    expect(to_account_domain("aster.me")).toBe("aster.me");
  });

  it("accepts all three domains after launch", () => {
    vi.stubEnv("VITE_NEW_DOMAIN_LIVE", "true");

    for (const domain of ["aster.me", "astermail.org", "aster.cx"]) {
      expect(is_account_domain(domain)).toBe(true);
      expect(to_account_domain(domain)).toBe(domain);
    }
  });
});
