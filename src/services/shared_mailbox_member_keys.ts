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
import type { SharedMailboxInfo } from "./api/shared_mailboxes";

import { get_current_account_id } from "./account_manager";
import { fetch_member_public_key } from "./crypto/shared_mailbox";
import {
  is_owner_key_held,
  lookup_owner_key_pin,
  owner_key_fingerprint,
} from "./crypto/ratchet_identity_pin";
import { review_shared_member } from "./shared_grant_confirmation";

import { get_active_translations } from "@/lib/i18n/translations";

export async function fetch_confirmed_member_key(
  viewer_id: string,
  mailbox: SharedMailboxInfo,
  username: string,
  email: string,
): Promise<string> {
  const unconfirmed = () =>
    new Error(get_active_translations().shared_mailboxes.member_key_unconfirmed);

  if (!viewer_id || (await get_current_account_id()) !== viewer_id) {
    throw unconfirmed();
  }

  const public_key = await fetch_member_public_key(username, email);
  const fingerprint = await owner_key_fingerprint(public_key);
  const previous = await lookup_owner_key_pin(email.toLowerCase(), true);

  if (!fingerprint || previous === "unreadable") throw unconfirmed();

  if (
    previous !== fingerprint ||
    (await is_owner_key_held(email.toLowerCase()))
  ) {
    const accepted = await review_shared_member({
      viewer_id,
      mailbox_user_id: mailbox.mailbox_user_id,
      mailbox_email: `${mailbox.username}@${mailbox.email_domain}`,
      granter_email: email,
      fingerprint,
      previous_fingerprint: previous,
    });

    if (!accepted) throw unconfirmed();
  }

  if ((await get_current_account_id()) !== viewer_id) throw unconfirmed();

  return public_key;
}
