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
import { get_vault_from_memory, on_keys_ready } from "./memory_key_store";

import { APP_EVENTS, on_app_events } from "@/hooks/app_events";
import { ignore_error } from "@/lib/ignore_error";
import { get_current_account } from "@/services/account_manager";

async function send_start_report(): Promise<boolean> {
  const user_id = (await get_current_account())?.user?.id;

  if (!user_id || !get_vault_from_memory()?.ratchet_identity_key) return false;

  const { report_envelope_capability_at_start } =
    await import("./envelope_capability");

  return report_envelope_capability_at_start(user_id);
}

export function report_capability_when_ready(): () => void {
  let pending: Promise<void> = Promise.resolve();
  let finished = false;

  const report = () => {
    pending = pending
      .then(async () => {
        if (!finished) finished = await send_start_report();
      })
      .catch((caught) => {
        ignore_error("services/crypto/capability_report_start", caught);
      });
  };
  const stops = [
    on_keys_ready(report),
    on_app_events([APP_EVENTS.AUTH_READY], report),
  ];

  return () => {
    finished = true;
    stops.forEach((stop) => stop());
  };
}
