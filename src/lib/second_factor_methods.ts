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
export type SecondFactorMethod = "totp" | "webauthn" | "backup";

export function has_second_factor_method(
  available_methods: string[],
  method: string,
): boolean {
  return available_methods.includes(method);
}

export function initial_second_factor_method(
  available_methods: string[],
  webauthn_usable: boolean,
): SecondFactorMethod {
  const has_webauthn = has_second_factor_method(available_methods, "webauthn");
  const has_totp = has_second_factor_method(available_methods, "totp");

  if (has_webauthn && webauthn_usable) return "webauthn";
  if (has_totp) return "totp";
  if (has_webauthn) return "backup";

  return "totp";
}

export function fallback_after_passkey(
  available_methods: string[],
): SecondFactorMethod {
  return has_second_factor_method(available_methods, "totp")
    ? "totp"
    : "backup";
}

export function fallback_from_backup(
  available_methods: string[],
): SecondFactorMethod {
  return has_second_factor_method(available_methods, "totp")
    ? "totp"
    : "webauthn";
}

export function backup_codes_available(available_methods: string[]): boolean {
  return has_second_factor_method(available_methods, "totp");
}
