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
import type {
  RsvpReplyOutcome,
  RsvpReplyRequest,
} from "@/services/calendar/rsvp_reply";

import { review_contact_key_with_notice } from "@/components/calendar/contact_key_review";
import { deliver_rsvp_reply } from "@/services/calendar/rsvp_reply";
import { is_contact_key_reason } from "@/services/contact_key_reason";

export async function settle_rsvp_outcome(
  outcome: RsvpReplyOutcome,
  request: RsvpReplyRequest,
): Promise<RsvpReplyOutcome> {
  if (!is_contact_key_reason(outcome)) return outcome;

  try {
    const review = await review_contact_key_with_notice(
      request.organizer_email,
      request.t,
    );

    return review === "trusted" ? await deliver_rsvp_reply(request) : outcome;
  } catch {
    return "failed";
  }
}
