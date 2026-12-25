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

import { clear_account_scoped_caches } from "./auth_helpers";

import { purge_signed_out_reminders } from "@/lib/reminder_sign_out";
import { clear_handoff_grants } from "@/lib/session_handoff/session_handoff_grant";
import { clear_escrow_miss_cache } from "@/services/crypto/message_escrow";
import {
  clear_billing_cache,
} from "@/components/settings/billing/billing_cache";
import {
  clear_family_cache,
} from "@/components/settings/billing/family_section/family_cache";
import { ignore_error } from "@/lib/ignore_error";
import { clear_icon_cache } from "@/lib/icon_cache";
import { purge_favicon_cache } from "@/lib/favicon_cache_db";
import { delete_account_storage } from "@/services/crypto/storage_key_names";

function run_clearer(clear: () => void): void {
  try {
    clear();
  } catch (caught) {
    ignore_error("contexts/auth/signed_out_account_caches:clear", caught);
  }
}

async function delete_stored_account_data(account_id: string): Promise<boolean> {
  try {
    await delete_account_storage(account_id);

    return true;
  } catch (caught) {
    ignore_error(
      "contexts/auth/signed_out_account_caches:account_storage",
      caught,
    );

    return false;
  }
}

export async function clear_signed_out_account_storage(
  account_id: string,
): Promise<boolean> {
  const grants_cleared = clear_handoff_grants(account_id);

  purge_signed_out_reminders(account_id);
  const stored_cleared = await delete_stored_account_data(account_id);

  const calendar_cleared = await import("@/services/calendar/sync_store")
    .then((module) => module.clear_sync_account(account_id))
    .catch((caught) => {
      ignore_error("contexts/auth/signed_out_account_caches:calendar", caught);

      return false;
    });

  return grants_cleared && stored_cleared && calendar_cleared;
}

export async function clear_signed_out_account_caches(
  account_id?: string | null,
): Promise<boolean> {
  let stored_cleared = clear_handoff_grants(account_id ?? null);

  purge_signed_out_reminders(account_id ?? null);
  run_clearer(() => clear_escrow_miss_cache());
  run_clearer(() => clear_billing_cache());
  run_clearer(() => clear_family_cache());
  run_clearer(() => clear_icon_cache());

  if (account_id) {
    if (!(await delete_stored_account_data(account_id))) stored_cleared = false;
  }

  await purge_favicon_cache().catch((caught) =>
    ignore_error("contexts/auth/signed_out_account_caches:favicons", caught),
  );

  await clear_account_scoped_caches(
    account_id ? { account_id } : "current_account",
  );

  return stored_cleared;
}
