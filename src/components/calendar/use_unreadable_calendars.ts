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
import { useCallback, useEffect, useState } from "react";

import { show_toast } from "@/components/toast/simple_toast";
import { use_auth_safe } from "@/contexts/auth/use_auth_hook";
import { ignore_error } from "@/lib/ignore_error";
import { use_i18n } from "@/lib/i18n/context";
import {
  type RemoveUnreadableOptions,
  remove_unreadable_calendars,
  remove_unreadable_events,
} from "@/services/api/calendar";
import {
  calendar_sync_engine,
  subscribe_calendar_sync,
} from "@/services/calendar/sync_engine";
import { restorable_key_set_count } from "@/services/calendar/restorable_keys";
import {
  UNREADABLE_NOTICE_CHANGED_EVENT,
  dismiss_unreadable_notice,
  is_unreadable_notice_dismissed,
  unreadable_notice_signature,
} from "@/services/calendar/unreadable_notice_dismissal";
import { LOCKED_DATA_CHANGED_EVENT } from "@/services/locked_sent_mail_store";

export function use_unreadable_calendar_count(): number {
  const [count, set_count] = useState(() =>
    calendar_sync_engine.unreadable_calendar_count(),
  );

  useEffect(() => {
    set_count(calendar_sync_engine.unreadable_calendar_count());

    return subscribe_calendar_sync(() => {
      set_count(calendar_sync_engine.unreadable_calendar_count());
    });
  }, []);

  return count;
}

export function use_decrypt_failure_count(): number {
  const [count, set_count] = useState(() =>
    calendar_sync_engine.decrypt_failure_count(),
  );

  useEffect(() => {
    set_count(calendar_sync_engine.decrypt_failure_count());

    return subscribe_calendar_sync(() => {
      set_count(calendar_sync_engine.decrypt_failure_count());
    });
  }, []);

  return count;
}

export function use_restorable_calendar_keys(active: boolean): {
  restorable: boolean;
  account_id: string | null;
} {
  const auth = use_auth_safe();
  const account_id = auth?.user?.id ?? null;
  const [restorable, set_restorable] = useState(false);

  useEffect(() => {
    if (!active || !account_id) {
      set_restorable(false);

      return;
    }

    let cancelled = false;

    const check = () => {
      void restorable_key_set_count()
        .then((count) => {
          if (!cancelled) set_restorable((count ?? 0) > 0);
        })
        .catch((caught) =>
          ignore_error("calendar/use_unreadable_calendars:restorable", caught),
        );
    };

    const on_locked_data_changed = () => {
      check();
      void calendar_sync_engine
        .retry_failed_decrypts()
        .catch((caught) =>
          ignore_error("calendar/use_unreadable_calendars:recovered", caught),
        );
    };

    check();
    window.addEventListener(LOCKED_DATA_CHANGED_EVENT, on_locked_data_changed);

    return () => {
      cancelled = true;
      window.removeEventListener(
        LOCKED_DATA_CHANGED_EVENT,
        on_locked_data_changed,
      );
    };
  }, [active, account_id]);

  return { restorable: active && restorable, account_id };
}

export function use_account_keys_state(): {
  loading: boolean;
  ready: boolean;
} {
  const read_state = () => ({
    loading: calendar_sync_engine.account_keys_loading(),
    ready: calendar_sync_engine.account_keys_ready(),
  });
  const [state, set_state] = useState(read_state);

  useEffect(() => {
    const sync_state = () => {
      const next = read_state();

      set_state((previous) =>
        previous.loading === next.loading && previous.ready === next.ready
          ? previous
          : next,
      );
    };

    sync_state();

    return subscribe_calendar_sync(sync_state);
  }, []);

  return state;
}

export function use_retry_calendar_decrypts(): {
  is_retrying: boolean;
  retry: () => Promise<number>;
} {
  const { t } = use_i18n();
  const [is_retrying, set_is_retrying] = useState(false);

  const retry = useCallback(async () => {
    const before = calendar_sync_engine.decrypt_failure_count();
    let remaining = before;

    set_is_retrying(true);
    try {
      await calendar_sync_engine.pull_delta();
      remaining = await calendar_sync_engine.retry_failed_decrypts();
    } catch (caught) {
      ignore_error("calendar/use_unreadable_calendars:retry", caught);
      remaining = calendar_sync_engine.decrypt_failure_count();
    } finally {
      set_is_retrying(false);
    }

    const opened = Math.max(0, before - remaining);

    if (opened > 0) {
      show_toast(
        t("calendar.decrypt_retry_opened", { count: opened }),
        "success",
      );
    }
    if (remaining > 0) {
      show_toast(
        t("calendar.decrypt_retry_still_failed", { count: remaining }),
        "error",
      );
    }

    return remaining;
  }, [t]);

  return { is_retrying, retry };
}

