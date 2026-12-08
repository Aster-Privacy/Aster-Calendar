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
import { useEffect, useRef } from "react";

import { use_auth } from "@/contexts/auth/use_auth_hook";
import { use_i18n } from "@/lib/i18n/context";
import {
  event_to_draft,
  subscribe_calendar_changes,
  update_event,
} from "@/services/api/calendar";
import {
  cancel_email_reminder,
  schedule_email_reminder,
} from "@/services/api/calendar_email_reminders";
import { is_app_network_locked } from "@/services/app_lock_network_gate";
import {
  compose_email_reminder,
  create_email_reminder_syncer,
} from "@/services/calendar/email_reminder_sync";
import { calendar_sync_engine } from "@/services/calendar/sync_engine";

const FIRST_SYNC_DELAY_MS = 4_000;
const CHANGE_DEBOUNCE_MS = 3_000;
const REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000;

export function use_calendar_email_reminders(): void {
  const { current_account_id } = use_auth();
  const { t, language } = use_i18n();
  const latest = useRef({ t, language });

  latest.current = { t, language };

  useEffect(() => {
    if (!current_account_id) {
      return;
    }

    let cancelled = false;
    let timer: number | null = null;
    const syncer = create_email_reminder_syncer({
      schedule: schedule_email_reminder,
      cancel: cancel_email_reminder,
      save: async (event, fields) => {
        if (cancelled) {
          return false;
        }

        const current = calendar_sync_engine.get_event(event.id) ?? event;
        const result = await update_event(event.id, {
          ...event_to_draft(current),
          ...fields,
        });

        return result.data !== null;
      },
      compose: (occurrence) =>
        compose_email_reminder(
          occurrence,
          latest.current.t,
          latest.current.language,
        ),
      now: () => Date.now(),
    });

    const run = async () => {
      if (cancelled || is_app_network_locked()) {
        return;
      }

      try {
        await calendar_sync_engine.ensure_loaded();

        if (!cancelled) {
          await syncer.sync(calendar_sync_engine.get_events());
        }
      } catch {
        return;
      }
    };

    const schedule = (delay: number) => {
      if (timer !== null) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(() => {
        timer = null;
        void run();
      }, delay);
    };

    schedule(FIRST_SYNC_DELAY_MS);

    const unsubscribe = subscribe_calendar_changes(() =>
      schedule(CHANGE_DEBOUNCE_MS),
    );
    const interval = window.setInterval(() => void run(), REFRESH_INTERVAL_MS);

    return () => {
      cancelled = true;
      unsubscribe();
      window.clearInterval(interval);

      if (timer !== null) {
        window.clearTimeout(timer);
      }

      syncer.reset();
    };
  }, [current_account_id]);
}
