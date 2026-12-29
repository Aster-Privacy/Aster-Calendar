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
import { afterEach, describe, expect, it } from "vitest";

import { note_served_recovery } from "./served_recovery";

import {
  forget_recovery_reports,
  is_rolled_back_vault,
  pin_vault_generation,
} from "@/services/crypto/vault_generation";

const vault = (vault_generation: number) => ({
  identity_key: "identity-a",
  previous_keys: [],
  vault_generation,
});

afterEach(() => {
  localStorage.clear();
  forget_recovery_reports();
});

describe("note_served_recovery", () => {
  it("records the recovery a sign-in response reports", () => {
    pin_vault_generation("user-1", vault(10));
    note_served_recovery({
      user_id: "user-1",
      vault_recovered_write_count: 12,
    });

    expect(is_rolled_back_vault("user-1", vault(1))).toBe(false);
  });

  it("ignores responses without a user or a count", () => {
    pin_vault_generation("user-1", vault(10));
    note_served_recovery(null);
    note_served_recovery({ user_id: "user-1" });
    note_served_recovery({ vault_recovered_write_count: 12 });

    expect(is_rolled_back_vault("user-1", vault(1))).toBe(true);
  });
});
