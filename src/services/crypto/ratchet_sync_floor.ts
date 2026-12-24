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
  get_last_vault_owner_id,
  get_vault_from_memory,
  get_vault_owner_id,
} from "./memory_key_store";
import { raise_sync_counter, read_sync_counter } from "./ratchet_sync_counter";
import { RATCHET_SYNC_FLOOR_PREFIX } from "./storage_key_names";

import { ignore_error } from "@/lib/ignore_error";

const VAULT_FLUSH_DELAY_MS = 2000;
const pending_by_owner = new Map<string, Map<string, number>>();
let flush_timer: ReturnType<typeof setTimeout> | null = null;

function active_vault_owner(): string | null {
  try {
    return get_vault_owner_id();
  } catch {
    return null;
  }
}

function floor_owner(): string {
  try {
    return get_vault_owner_id() ?? get_last_vault_owner_id() ?? "";
  } catch {
    return "";
  }
}

function hold_floor(
  owner: string,
  conversation_id: string,
  sync_version: number,
): void {
  const held = pending_by_owner.get(owner) ?? new Map<string, number>();

  held.set(
    conversation_id,
    Math.max(held.get(conversation_id) ?? 0, sync_version),
  );
  pending_by_owner.set(owner, held);
}

function schedule_flush(): void {
  if (flush_timer) return;

  flush_timer = setTimeout(() => {
    void flush_vault_sync_floors();
  }, VAULT_FLUSH_DELAY_MS);
}

export function read_vault_sync_floor(conversation_id: string): number {
  const value = get_vault_from_memory()?.ratchet_sync_floors?.[conversation_id];

  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value
    : 0;
}

export async function flush_vault_sync_floors(): Promise<void> {
  flush_timer = null;

  const vault = get_vault_from_memory();

  const owner = floor_owner();
  const pending = pending_by_owner.get(owner);

  if (!vault || !pending) return;

  const floors = { ...(vault.ratchet_sync_floors ?? {}) };
  let changed = false;

  for (const [conversation_id, value] of pending) {
    if (value > (floors[conversation_id] ?? 0)) {
      floors[conversation_id] = value;
      changed = true;
    }
  }

  pending_by_owner.delete(owner);

  if (!changed) return;

  const hold_again = () => {
    for (const [conversation_id, value] of pending) {
      hold_floor(owner, conversation_id, value);
    }
  };

  try {
    const { write_vault_merged } = await import("./vault_cas_write");

    if (floor_owner() !== owner) {
      hold_again();

      return;
    }

    await write_vault_merged({
      next: { ...vault, ratchet_sync_floors: floors },
      base: vault,
      user_id: owner || undefined,
    });

    if (floor_owner() !== owner) hold_again();
  } catch (caught) {
    ignore_error("services/crypto/ratchet_sync_floor:vault", caught);
  }
}

function queue_vault_floor(
  conversation_id: string,
  sync_version: number,
  owner: string,
): void {
  if (!Number.isSafeInteger(sync_version) || sync_version <= 0) return;
  if (
    owner === floor_owner() &&
    sync_version <= read_vault_sync_floor(conversation_id)
  ) {
    return;
  }

  hold_floor(owner, conversation_id, sync_version);
  schedule_flush();
}

export async function read_sync_floor(
  conversation_id: string,
): Promise<number> {
  const held = pending_by_owner.get(floor_owner());

  if (held) schedule_flush();

  return Math.max(
    await read_sync_counter(RATCHET_SYNC_FLOOR_PREFIX, conversation_id),
    read_vault_sync_floor(conversation_id),
    held?.get(conversation_id) ?? 0,
  );
}

export async function raise_sync_floor(
  conversation_id: string,
  sync_version: number,
  origin?: { user_id: string },
): Promise<void> {
  const active_owner = active_vault_owner();
  const owner_known = active_owner !== null || !get_vault_from_memory();

  queue_vault_floor(
    conversation_id,
    sync_version,
    origin && owner_known ? origin.user_id : floor_owner(),
  );

  if (origin && active_owner !== null && active_owner !== origin.user_id) {
    return;
  }

  await raise_sync_counter(
    RATCHET_SYNC_FLOOR_PREFIX,
    conversation_id,
    sync_version,
  );
}
