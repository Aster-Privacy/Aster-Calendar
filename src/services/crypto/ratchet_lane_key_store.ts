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
import { on_vault_cleared } from "./memory_key_store";
import {
  open_lane_key_private,
  parse_lane_key_record,
  type LaneKeySecret,
} from "./ratchet_lane_key";

import { api_client } from "@/services/api/client";

const OWN_LANE_KEY_API = "/crypto/v1/ratchet/lane-key/own";
const OWN_REFRESH_MS = 60 * 1000;

interface OwnLaneKeyRow {
  record: string;
  sealed_private: string;
}

const own_secrets = new Map<string, LaneKeySecret>();
const own_rows = new Map<
  string,
  { rows: OwnLaneKeyRow[]; fetched_at: number }
>();
let vault_listener_armed = false;

function wipe_lane_key_cache(): void {
  for (const secret of own_secrets.values()) {
    secret.ec_private.fill(0);
    secret.pq_secret.fill(0);
  }
  own_secrets.clear();
  own_rows.clear();
}

function arm_vault_listener(): void {
  if (vault_listener_armed) return;
  on_vault_cleared(wipe_lane_key_cache);
  vault_listener_armed = true;
}

async function load_own_rows(
  identity_public: string,
  force: boolean,
): Promise<OwnLaneKeyRow[]> {
  const cached = own_rows.get(identity_public);

  if (cached && (!force || Date.now() - cached.fetched_at < OWN_REFRESH_MS)) {
    return cached.rows;
  }

  const response = await api_client.get<{ keys: OwnLaneKeyRow[] }>(
    `${OWN_LANE_KEY_API}?identity=${encodeURIComponent(identity_public)}`,
  );

  if (response.error || !Array.isArray(response.data?.keys)) {
    throw new Error("lane keys unavailable");
  }

  own_rows.set(identity_public, {
    rows: response.data.keys,
    fetched_at: Date.now(),
  });

  return response.data.keys;
}

function find_row(
  rows: OwnLaneKeyRow[],
  identity_public: string,
  lane_key_id: number,
): OwnLaneKeyRow | undefined {
  return rows.find((row) => {
    const key = parse_lane_key_record(row.record)?.key;

    return (
      key?.lane_key_id === lane_key_id &&
      key.identity_public === identity_public
    );
  });
}

export async function own_lane_key_secret(
  identity_jwk: string,
  identity_public: string,
  lane_key_id: number,
): Promise<LaneKeySecret | null> {
  const cache_key = `${identity_public}:${lane_key_id}`;
  const cached = own_secrets.get(cache_key);

  if (cached) return cached;

  try {
    arm_vault_listener();

    const row =
      find_row(
        await load_own_rows(identity_public, false),
        identity_public,
        lane_key_id,
      ) ??
      find_row(
        await load_own_rows(identity_public, true),
        identity_public,
        lane_key_id,
      );

    if (!row) return null;

    const secret = await open_lane_key_private(
      identity_jwk,
      row.record,
      row.sealed_private,
    );

    if (secret) own_secrets.set(cache_key, secret);

    return secret;
  } catch {
    return null;
  }
}
