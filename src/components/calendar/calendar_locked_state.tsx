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
import { useState } from "react";
import { Button, ButtonSpinner } from "@aster/ui";

import { CalendarEmptyState } from "@/components/calendar/calendar_empty_state";
import { NoCalendarsIllustration } from "@/components/calendar/illustrations/calendar_illustrations";
import {
  use_account_keys_state,
  use_remove_unreadable_calendars,
  use_restorable_calendar_keys,
  use_retry_calendar_decrypts,
  use_unreadable_calendar_count,
  use_unreadable_notice_dismissal,
} from "@/components/calendar/use_unreadable_calendars";
import { RecoverDataModal } from "@/components/common/recover_data_modal";
import { ConfirmationModal } from "@/components/modals/confirmation_modal";
import { use_i18n } from "@/lib/i18n/context";

interface CalendarLockedStateProps {
  className?: string;
  compact?: boolean;
}

export function CalendarLockedState({
  className,
  compact = false,
}: CalendarLockedStateProps) {
  const { t } = use_i18n();
  const { restorable, account_id } = use_restorable_calendar_keys(true);
  const { ready: keys_ready } = use_account_keys_state();
  const unreadable_calendar_count = use_unreadable_calendar_count();
  const { is_retrying, retry } = use_retry_calendar_decrypts();
  const { is_removing, remove } = use_remove_unreadable_calendars();
  const [is_recover_open, set_is_recover_open] = useState(false);
  const [is_remove_open, set_is_remove_open] = useState(false);
  const { dismiss } = use_unreadable_notice_dismissal();
  const is_busy = is_retrying || is_removing;
  const can_remove = keys_ready && unreadable_calendar_count > 0;
  const without_recovery_key = can_remove
    ? "calendar.locked_state_body"
    : "calendar.locked_state_retry_body";
  const body_key = restorable
    ? "calendar.locked_state_recoverable_body"
    : without_recovery_key;

  return (
    <>
      <CalendarEmptyState
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            {restorable && (
              <Button
                data-testid="calendar-locked-recover"
                disabled={is_busy}
                size="sm"
                variant="depth"
                onClick={() => set_is_recover_open(true)}
              >
                {t("calendar.unreadable_recover_action")}
              </Button>
            )}
            <Button
              className="gap-2"
              data-testid="calendar-locked-retry"
              disabled={is_busy}
              size="sm"
              variant={restorable ? "outline" : "depth"}
              onClick={() => void retry()}
            >
              {is_retrying && <ButtonSpinner />}
              {t("calendar.decrypt_failed_retry")}
            </Button>
            {can_remove && (
              <Button
                data-testid="calendar-locked-remove"
                disabled={is_busy}
                size="sm"
                variant="outline"
                onClick={() => set_is_remove_open(true)}
              >
                {t("calendar.unreadable_remove_action")}
              </Button>
            )}
          </div>
        }
        body={t(body_key)}
        className={className}
        close_label={t("common.dismiss")}
        compact={compact}
        data-testid="calendar-locked-state"
        on_close={dismiss}
        illustration={<NoCalendarsIllustration />}
        title={t("calendar.locked_state_title")}
      />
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
        message={t(
          restorable
            ? "calendar.unreadable_remove_recoverable_message"
            : "calendar.unreadable_remove_message",
          { count: unreadable_calendar_count },
        )}
        on_cancel={() => set_is_remove_open(false)}
        on_confirm={() => {
          set_is_remove_open(false);
          void remove({ include_recoverable: restorable });
        }}
        title={t("calendar.unreadable_remove_title", {
          count: unreadable_calendar_count,
        })}
        variant="danger"
      />
    </>
  );
}
