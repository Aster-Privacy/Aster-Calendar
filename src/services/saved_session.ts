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
import { derive_conversation_id } from "./crypto/ratchet_conversation";
import { has_ratchet_state } from "./crypto/ratchet_state_store";
import { resolve_ratchet_sender } from "./send_queue_body_encryption";

export async function has_session(
  address: string,
  sender_email: string,
): Promise<boolean> {
  return has_ratchet_state(
    await derive_conversation_id(
      await resolve_ratchet_sender(sender_email),
      address.trim().toLowerCase(),
    ),
  );
}
