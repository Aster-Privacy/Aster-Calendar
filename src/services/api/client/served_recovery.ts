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
import { note_recovery_report } from "@/services/crypto/vault_generation";

export function note_served_recovery(data: unknown): void {
  if (!data || typeof data !== "object") return;

  const { user_id, vault_recovered_write_count } = data as {
    user_id?: unknown;
    vault_recovered_write_count?: unknown;
  };

  if (typeof user_id === "string") {
    note_recovery_report(user_id, vault_recovered_write_count);
  }
}
