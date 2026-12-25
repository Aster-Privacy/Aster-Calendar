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
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  owner: "account-a" as string | null,
  password: null as string | null,
  stored: new Map<string, unknown>(),
  store_fails: false,
}));

vi.mock("./crypto/memory_key_store", () => ({
  get_vault_owner_id: () => h.owner,
  get_passphrase_from_memory: () => h.password,
}));

vi.mock("./crypto/secure_storage", () => ({
  secure_store: async (key: string, value: unknown) => {
    if (h.store_fails) throw new Error("full");
    h.stored.set(key, value);
  },
  secure_retrieve: async (key: string) => h.stored.get(key) ?? null,
}));

import { read_password_rating, save_password_rating } from "./password_rating";
import { compute_password_strength_tier } from "./password_strength_score";

const PASSWORD = "Correct-Horse-Battery-42";

describe("password rating", () => {
  beforeEach(() => {
    h.owner = "account-a";
    h.password = null;
    h.stored.clear();
    h.store_fails = false;
  });

  it("stays available after the password leaves memory", async () => {
    await save_password_rating("account-a", PASSWORD);

    expect(await read_password_rating()).toBe(
      compute_password_strength_tier(PASSWORD),
    );
  });

  it("follows the password in memory", async () => {
    await save_password_rating("account-a", "short");
    h.password = PASSWORD;

    expect(await read_password_rating()).toBe(
      compute_password_strength_tier(PASSWORD),
    );
    h.password = null;
    expect(await read_password_rating()).toBe(
      compute_password_strength_tier(PASSWORD),
    );
  });

  it("keeps accounts apart", async () => {
    await save_password_rating("account-a", PASSWORD);
    h.owner = "account-b";

    expect(await read_password_rating()).toBeNull();
  });

  it("still rates the password when it can't be saved", async () => {
    h.store_fails = true;
    h.password = PASSWORD;

    expect(await read_password_rating()).toBe(
      compute_password_strength_tier(PASSWORD),
    );
  });

  it.each([
    "src/services/api/account.ts",
    "src/services/api/auth.ts",
    "src/components/settings/hooks/use_security/fetchers.ts",
    "src/components/settings/hooks/use_security/hook.ts",
  ])("isn't part of any request in %s", (file) => {
    const source = readFileSync(resolve(process.cwd(), file), "utf8");

    expect(source).not.toMatch(
      /\b(new_)?password_strength_tier\??:|password-strength/,
    );
  });
});
