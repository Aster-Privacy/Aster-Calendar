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
import { lookup_identity_pin_record } from "./ratchet_identity_pin";
import { read_identity_history } from "./sender_identity_authentication";

export type ExternalRouteStatus = "open" | "blocked" | "unreadable";

export async function external_route_status(
  address: string,
): Promise<ExternalRouteStatus> {
  const pin_id = address.trim().toLowerCase();
  const pinned = await lookup_identity_pin_record(pin_id);

  if (pinned === "unreadable") return "unreadable";
  if (pinned) return "blocked";

  const history = await read_identity_history(pin_id);

  if (history === null) return "unreadable";

  return history.length > 0 ? "blocked" : "open";
}
