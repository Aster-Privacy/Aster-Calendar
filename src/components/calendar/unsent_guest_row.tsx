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
import type { UnsentGuest } from "@/services/calendar/invite_mail";

import { useState } from "react";
import { Button } from "@aster/ui";

import { review_contact_key_with_notice } from "@/components/calendar/contact_key_review";
import { use_i18n } from "@/lib/i18n/context";
import { is_contact_key_reason } from "@/services/contact_key_reason";

interface UnsentGuestRowProps {
  entry: UnsentGuest;
  is_busy: boolean;
  on_review_change: (is_reviewing: boolean) => void;
}

export function UnsentGuestRow({
  entry,
  is_busy,
  on_review_change,
}: UnsentGuestRowProps) {
  const { t } = use_i18n();
  const [trusted_entry, set_trusted_entry] = useState<UnsentGuest | null>(null);
  const { guest } = entry;
  const reason = trusted_entry === entry ? undefined : entry.reason;

  const handle_review = async () => {
    on_review_change(true);

    try {
      const review = await review_contact_key_with_notice(guest.email, t);

      if (review === "trusted") set_trusted_entry(entry);
    } finally {
      window.setTimeout(() => on_review_change(false));
    }
  };

  return (
    <li className="text-sm leading-5">
      <span className="block break-all text-txt-primary">{guest.email}</span>
      {reason && <span className="block text-txt-muted">{t(reason)}</span>}
      {is_contact_key_reason(reason) && (
        <Button
          className="mt-1"
          disabled={is_busy}
          size="sm"
          type="button"
          variant="outline"
          onClick={() => {
            void handle_review();
          }}
        >
          {t(
            reason === "errors.recipient_key_unconfirmed"
              ? "common.key_trust_unconfirmed_confirm"
              : "common.key_trust_change_confirm",
          )}
        </Button>
      )}
    </li>
  );
}
