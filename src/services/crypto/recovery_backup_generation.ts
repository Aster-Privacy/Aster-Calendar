//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//

import type { EncryptedVault } from "./key_manager";

import type { ApiResponse } from "@/services/api/client/helpers";

export function next_backup_generation(
  vault: EncryptedVault,
  memory: EncryptedVault | null,
  previous: number,
  interrupted: number,
): number | null {
  const generation = vault.recovery_backup_generation ?? 0;
  const remembered = memory?.recovery_backup_generation ?? 0;

  if (
    !Number.isSafeInteger(generation) ||
    !Number.isSafeInteger(remembered) ||
    remembered < 0 ||
    generation < Math.max(previous, remembered) ||
    (!generation && (vault.recovery_backup_v2 || memory?.recovery_backup_v2))
  ) {
    return null;
  }
  if (!generation) return 0;

  const next = Math.max(generation, interrupted) + 1;

  return next < Number.MAX_SAFE_INTEGER ? next : null;
}

export function follows_interrupted_save(
  response: ApiResponse<unknown>,
  attempted: number,
): boolean {
  if (
    !attempted ||
    response.status !== 409 ||
    response.server_code !== "RECOVERY_BACKUP_OUTDATED"
  ) return false;

  const reported = response.details?.backup_generation ?? response.body?.backup_generation;

  return reported === attempted;
}
