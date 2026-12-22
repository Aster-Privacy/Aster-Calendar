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
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { calendar_web_origin, mail_web_origin } from "@/lib/site_hosts";

const config = readFileSync(join(process.cwd(), "nginx.conf"), "utf8").replace(
  /\r\n/g,
  "\n",
);

function map_entries(name: string): Map<string, string> {
  const body = config.match(
    new RegExp(`map \\$host \\$${name} \\{\\n([\\s\\S]*?)\\n\\}`),
  )?.[1];

  return new Map(
    [...(body ?? "").matchAll(/^\s*"?([^"\s]+)"?\s+"([^"]*)";$/gm)].map(
      (entry) => [entry[1], entry[2]],
    ),
  );
}

describe("nginx app hosts", () => {
  it("pairs each calendar host with its own Mail origin", () => {
    expect(map_entries("aster_mail_origin")).toEqual(
      new Map([
        ["default", mail_web_origin("calendar.astermail.org")],
        ["calendar.aster.me", mail_web_origin("calendar.aster.me")],
      ]),
    );
  });

  it("lets only the paired Mail origin frame the bridge and panel pages", () => {
    const embedders = [...config.matchAll(/frame-ancestors ([^;]+);/g)].map(
      (match) => match[1],
    );

    expect(embedders).toEqual([
      "'none'",
      "$aster_mail_origin",
      "$aster_mail_origin",
    ]);
  });

  it("frames only the paired Mail origin from both page policies", () => {
    const frame_sources = [...config.matchAll(/frame-src ([^;]+);/g)].map(
      (match) => match[1].split(" "),
    );

    expect(frame_sources).toHaveLength(2);
    for (const sources of frame_sources) {
      expect(sources).toContain("$aster_mail_origin");
      expect(sources.join(" ")).not.toMatch(/app\.astermail|aster\.me|\*/);
    }
  });

  it("opens live updates on every calendar host", () => {
    for (const name of ["aster_csp", "aster_panel_csp"]) {
      const policy = map_entries(name).get("default") ?? "";

      for (const host of ["calendar.astermail.org", "calendar.aster.me"]) {
        expect(policy).toContain(
          ` ${calendar_web_origin(host).replace("https:", "wss:")} `,
        );
      }
      expect(policy).not.toContain("*.aster.me");
    }
  });

  it("keeps session cookies on the host that set them", () => {
    expect(map_entries("aster_cookie_domain")).toEqual(
      new Map([
        ["default", ".astermail.org"],
        ["calendar.aster.me", "calendar.aster.me"],
      ]),
    );
    expect(config.match(/proxy_cookie_domain /g)).toHaveLength(
      config.match(/proxy_pass http:\/\/backend:3000;/g)?.length ?? 0,
    );
  });

  it("sends password changes to the paired Mail origin", () => {
    expect(config).toContain("return 302 $aster_mail_origin/forgot-password;");
  });
});
