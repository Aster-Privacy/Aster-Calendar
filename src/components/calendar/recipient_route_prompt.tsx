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
import { useEffect, useRef, useState } from "react";

import { ConfirmModal } from "@/components/ui/confirm_modal";
import { use_i18n } from "@/lib/i18n/context";
import { set_recipient_route_prompt_handler } from "@/services/recipient_route_consent";

export function RecipientRoutePrompt(): React.ReactElement {
  const { t } = use_i18n();
  const [recipients, set_recipients] = useState<string[] | null>(null);
  const pending_resolve = useRef<((allow: boolean) => void) | null>(null);

  useEffect(() => {
    set_recipient_route_prompt_handler((held) => {
      pending_resolve.current?.(false);

      return new Promise<boolean>((resolve) => {
        pending_resolve.current = resolve;
        set_recipients(held);
      });
    });

    return () => {
      set_recipient_route_prompt_handler(null);
      pending_resolve.current?.(false);
      pending_resolve.current = null;
    };
  }, []);

  const settle = (allow: boolean) => {
    const resolve = pending_resolve.current;

    pending_resolve.current = null;
    set_recipients(null);
    resolve?.(allow);
  };

  return (
    <ConfirmModal
      hide_dont_ask
      confirm_text={t("common.key_trust_missing_confirm")}
      confirm_variant="destructive"
      description={t("common.key_trust_external_message", {
        recipients: (recipients ?? []).join(", "),
      })}
      dont_ask={false}
      on_cancel={() => settle(false)}
      on_confirm={() => settle(true)}
      on_dont_ask_change={() => {}}
      show={recipients !== null}
      title={t("common.key_trust_external_title")}
    />
  );
}
