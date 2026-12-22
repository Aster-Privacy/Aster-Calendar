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
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { build_event_link } from "@/components/calendar/event_link";
import {
  calendar_web_origin,
  mail_web_origin,
  marketing_url,
  status_page_url,
} from "@/lib/site_hosts";

const CURRENT_HOSTS = [
  "calendar.astermail.org",
  "cal.astermail.org",
  "calendar.aster.cx",
  "tauri.localhost",
  "localhost",
  "evilaster.me",
  "calendar.aster.me.evil.example",
  "",
];

describe("site hosts", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("keeps every current host on the current links", () => {
    for (const host of CURRENT_HOSTS) {
      expect(mail_web_origin(host), host).toBe("https://app.astermail.org");
      expect(calendar_web_origin(host), host).toBe(
        "https://calendar.astermail.org",
      );
      expect(marketing_url("/terms", host), host).toBe(
        "https://astermail.org/terms",
      );
      expect(status_page_url(host), host).toBe("https://status.astermail.org");
    }
  });

  it("links aster.me pages to aster.me hosts", () => {
    for (const host of ["calendar.aster.me", "CALENDAR.ASTER.ME"]) {
      expect(mail_web_origin(host), host).toBe("https://mail.aster.me");
      expect(calendar_web_origin(host), host).toBe("https://calendar.aster.me");
      expect(marketing_url("/terms#section-9", host), host).toBe(
        "https://aster.me/terms#section-9",
      );
      expect(status_page_url(host), host).toBe("https://status.aster.me");
    }
  });

  it("reads the host of the current page by default", async () => {
    vi.stubGlobal("window", {
      location: { hostname: "calendar.aster.me" },
    });
    vi.resetModules();

    const { MAIL_LINK_DEVICE_URL } =
      await import("@/lib/device_link_commitment");
    const { pricing_comparison_url } = await import("@/lib/canonical_urls");

    expect(MAIL_LINK_DEVICE_URL).toBe("https://mail.aster.me/link-device");
    expect(pricing_comparison_url()).toBe("https://aster.me/pricing");
  });

  it("keeps fixed marketing links out of components and pages", () => {
    const fixed = ["components", "pages"].flatMap((folder) =>
      readdirSync(join(process.cwd(), "src", folder), { recursive: true })
        .map(String)
        .filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file))
        .filter((file) =>
          /https:\/\/astermail\.org\b/.test(
            readFileSync(join(process.cwd(), "src", folder, file), "utf8"),
          ),
        ),
    );

    expect(fixed).toEqual([]);
  });

  it("builds event links on the host the page runs on", () => {
    const link = build_event_link(
      { origin: calendar_web_origin("calendar.aster.me"), pathname: "/" },
      { id: "evt-1", starts_at: "2026-03-04T12:00:00.000Z" },
    );

    expect(new URL(link).origin).toBe("https://calendar.aster.me");
  });
});
