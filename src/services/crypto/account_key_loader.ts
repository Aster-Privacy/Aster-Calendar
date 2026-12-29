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
import type { EncryptedVault } from "./key_manager_core";
import type { AccountKeyTokenResponse } from "@/services/api/account_key";

import { get_current_account } from "../account_manager";

import { ACCOUNT_KEY_LENGTH } from "./account_data_key";
import {
  ACCOUNT_KEY_TOKEN_VERSION,
  compare_account_key_token_rank,
  open_account_key_token,
  open_account_key_token_detailed,
  seal_account_key_token,
  type AccountKeyTokenRank,
} from "./account_key_token";
import {
  get_account_key_generation,
  get_account_write_epoch,
  load_account_key_derived_keks_into_memory,
} from "./legacy_keks";
import { sync_recovery_escrow } from "./recovery_escrow";
import { zero_uint8_array } from "./secure_memory";

import { load_openpgp } from "@/services/crypto/openpgp_loader";
import {
  MAX_ACCOUNT_KEY_HISTORY,
  get_account_key_token,
  get_account_key_token_history,
  put_account_key_token_if_absent,
} from "@/services/api/account_key";

function same_bytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;

  let diff = 0;

  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];

  return diff === 0;
}

async function create_account_key_if_absent(
  identity_key: string,
  passphrase: string,
  generation: number,
): Promise<AccountKeyTokenResponse | null> {
  try {
    const history = await get_account_key_token_history();

    if (history.length > 0) return null;
  } catch {
    return null;
  }

  const openpgp = await load_openpgp();
  const account_key = crypto.getRandomValues(
    new Uint8Array(ACCOUNT_KEY_LENGTH),
  );
  let reopened: Uint8Array | null = null;

  try {
    const token = await seal_account_key_token(
      account_key,
      identity_key,
      passphrase,
    );

    reopened = await open_account_key_token(token, [identity_key], passphrase);
    if (!reopened || !same_bytes(reopened, account_key)) return null;

    const private_key = await openpgp.readPrivateKey({
      armoredKey: identity_key,
    });
    const key_fingerprint = private_key.getFingerprint().toLowerCase();

    if (generation !== get_account_key_generation()) return null;

    return await put_account_key_token_if_absent(token, key_fingerprint);
  } catch {
    return null;
  } finally {
    zero_uint8_array(account_key);
    if (reopened) zero_uint8_array(reopened);
  }
}

function schedule_certification_repair(token: string, generation: number) {
  if (generation !== get_account_key_generation()) return;

  void import("@/services/pgp_uid_service")
    .then(({ repair_identity_certification_dates }) =>
      repair_identity_certification_dates(token),
    )
    .catch(() => undefined);
}

const TOKEN_FLOOR_KEY_PREFIX = "astermail_account_key_floor:";

type TokenFloor = AccountKeyTokenRank | null | "unavailable";

function read_token_floor(user_id: string | null): TokenFloor {
  if (!user_id) return "unavailable";

  try {
    const raw = localStorage.getItem(TOKEN_FLOOR_KEY_PREFIX + user_id);

    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object") return "unavailable";

    const { version, serial } = parsed as Partial<AccountKeyTokenRank>;

    if (version === 1 && serial === 0) return { version, serial };
    if (
      version !== ACCOUNT_KEY_TOKEN_VERSION ||
      typeof serial !== "number" ||
      !Number.isSafeInteger(serial) ||
      serial < 1
    ) {
      return "unavailable";
    }

    return { version, serial };
  } catch {
    return "unavailable";
  }
}

function higher_rank(
  a: AccountKeyTokenRank | null,
  b: AccountKeyTokenRank | null,
): AccountKeyTokenRank | null {
  if (!a) return b;
  if (!b) return a;

  return compare_account_key_token_rank(a, b) >= 0 ? a : b;
}

function advance_token_floor(
  user_id: string | null,
  observed: TokenFloor,
  rank: AccountKeyTokenRank | null,
): TokenFloor {
  if (!user_id || observed === "unavailable") return "unavailable";
  const stored = read_token_floor(user_id);

  if (stored === "unavailable") return stored;
  const next = higher_rank(stored, higher_rank(observed, rank));

  if (!next || next === stored) return next;

  try {
    localStorage.setItem(
      TOKEN_FLOOR_KEY_PREFIX + user_id,
      JSON.stringify(next),
    );

    return next;
  } catch {
    return "unavailable";
  }
}

async function load_token(
  token: string,
  own_keys: string[],
  passphrase: string,
  generation: number,
  write_epoch: number | null = null,
  floor: AccountKeyTokenRank | null = null,
): Promise<AccountKeyTokenRank | null> {
  const opened = await open_account_key_token_detailed(
    token,
    own_keys,
    passphrase,
  );

  if (!opened) return null;

  const { account_key } = opened;

  if (opened.needs_recertified_key) {
    schedule_certification_repair(token, generation);
  }

  const meets_floor =
    !floor || compare_account_key_token_rank(opened.rank, floor) >= 0;

  try {
    const loaded = await load_account_key_derived_keks_into_memory(
      account_key,
      generation,
      meets_floor ? write_epoch : null,
    );

    return loaded ? opened.rank : null;
  } finally {
    zero_uint8_array(account_key);
  }
}

async function sync_escrow(
  vault: EncryptedVault,
  passphrase: string,
  token: AccountKeyTokenResponse,
  own_keys: string[],
): Promise<void> {
  const user_id = (await get_current_account())?.user?.id;

  if (!user_id) return;

  try {
    await sync_recovery_escrow(user_id, vault, passphrase, token, own_keys);
  } catch {
    return;
  }
}

export async function load_account_keys_for_session(
  vault: EncryptedVault,
  passphrase: string,
  owner_id?: string | null,
): Promise<number> {
  const generation = get_account_key_generation();
  const write_epoch = get_account_write_epoch();
  const own_keys = [vault.identity_key, ...(vault.previous_keys ?? [])];
  let current = await get_account_key_token();

  if (generation !== get_account_key_generation()) return 0;

  const user_id = owner_id ?? (await get_current_account())?.user?.id ?? null;
  const floor = read_token_floor(user_id);

  if (generation !== get_account_key_generation()) return 0;

  if (!current) {
    if (!vault.identity_key || floor) return 0;

    current = await create_account_key_if_absent(
      vault.identity_key,
      passphrase,
      generation,
    );

    if (!current || generation !== get_account_key_generation()) return 0;
  }

  const current_rank = await load_token(
    current.token,
    own_keys,
    passphrase,
    generation,
  );
  let loaded = current_rank ? 1 : 0;

  if (generation !== get_account_key_generation()) return loaded;

  let observed = advance_token_floor(user_id, floor, current_rank);
  const history = await get_account_key_token_history();

  for (const entry of history.slice(0, MAX_ACCOUNT_KEY_HISTORY)) {
    if (generation !== get_account_key_generation()) return loaded;

    const rank = await load_token(
      entry.token,
      own_keys,
      passphrase,
      generation,
    );

    if (!rank) continue;
    loaded += 1;
    observed = advance_token_floor(user_id, observed, rank);
  }

  if (generation !== get_account_key_generation()) return loaded;

  const next_floor = advance_token_floor(user_id, observed, null);

  if (next_floor === "unavailable" || !current_rank) return loaded;
  if (
    next_floor &&
    compare_account_key_token_rank(current_rank, next_floor) < 0
  ) {
    return loaded;
  }

  await load_token(
    current.token,
    own_keys,
    passphrase,
    generation,
    write_epoch,
    next_floor,
  );

  void sync_escrow(vault, passphrase, current, own_keys);

  return loaded;
}
