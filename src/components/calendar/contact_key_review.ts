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
import type { Translate } from "@/services/calendar/invite_mail";

import { show_toast } from "@/components/toast/simple_toast";
import {
  review_contact_key,
  type ContactKeyReview,
} from "@/services/contact_key_trust";

export async function review_contact_key_with_notice(
  email: string,
  t: Translate,
): Promise<ContactKeyReview> {
  const review = await review_contact_key(email);

  if (review === "failed") show_toast(t("mail.trust_new_key_failed"), "error");

  return review;
}
