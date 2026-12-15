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
import { useEffect, useState } from "react";
import { Button, ButtonSpinner } from "@aster/ui";
import { LockClosedIcon, XMarkIcon } from "@heroicons/react/24/outline";

import {
  use_account_keys_state,
  use_remove_unreadable_events,
  use_restorable_calendar_keys,
  use_retry_calendar_decrypts,
} from "@/components/calendar/use_unreadable_calendars";
import { RecoverDataModal } from "@/components/common/recover_data_modal";
import { ConfirmationModal } from "@/components/modals/confirmation_modal";
import { use_i18n } from "@/lib/i18n/context";
import {
  calendar_sync_engine,
  subscribe_calendar_sync,
} from "@/services/calendar/sync_engine";

export function CalendarDecryptBanner() {
  const { t } = use_i18n();
  const [count, set_count] = useState(() =>
    calendar_sync_engine.decrypt_failure_count(),
  );
  const { is_retrying, retry } = use_retry_calendar_decrypts();
  const { loading: keys_loading, ready: keys_ready } = use_account_keys_state();
  const { is_removing, remove } = use_remove_unreadable_events();
  const [is_remove_open, set_is_remove_open] = useState(false);
  const [unreadable_event_count, set_unreadable_event_count] = useState(
    () => calendar_sync_engine.unreadable_event_rows().length,
  );
  const [dismissed_count, set_dismissed_count] = useState(0);
  const { restorable, account_id } = use_restorable_calendar_keys(count > 0);
  const [is_recover_open, set_is_recover_open] = useState(false);

  useEffect(
    () =>
      subscribe_calendar_sync(() => {
        set_count(calendar_sync_engine.decrypt_failure_count());
        set_unreadable_event_count(
          calendar_sync_engine.unreadable_event_rows().length,
        );
      }),
    [],
  );

  useEffect(() => {
    if (count === 0) set_dismissed_count(0);
  }, [count]);

  const confirm_remove = async () => {
    const remaining = await remove();

    set_count(remaining);
    set_is_remove_open(false);
  };

  const remove_dialog = (
    <>
      {account_id && (
        <RecoverDataModal
          account_id={account_id}
          is_open={is_recover_open}
          on_close={() => set_is_recover_open(false)}
        />
      )}
      <ConfirmationModal
      cancel_text={t("common.cancel")}
      confirm_text={t("calendar.unreadable_remove_confirm")}
      is_loading={is_removing}
      is_open={is_remove_open}
      message={t("calendar.decrypt_remove_message")}
      on_cancel={() => set_is_remove_open(false)}
      on_confirm={() => {
        void confirm_remove();
      }}
      title={t("calendar.decrypt_remove_title", {
        count: unreadable_event_count,
      })}
      variant="danger"
    />
    </>
  );

  if (keys_loading || count === 0 || count <= dismissed_count) {
    return remove_dialog;
  }

  return (
    <>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-3 md:bottom-auto md:top-3 md:px-4"
        data-testid="calendar-decrypt-banner"
        role="alert"
      >
        <div className="aster_floating pointer-events-auto flex w-full max-w-[600px] flex-col gap-2 rounded-[var(--aster-radius-floating)] px-3 py-2.5 md:flex-row md:items-center md:gap-3 md:pe-2 md:ps-4">
          <div className="flex min-w-0 flex-1 items-start gap-3 md:items-center">
            <LockClosedIcon
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--color-warning)] md:mt-0"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-semibold leading-5 text-txt-primary md:truncate">
                {t("calendar.decrypt_failed_title")}
              </span>
              <span
                className="text-[12px] leading-4 text-txt-secondary md:line-clamp-2"
                data-testid="calendar-decrypt-banner-count"
              >
                {t(
                  restorable
                    ? "calendar.decrypt_failed_recoverable_banner"
                    : "calendar.decrypt_failed_banner",
                  { count },
                )}
              </span>
            </span>
            <span className="-me-1 -mt-1 flex flex-shrink-0 md:hidden">
              <Button
                aria-label={t("common.dismiss")}
                className="h-8 w-8 text-txt-muted"
                data-testid="calendar-decrypt-banner-dismiss-compact"
                size="icon"
                type="button"
                variant="ghost"
                onClick={() => set_dismissed_count(count)}
              >
                <XMarkIcon aria-hidden="true" className="h-4 w-4" />
              </Button>
            </span>
          </div>
          <div
            className="flex flex-wrap items-center justify-end gap-2 md:flex-nowrap"
            data-testid="calendar-decrypt-banner-actions"
          >
            <Button
              className="flex-shrink-0 whitespace-nowrap"
              data-testid="calendar-decrypt-banner-retry"
              disabled={is_retrying}
              size="sm"
              type="button"
              variant="secondary"
              onClick={() => {
                void retry().then((remaining) => set_count(remaining));
              }}
            >
              {is_retrying && <ButtonSpinner />}
              {t("calendar.decrypt_failed_retry")}
            </Button>
            {restorable && (
              <Button
                className="flex-shrink-0 whitespace-nowrap"
                data-testid="calendar-decrypt-banner-recover"
                disabled={is_retrying}
                size="sm"
                type="button"
                variant="secondary"
                onClick={() => set_is_recover_open(true)}
              >
                {t("calendar.unreadable_recover_action")}
              </Button>
            )}
            {keys_ready && !restorable && unreadable_event_count > 0 && (
              <Button
                className="flex-shrink-0 whitespace-nowrap"
                data-testid="calendar-decrypt-banner-remove"
                disabled={is_retrying || is_removing}
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => set_is_remove_open(true)}
              >
                {t("calendar.decrypt_failed_remove")}
              </Button>
            )}
            <span className="hidden flex-shrink-0 md:flex">
              <Button
                aria-label={t("common.dismiss")}
                className="h-8 w-8 text-txt-muted"
                data-testid="calendar-decrypt-banner-dismiss"
                size="icon"
                type="button"
                variant="ghost"
                onClick={() => set_dismissed_count(count)}
              >
                <XMarkIcon aria-hidden="true" className="h-4 w-4" />
              </Button>
            </span>
          </div>
        </div>
      </div>
      {remove_dialog}
    </>
  );
}
