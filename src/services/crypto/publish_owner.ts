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
import { get_vault_owner_id } from "./memory_key_store";

async function session_user_id(): Promise<string | null> {
  try {
    const { get_current_account_id } = await import(
      "@/services/account_manager"
    );

    return await get_current_account_id();
  } catch {
    return null;
  }
}

function loaded_vault_owner(): string | null {
  try {
    return get_vault_owner_id();
  } catch {
    return null;
  }
}

export type PublishOwnerCheck = () => Promise<boolean>;

export async function capture_publish_owner_check(): Promise<PublishOwnerCheck> {
  const vault_owner = loaded_vault_owner();
  const expected_user_id = vault_owner ?? (await session_user_id());

  return async () => {
    if (!expected_user_id) return false;
    if ((await session_user_id()) !== expected_user_id) return false;

    return loaded_vault_owner() === vault_owner;
  };
}

export async function publish_owner_is_current(
  owner_user_id: string | null | undefined,
): Promise<boolean> {
  if (!owner_user_id) return false;
  if (get_vault_owner_id() !== owner_user_id) return false;
  if ((await session_user_id()) !== owner_user_id) return false;

  return get_vault_owner_id() === owner_user_id;
}
