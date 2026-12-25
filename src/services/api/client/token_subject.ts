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
function token_claim(
  token: string | null | undefined,
  name: string,
): string | null {
  if (!token) return null;

  const parts = token.split(".");

  if (parts.length !== 3 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const claims: unknown = JSON.parse(atob(padded));

    if (claims && typeof claims === "object" && name in claims) {
      const value = (claims as Record<string, unknown>)[name];

      return typeof value === "string" && value.length > 0 ? value : null;
    }
  } catch {
    return null;
  }

  return null;
}

export function token_subject(token: string | null | undefined): string | null {
  return token_claim(token, "sub");
}

export function token_session_id(
  token: string | null | undefined,
): string | null {
  return token_claim(token, "session_id");
}
