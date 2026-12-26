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
import type { InviteSendResult, UnsentGuest } from "./invite_mail";
import type { CalendarAttendee } from "@/types/calendar";

import { is_contact_key_reason } from "@/services/contact_key_reason";

export interface InvitePrompt {
  guests: CalendarAttendee[];
  unsent?: UnsentGuest[];
}

export function remaining_invite_prompt<T extends InvitePrompt>(
  prompt: T,
  result: InviteSendResult,
): T | null {
  const { blocked_by } = result;

  if (is_contact_key_reason(blocked_by)) {
    return {
      ...prompt,
      unsent: prompt.guests.map((guest) => ({
        guest,
        send_id:
          prompt.unsent?.find((entry) => entry.guest.email === guest.email)
            ?.send_id ?? crypto.randomUUID(),
        reason: blocked_by,
      })),
    };
  }

  if (blocked_by) return prompt;
  if (!result.unsent?.length) return null;

  return {
    ...prompt,
    guests: result.unsent.map((entry) => entry.guest),
    unsent: result.unsent,
  };
}
