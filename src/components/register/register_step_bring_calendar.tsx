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
import type { UseRegistrationReturn } from "@/components/register/hooks/use_registration";

import {
  DocumentArrowUpIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import { useRef, useState } from "react";

import {
  OnboardingNote,
  OptionList,
  SkipLink,
  StepShell,
} from "@/components/register/register_shared";
import { set_pending_onboarding_import } from "@/lib/calendar_onboarding_import";

interface RegisterStepBringCalendarProps {
  reg: UseRegistrationReturn;
}

const ICS_ACCEPT = ".ics,.ical,text/calendar";

export const RegisterStepBringCalendar = ({
  reg,
}: RegisterStepBringCalendarProps) => {
  const [is_busy, set_is_busy] = useState(false);
  const input_ref = useRef<HTMLInputElement>(null);

  const finish = async (files: File[]) => {
    if (is_busy) return;
    set_is_busy(true);
    try {
      if (files.length > 0) set_pending_onboarding_import(files);
      await reg.finalize_registration("/");
    } catch {
      set_is_busy(false);
    }
  };

  const handle_files = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    event.target.value = "";
    if (files.length === 0) return;
    void finish(files);
  };

  return (
    <StepShell
      step_key="bring_calendar"
      subtitle={reg.t("auth.bring_calendar_desc")}
      title={reg.t("auth.bring_calendar_title")}
    >
      <input
        ref={input_ref}
        multiple
        accept={ICS_ACCEPT}
        className="hidden"
        type="file"
        onChange={handle_files}
      />
      <OptionList
        items={[
          {
            id: "import_ics",
            label: reg.t("auth.bring_calendar_import_label"),
            description: reg.t("auth.bring_calendar_import_hint"),
            icon: <DocumentArrowUpIcon />,
            disabled: is_busy,
            on_press: () => input_ref.current?.click(),
          },
        ]}
      />

      <OnboardingNote className="mt-3" icon={<LockClosedIcon />}>
        {reg.t("auth.bring_calendar_privacy_note")}
      </OnboardingNote>

      <SkipLink
        disabled={is_busy}
        label={reg.t("auth.bring_calendar_start_empty")}
        on_click={() => void finish([])}
      />
    </StepShell>
  );
};
