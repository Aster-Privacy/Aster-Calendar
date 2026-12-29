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
  backup_codes_available,
  fallback_after_passkey,
  fallback_from_backup,
  initial_second_factor_method,
} from "./second_factor_methods";

describe("initial_second_factor_method", () => {
  it("asks for the authenticator code first when a key is also enrolled", () => {
    expect(initial_second_factor_method(["totp", "webauthn"], true)).toBe(
      "totp",
    );
    expect(initial_second_factor_method(["totp", "webauthn"], false)).toBe(
      "totp",
    );
  });

  it("starts on the passkey when it is the only factor", () => {
    expect(initial_second_factor_method(["webauthn"], true)).toBe("webauthn");
  });

  it("never lands a passkey-only account on the authenticator screen", () => {
    expect(initial_second_factor_method(["webauthn"], false)).toBe("backup");
  });

  it("uses the authenticator code for totp-only and unknown accounts", () => {
    expect(initial_second_factor_method(["totp"], true)).toBe("totp");
    expect(initial_second_factor_method([], true)).toBe("totp");
    expect(initial_second_factor_method(["other"], false)).toBe("totp");
  });
});

describe("second factor fallbacks", () => {
  it("leaves the passkey for the authenticator code when enrolled", () => {
    expect(fallback_after_passkey(["totp", "webauthn"])).toBe("totp");
    expect(fallback_after_passkey(["webauthn"])).toBe("backup");
  });

  it("leaves the backup screen for the authenticator code or the passkey", () => {
    expect(fallback_from_backup(["totp", "webauthn"])).toBe("totp");
    expect(fallback_from_backup(["webauthn"])).toBe("webauthn");
  });

  it("offers backup codes only with an authenticator app", () => {
    expect(backup_codes_available(["totp", "webauthn"])).toBe(true);
    expect(backup_codes_available(["webauthn"])).toBe(false);
  });
});
