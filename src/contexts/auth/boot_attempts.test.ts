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
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { run_boot_attempts } from "./boot_attempts";

describe("boot attempts", () => {
  it("runs again after an unexpected failure", async () => {
    const boot = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("storage"))
      .mockResolvedValueOnce(undefined);
    const give_up = vi.fn();

    await run_boot_attempts(boot, () => true, give_up, [1, 1]);

    expect(boot).toHaveBeenCalledTimes(2);
    expect(give_up).not.toHaveBeenCalled();
  });

  it("gives up after the last attempt", async () => {
    const boot = vi.fn(async () => {
      throw new Error("storage");
    });
    const give_up = vi.fn();

    await run_boot_attempts(boot, () => true, give_up, [1, 1]);

    expect(boot).toHaveBeenCalledTimes(3);
    expect(give_up).toHaveBeenCalledTimes(1);
  });

  it("does not repeat a boot that already reached the app", async () => {
    const boot = vi.fn(async () => {
      throw new Error("late");
    });
    const give_up = vi.fn();

    await run_boot_attempts(boot, () => false, give_up, [1, 1]);

    expect(boot).toHaveBeenCalledTimes(1);
    expect(give_up).toHaveBeenCalledTimes(1);
  });

  it("starts the app through these attempts", () => {
    const source = readFileSync(
      resolve(
        dirname(fileURLToPath(import.meta.url)),
        "use_auth_account_state.ts",
      ),
      "utf8",
    );

    expect(source).toContain("run_boot_attempts(");
    expect(source).toContain("await load_accounts_at_boot()");
    expect(source).not.toContain("verify_auth_status().catch(() => false)");
  });
});