function current_unreadable_signature(): string {
  return unreadable_notice_signature(
    calendar_sync_engine.unreadable_calendar_rows().map((row) => row.id),
    calendar_sync_engine.unreadable_event_rows().map((row) => row.id),
  );
}

export function use_unreadable_notice_dismissal(): {
  dismissed: boolean;
  dismiss: () => void;
} {
  const auth = use_auth_safe();
  const account_id = auth?.user?.id ?? null;
  const read_dismissed = useCallback(
    () =>
      is_unreadable_notice_dismissed(
        account_id,
        current_unreadable_signature(),
      ),
    [account_id],
  );
  const [dismissed, set_dismissed] = useState(read_dismissed);

  useEffect(() => {
    const sync_dismissed = () => set_dismissed(read_dismissed());

    sync_dismissed();
    window.addEventListener(UNREADABLE_NOTICE_CHANGED_EVENT, sync_dismissed);
    const unsubscribe = subscribe_calendar_sync(sync_dismissed);

    return () => {
      window.removeEventListener(
        UNREADABLE_NOTICE_CHANGED_EVENT,
        sync_dismissed,
      );
      unsubscribe();
    };
  }, [read_dismissed]);

  const dismiss = useCallback(() => {
    dismiss_unreadable_notice(account_id, current_unreadable_signature());
  }, [account_id]);

  return { dismissed, dismiss };
}

export function use_remove_unreadable_calendars(): {
  is_removing: boolean;
  remove: (options?: RemoveUnreadableOptions) => Promise<void>;
} {
  const { t } = use_i18n();
  const [is_removing, set_is_removing] = useState(false);

  const remove = useCallback(async (options: RemoveUnreadableOptions = {}) => {
    set_is_removing(true);
    try {
      const { outcome, removed } = await remove_unreadable_calendars(options);

      if (
        outcome === "removed" &&
        calendar_sync_engine.unreadable_event_rows().length > 0
      ) {
        await remove_unreadable_events(options).catch((caught) =>
          ignore_error(
            "calendar/use_unreadable_calendars:remove_leftover_events",
            caught,
          ),
        );
      }

      if (outcome === "removed") {
        show_toast(
          t("calendar.unreadable_removed", { count: removed }),
          "success",
        );
      } else if (outcome === "opened") {
        show_toast(t("calendar.unreadable_opened_instead"), "success");
      } else if (outcome === "keys_unavailable") {
        show_toast(t("calendar.unreadable_remove_keys_unavailable"), "error");
      } else if (outcome === "recoverable") {
        show_toast(t("calendar.unreadable_recoverable"), "error");
      } else if (outcome === "failed") {
        show_toast(t("calendar.unreadable_remove_failed"), "error");
      }
    } catch (caught) {
      ignore_error("calendar/use_unreadable_calendars:remove", caught);
      show_toast(t("calendar.unreadable_remove_failed"), "error");
    } finally {
      set_is_removing(false);
    }
  }, [t]);

  return { is_removing, remove };
}

export function use_remove_unreadable_events(): {
  is_removing: boolean;
  remove: () => Promise<number>;
} {
  const { t } = use_i18n();
  const [is_removing, set_is_removing] = useState(false);

  const remove = useCallback(async () => {
    set_is_removing(true);
    try {
      const { outcome, removed } = await remove_unreadable_events();

      if (outcome === "removed") {
        show_toast(
          t("calendar.decrypt_removed", { count: removed }),
          "success",
        );
      } else if (outcome === "opened") {
        show_toast(t("calendar.decrypt_remove_opened_instead"), "success");
      } else if (outcome === "keys_unavailable") {
        show_toast(t("calendar.unreadable_remove_keys_unavailable"), "error");
      } else if (outcome === "recoverable") {
        show_toast(t("calendar.unreadable_recoverable"), "error");
      } else if (outcome === "failed") {
        show_toast(t("calendar.decrypt_remove_failed"), "error");
      }
    } catch (caught) {
      ignore_error("calendar/use_unreadable_calendars:remove_events", caught);
      show_toast(t("calendar.decrypt_remove_failed"), "error");
    } finally {
      set_is_removing(false);
    }

    return calendar_sync_engine.decrypt_failure_count();
  }, [t]);

  return { is_removing, remove };
}
