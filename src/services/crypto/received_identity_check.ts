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
import { verify_address_entry } from "./address_identity_entry";
import { get_vault_from_memory } from "./memory_key_store";
import { lookup_identity_pin_record } from "./ratchet_identity_pin";
import { KeyPinUnavailableError } from "./ratchet_types";
import { read_identity_history } from "./sender_identity_authentication";
import { type PrekeyBundle } from "./x3dh";

export async function first_send_differs_from_received(
  peer: string,
  bundle: PrekeyBundle,
): Promise<boolean> {
  if ((await lookup_identity_pin_record(peer)) !== null) return false;

  const received = await read_identity_history(peer);

  if (received === null) throw new KeyPinUnavailableError(peer);
  if (received.length === 0 || received.includes(bundle.kem_identity_key)) {
    return false;
  }
  if (
    bundle.kem_identity_key === get_vault_from_memory()?.ratchet_identity_public
  ) {
    return false;
  }

  return !verify_address_entry(peer, bundle).endorsers.some((endorser) =>
    received.includes(endorser),
  );
}
