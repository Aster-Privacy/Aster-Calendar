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
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./purge_local_data", () => ({
  purge_all_local_data: vi.fn(async () => true),
}));

const { erase_device_data } = await import("./erase_device_data");

describe("erase_device_data", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("removes every account trace and keeps the sign-out records", async () => {
    const traces = [
      "astermail_vault_generation_user-1",
      "astermail_vault_lineage_user-1",
      "aster_calendar_v3_floor:user-1",
      "aster_calendar_prefs_floor:user-1",
      "aster:login_v2_accounts",
      "aster:login_salt_records",
      "aster:vanguard:user-1",
    ];

    for (const key of traces) localStorage.setItem(key, "1");
    localStorage.setItem("aster_server_sign_out", "kept");
    sessionStorage.setItem("aster:note", "1");

    expect(await erase_device_data()).toBe(true);

    for (const key of traces) expect(localStorage.getItem(key)).toBeNull();
    expect(localStorage.getItem("aster_server_sign_out")).toBe("kept");
    expect(sessionStorage.length).toBe(0);
  });
});
