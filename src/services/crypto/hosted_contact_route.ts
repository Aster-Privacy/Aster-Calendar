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
import {
  has_hosted_owner_key,
  lookup_identity_pin_record,
} from "./ratchet_identity_pin";
import { read_identity_history } from "./sender_identity_authentication";

export type ExternalRouteStatus = "open" | "blocked" | "unreadable";

interface RouteGrant {
  account_id: string | null;
}

const route_grants = new Map<string, Set<RouteGrant>>();

function normalize(address: string): string {
  return address.trim().toLowerCase();
}

async function has_current_grant(address: string): Promise<boolean> {
  if (!route_grants.has(address)) return false;

  const { get_current_account_id } = await import("@/services/account_manager");
  const account_id = await get_current_account_id();

  return [...(route_grants.get(address) ?? [])].some(
    (grant) => grant.account_id === account_id,
  );
}

export async function external_route_status(
  address: string,
): Promise<ExternalRouteStatus> {
  const pin_id = normalize(address);
  const pinned = await lookup_identity_pin_record(pin_id);

  if (pinned === "unreadable") return "unreadable";

  const history = await read_identity_history(pin_id);

  if (history === null) return "unreadable";

  if (
    !pinned &&
    history.length === 0 &&
    !(await has_hosted_owner_key(pin_id))
  ) {
    return "open";
  }

  try {
    return (await has_current_grant(pin_id)) ? "open" : "blocked";
  } catch {
    return "unreadable";
  }
}

export function has_open_route(address: string): boolean {
  return route_grants.has(normalize(address));
}

export function accept_external_route(
  address: string,
  account_id: string | null,
): () => void {
  const pin_id = normalize(address);
  const grant: RouteGrant = { account_id };
  const grants = route_grants.get(pin_id) ?? new Set<RouteGrant>();

  grants.add(grant);
  route_grants.set(pin_id, grants);

  return () => {
    grants.delete(grant);
    if (grants.size === 0 && route_grants.get(pin_id) === grants) {
      route_grants.delete(pin_id);
    }
  };
}

export async function forget_external_route(address: string): Promise<void> {
  route_grants.delete(normalize(address));
}
