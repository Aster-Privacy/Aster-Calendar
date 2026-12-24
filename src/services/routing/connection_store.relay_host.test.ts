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

vi.mock("@/services/api/client", () => ({
  api_client: { get: vi.fn(async () => ({ data: null })) },
}));

import { connection_store } from "./connection_store";
import { is_cdn_relay_supported } from "./tor_transport";

const STORAGE_KEY = "aster_connection_method";

const HOSTS_WITHOUT_RELAY = [
  "aster.me",
  "calendar.aster.me",
  "cal.aster.me",
  "mail.aster.me",
];

const HOSTS_WITH_RELAY = [
  "calendar.astermail.org",
  "cal.astermail.org",
  "app.astermail.org",
  "mail.aster.me.evil.example",
  "notaster.me",
  "aster.me.example",
  "tauri.localhost",
  "localhost",
  "",
];

function visit(hostname: string): void {
  vi.stubGlobal("location", { hostname });
}

describe("cdn relay availability by host", () => {
  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEY);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.removeItem(STORAGE_KEY);
  });

  it.each(HOSTS_WITHOUT_RELAY)("is not offered on %s", (hostname) => {
    visit(hostname);

    expect(is_cdn_relay_supported()).toBe(false);
  });

  it.each(HOSTS_WITH_RELAY)("is still offered on '%s'", (hostname) => {
    visit(hostname);

    expect(is_cdn_relay_supported()).toBe(true);
  });

  it.each(HOSTS_WITHOUT_RELAY)(
    "resets a saved relay to direct on %s and reports it once",
    async (hostname) => {
      visit(hostname);
      localStorage.setItem(STORAGE_KEY, "cdn_relay");

      await connection_store.initialize();

      expect(connection_store.get_method()).toBe("direct");
      expect(localStorage.getItem(STORAGE_KEY)).toBe("direct");
      expect(connection_store.take_unsupported_method_fallback()).toBe(
        "cdn_relay",
      );
      expect(connection_store.take_unsupported_method_fallback()).toBeNull();
    },
  );

  it.each(HOSTS_WITH_RELAY)(
    "keeps a saved relay on '%s' and reports nothing",
    async (hostname) => {
      visit(hostname);
      localStorage.setItem(STORAGE_KEY, "cdn_relay");

      await connection_store.initialize();

      expect(connection_store.get_method()).toBe("cdn_relay");
      expect(localStorage.getItem(STORAGE_KEY)).toBe("cdn_relay");
      expect(connection_store.take_unsupported_method_fallback()).toBeNull();
    },
  );
});
