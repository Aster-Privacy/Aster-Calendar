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
import { purge_all_local_data } from "./purge_local_data";
import { with_timeout } from "./auth_helpers";
import {
  clear_signed_out_account_caches,
  clear_signed_out_account_storage,
} from "./signed_out_account_caches";
import {
  PENDING_SIGN_OUT_KEY,
  clear_pending_sign_out,
  complete_pending_sign_out,
  is_capped_sign_out,
  is_sign_out_pending,
  keep_pending_sign_out,
  read_pending_sign_out,
  read_pending_sign_outs,
  write_pending_sign_out,
  type PendingSignOut,
} from "./pending_sign_out_marker";
import {
  clear_stored_encrypted_vault,
  clear_session_passphrase,
} from "./session_passphrase";

import { ignore_error } from "@/lib/ignore_error";
import { purge_signed_out_reminders } from "@/lib/reminder_sign_out";
import { clear_handoff_grants } from "@/lib/session_handoff/session_handoff_grant";
import { api_client } from "@/services/api/client";
import { clear_vault_from_memory } from "@/services/crypto/memory_key_store";
import {
  clear_app_lock_config,
  clear_session_unlock,
} from "@/services/app_lock_store";
import {
  stop_session_timeout,
  clear_session_timeout_data,
} from "@/services/session_timeout_service";
import {
  remove_account as storage_remove_account,
  switch_account as storage_switch_account,
} from "@/services/account_manager";
export {
  PENDING_SIGN_OUT_KEY,
  clear_pending_sign_out,
  keep_pending_sign_out,
  read_pending_sign_out,
  read_pending_sign_outs,
};
export type { PendingSignOut };

export function mark_sign_out_pending(pending: PendingSignOut): void {
  purge_signed_out_reminders(pending.kind === "account" ? pending.account_id : null);
  clear_handoff_grants(pending.kind === "account" ? pending.account_id : null);
  write_pending_sign_out(pending);
}

export async function wipe_signed_out_account(
  account_id: string,
  survivor_id: string,
): Promise<boolean> {
  stop_session_timeout();
  clear_vault_from_memory();
  const cleared = await with_timeout(
    clear_signed_out_account_caches(account_id),
    3000,
  );
  clear_stored_encrypted_vault(account_id);
  await with_timeout(clear_session_passphrase(account_id), 2000);
  clear_session_timeout_data(account_id);
  clear_app_lock_config(account_id);
  clear_session_unlock(account_id);
  api_client.clear_dev_token();

  await with_timeout(api_client.clear_session_cookies(), 2000);

  await with_timeout(storage_remove_account(account_id), 2000);
  await with_timeout(storage_switch_account(survivor_id), 2000);
  api_client.clear_in_memory_token();

  return cleared === true;
}

async function wipe_kept_sign_out(pending: PendingSignOut): Promise<boolean> {
  if (pending.kind === "all") {
    return purge_all_local_data({ local_only: true });
  }

  const { account_id } = pending;
  const cleared = await with_timeout(
    clear_signed_out_account_caches(account_id),
    3000,
  );

  if (!is_sign_out_pending(pending)) return false;

  clear_stored_encrypted_vault(account_id);
  await with_timeout(clear_session_passphrase(account_id), 2000);
  clear_session_timeout_data(account_id);
  clear_app_lock_config(account_id);
  clear_session_unlock(account_id);
  await with_timeout(storage_remove_account(account_id), 2000);

  return cleared === true;
}

async function wipe_pending(pending: PendingSignOut): Promise<boolean> {
  if (pending.attempts) return wipe_kept_sign_out(pending);
  if (pending.kind === "account") {
    return wipe_signed_out_account(pending.account_id, pending.survivor_id);
  }

  return purge_all_local_data();
}

export async function run_pending_sign_out(
  pending: PendingSignOut,
): Promise<boolean> {
  const listed = pending.kind === "all" ? read_pending_sign_outs() : undefined;
  let done = false;

  try {
    done = await wipe_pending(pending);
  } finally {
    if (done) complete_pending_sign_out(pending);
    else keep_pending_sign_out(pending, listed);
  }

  return done;
}

export async function finish_pending_sign_out(): Promise<boolean> {
  const failures: unknown[] = [];
  let ran = false;

  for (const pending of read_pending_sign_outs()) {
    if (is_capped_sign_out(pending) || !is_sign_out_pending(pending)) continue;
    ran = true;

    try {
      await run_pending_sign_out(pending);
    } catch (caught) {
      failures.push(caught);
    }
  }

  if (failures.length > 0) throw failures[0];

  return ran;
}

function capped_account_ids(): string[] {
  return read_pending_sign_outs().flatMap((entry) =>
    entry.kind === "account" && is_capped_sign_out(entry)
      ? [entry.account_id]
      : [],
  );
}

async function clean_capped_account(account_id: string): Promise<void> {
  const removed = storage_remove_account(account_id);

  clear_stored_encrypted_vault(account_id);
  const passphrase_cleared = clear_session_passphrase(account_id);

  clear_session_timeout_data(account_id);
  clear_app_lock_config(account_id);
  clear_session_unlock(account_id);
  await with_timeout(Promise.all([removed, passphrase_cleared]), 2000);

  if (!capped_account_ids().includes(account_id)) return;
  if (!(await clear_signed_out_account_storage(account_id))) return;
  if (capped_account_ids().includes(account_id)) {
    complete_pending_sign_out({
      kind: "account",
      account_id,
      survivor_id: account_id,
    });
  }
}

let capped_cleanup: Promise<void> | null = null;

export function finish_capped_sign_outs(): Promise<void> {
  capped_cleanup ??= Promise.all(
    capped_account_ids().map((account_id) =>
      clean_capped_account(account_id).catch((caught) =>
        ignore_error("contexts/auth/pending_sign_out:capped", caught),
      ),
    ),
  ).then(() => {
    capped_cleanup = null;
  });

  return capped_cleanup;
}
