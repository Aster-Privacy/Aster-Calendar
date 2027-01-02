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
import { use_escape_layer } from "@/lib/overlay_layer_stack";
import { format_fingerprint } from "@/services/api/keys";
import {
  set_contact_key_prompt_handler,
  type ContactKeyChange,
} from "@/services/contact_key_trust";

export function ContactKeyPrompt(): React.ReactElement {
  const { t } = use_i18n();
  const [change, set_change] = useState<ContactKeyChange | null>(null);
  const pending_resolve = useRef<((trust: boolean) => void) | null>(null);

  useEffect(() => {
    set_contact_key_prompt_handler((next_change) => {
      pending_resolve.current?.(false);

      return new Promise<boolean>((resolve) => {
        pending_resolve.current = resolve;
        set_change(next_change);
      });
    });

    return () => {
      set_contact_key_prompt_handler(null);
      pending_resolve.current?.(false);
      pending_resolve.current = null;
    };
  }, []);

  const settle = (trust: boolean) => {
    const resolve = pending_resolve.current;

    pending_resolve.current = null;
    set_change(null);
    resolve?.(trust);
  };

  use_escape_layer(change !== null, () => settle(false), "contact_key_prompt");

  const email = change?.email ?? "";
  const no_key_found = change?.fingerprints.length === 0;
  const summary = no_key_found
    ? t("common.key_trust_absent_message", { recipients: email })
    : change?.first_files
      ? t("common.key_trust_first_files_message", { recipients: email })
      : change?.unconfirmed
        ? t("common.key_trust_unconfirmed_message", { recipients: email })
        : change?.saved_key_unreadable
          ? t("common.key_trust_unreadable_message", { recipients: email })
          : t("common.key_trust_change_message", { recipients: email });
  const details = (change?.fingerprints ?? []).map(({ prior, current }) =>
    prior
      ? t("common.key_trust_change_detail", {
          email,
          prior: format_fingerprint(prior),
          current: format_fingerprint(current),
        })
      : t("common.key_trust_unreadable_detail", {
          email,
          current: format_fingerprint(current),
        }),
  );

  if (change?.removes_saved_key && !no_key_found) {
    details.push(t("common.key_trust_partial_detail", { email }));
  }

  if (change?.account_only) {
    details.unshift(t("common.key_trust_account_only_detail", { email }));
  }

  if (change?.unsigned) {
    details.unshift(t("common.key_trust_unsigned_detail", { email }));
  }

  const title = no_key_found
    ? "common.key_trust_absent_title"
    : change?.first_files
      ? "common.key_trust_first_files_title"
      : change?.unconfirmed
        ? "common.key_trust_unconfirmed_title"
        : "common.key_trust_change_title";

  return (
    <ConfirmModal
      hide_dont_ask
      confirm_text={t(
        no_key_found
          ? "common.remove"
          : change?.unconfirmed
            ? "common.key_trust_unconfirmed_confirm"
            : "common.key_trust_change_confirm",
      )}
      confirm_variant={change?.first_files ? "default" : "destructive"}
      description={[summary, ...details].join(" ")}
      dont_ask={false}
      on_cancel={() => settle(false)}
      on_confirm={() => settle(true)}
      on_dont_ask_change={() => {}}
      show={change !== null}
      title={t(title)}
    />
  );
}
