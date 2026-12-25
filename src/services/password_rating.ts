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

import { compute_password_strength_tier } from "./password_strength_score";
import {
  get_passphrase_from_memory,
  get_vault_owner_id,
} from "./crypto/memory_key_store";
import { secure_retrieve, secure_store } from "./crypto/secure_storage";

import { ignore_error } from "@/lib/ignore_error";

const RATING_KEY_PREFIX = "aster_password_rating_";

export async function save_password_rating(
  user_id: string,
  password: string,
): Promise<void> {
  try {
    await secure_store(
      `${RATING_KEY_PREFIX}${user_id}`,
      compute_password_strength_tier(password),
    );
  } catch (caught) {
    ignore_error("services/password_rating:save_password_rating", caught);
  }
}

export async function read_password_rating(): Promise<number | null> {
  const user_id = get_vault_owner_id();

  if (!user_id) return null;

  const password = get_passphrase_from_memory();

  if (password) {
    await save_password_rating(user_id, password);

    return compute_password_strength_tier(password);
  }

  const saved = await secure_retrieve<unknown>(
    `${RATING_KEY_PREFIX}${user_id}`,
  );

  return typeof saved === "number" ? saved : null;
}
