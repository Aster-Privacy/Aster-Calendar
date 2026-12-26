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
import { clear_all_session_passphrases } from "./session_passphrase";
import { clear_account_memory_stores } from "./account_memory_stores";
import {
  read_server_sign_outs_for_wipe,
  restore_server_sign_outs_after_wipe,
} from "./server_sign_out";

import { purge_signed_out_reminders } from "@/lib/reminder_sign_out";
import {
  clear_handoff_grants,
  handoff_paused,
  remember_paused_handoff,
} from "@/lib/session_handoff/session_handoff_grant";
import { api_client } from "@/services/api/client";
import { logout_user } from "@/services/api/auth";
import { purge_favicon_cache } from "@/lib/favicon_cache_db";
import { clear_icon_cache } from "@/lib/icon_cache";
import { wipe_all_storage } from "@/services/crypto/secure_storage";
import {
  logout_all as storage_logout_all,
  clear_cache,
  clear_all_switch_tokens,
} from "@/services/account_manager";
import {
  clear_session,
  clear_all_session_data,
} from "@/services/secure_storage";
import { stop_session_timeout } from "@/services/session_timeout_service";
import { sync_client } from "@/services/sync_client";
import { clear_recovery_email_cache } from "@/services/api/recovery_email";
import { clear_all_app_lock_data } from "@/services/app_lock_store";
import { clear_vault_from_memory } from "@/services/crypto/memory_key_store";
import {
  clear_all_ratchet_states,
} from "@/services/crypto/ratchet_state_store";
import {
  clear_attachment_keys,
} from "@/services/crypto/inbound_attachment_keys";
import {
  clear_unreadable_attachment_rows,
} from "@/services/crypto/attachment_crypto";
import {
  clear_plaintext_cache,
} from "@/services/crypto/ratchet_plaintext_cache";
import { clear_escrow_miss_cache } from "@/services/crypto/message_escrow";
import { reset_special_offer_status } from "@/stores/special_offer_status";
import { safe_local_keys, safe_local_remove } from "@/lib/safe_storage";
import {
  clear_billing_cache,
} from "@/components/settings/billing/billing_cache";
import {
  clear_family_cache,
} from "@/components/settings/billing/family_section/family_cache";

const SERVER_SIGN_OUT_TIMEOUT_MS = 3000;

function settle_within<T>(task: Promise<T>, ms: number): Promise<T | null> {
  return new Promise<T | null>((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);

    task
      .then(
        (value) => value,
        () => null,
      )
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      });
  });
}

export async function purge_all_local_data(
  options: { local_only?: boolean } = {},
): Promise<boolean> {
  const errors: Error[] = [];

  const paused = handoff_paused();

  clear_handoff_grants();
  purge_signed_out_reminders(null);
  stop_session_timeout();

  sync_client.disconnect();
  clear_vault_from_memory();
  clear_account_memory_stores();
  clear_escrow_miss_cache();
  reset_special_offer_status();
  api_client.set_expected_user_id(null);

  const ends_shared_session =
    !options.local_only && api_client.is_shared_session_end_allowed();

  if (!options.local_only) api_client.begin_intentional_logout();
  if (ends_shared_session) {
    await settle_within(
      Promise.resolve().then(logout_user),
      SERVER_SIGN_OUT_TIMEOUT_MS,
    );
  }

  const unfinished_sign_outs = await read_server_sign_outs_for_wipe();

  try {
    await storage_logout_all();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  try {
    await wipe_all_storage();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  if (!clear_handoff_grants()) errors.push(new Error("session_handoff"));
  if (paused) remember_paused_handoff();
  clear_all_app_lock_data();
  for (const key of safe_local_keys()) {
    if (
      key.startsWith("aster:lockdown:") ||
      key === "pq_prekey_missing" ||
      key.startsWith("calendar_seen_booking_ids") ||
      key.startsWith("calendar_unreadable_notice_dismissed:") ||
      key.startsWith("astermail_pq_self_heal_at_") ||
      key.startsWith("astermail_pq_self_heal_keys_") ||
      key.startsWith("astermail_pq_reconciler_at_")
    ) {
      safe_local_remove(key);
    }
  }
  clear_cache();
  await import("@/services/calendar/sync_engine")
    .then((module) => module.clear_calendar_sync_state())
    .catch(() => undefined);
  await import("@/services/calendar/local_visibility")
    .then((module) => {
      module.forget_local_visibility_cache();
      module.remove_legacy_plain_visibility();
    })
    .catch(() => undefined);
  await import("@/services/calendar/sync_store")
    .then((module) => module.clear_calendar_sync_cache())
    .catch(() => undefined);
  await import("@/services/calendar/reminder_scheduler")
    .then((module) => {
      module.clear_fired_reminders();
    })
    .catch(() => undefined);
  clear_recovery_email_cache();
  clear_billing_cache();
  clear_family_cache();
  clear_session();
  clear_all_switch_tokens();
  clear_attachment_keys();
  clear_unreadable_attachment_rows();

  try {
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  try {
    await clear_all_ratchet_states();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  try {
    await clear_plaintext_cache();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  try {
    await clear_all_session_data();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  api_client.clear_auth_data();
  try {
    if (!options.local_only) await api_client.clear_session_cookies();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  try {
    await clear_all_session_passphrases();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  clear_icon_cache();

  try {
    await purge_favicon_cache();
  } catch (e) {
    errors.push(e instanceof Error ? e : new Error(String(e)));
  }

  await restore_server_sign_outs_after_wipe(unfinished_sign_outs);

  if (errors.length > 0 && import.meta.env.DEV) {
    errors.forEach((err) => console.error("purge_all_local_data:", err));
  }

  return errors.length === 0;
}
