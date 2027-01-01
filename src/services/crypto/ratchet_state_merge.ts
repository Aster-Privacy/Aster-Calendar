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
  RatchetState,
  SerializedState,
  SkippedMessageKey,
} from "./double_ratchet";

import { canonical_base64_to_array } from "./base64";

import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

const MAX_MERGED_SKIPPED_KEYS = 2000;
const MAX_CREATED_AT_LEAD_MS = 24 * 60 * 60 * 1000;
const MAX_RETIRED_SEND_CATCH_UP = 1000;
const SESSION_BINDING_LEN = 32;

function skipped_key_id(key: SkippedMessageKey): string {
  return `${key.dh_public}:${key.message_number}`;
}

export function merge_skipped_message_keys(
  a: SkippedMessageKey[],
  b: SkippedMessageKey[],
): SkippedMessageKey[] {
  return merge_skipped_keys(a, b);
}

function merge_skipped_keys(
  a: SkippedMessageKey[],
  b: SkippedMessageKey[],
): SkippedMessageKey[] {
  const by_id = new Map<string, SkippedMessageKey>();

  for (const key of [...a, ...b]) {
    const id = skipped_key_id(key);
    const existing = by_id.get(id);

    if (!existing || key.timestamp > existing.timestamp) {
      by_id.set(id, { ...key });
    }
  }

  const merged = [...by_id.values()].sort((x, y) => x.timestamp - y.timestamp);

  return merged.slice(Math.max(0, merged.length - MAX_MERGED_SKIPPED_KEYS));
}

function same_epoch(a: RatchetState, b: RatchetState): boolean {
  return (
    a.dh_keypair.public_key === b.dh_keypair.public_key &&
    a.dh_remote_public === b.dh_remote_public &&
    a.root_key === b.root_key
  );
}

export function shares_ratchet_epoch(
  a: RatchetState,
  b: RatchetState,
): boolean {
  return same_epoch(a, b);
}

function pick_newer_epoch(
  local: RatchetState,
  remote: RatchetState,
): RatchetState {
  const local_epoch = local.epoch ?? 0;
  const remote_epoch = remote.epoch ?? 0;

  if (local_epoch !== remote_epoch) {
    return local_epoch > remote_epoch ? local : remote;
  }

  if (local.updated_at !== remote.updated_at) {
    return local.updated_at > remote.updated_at ? local : remote;
  }

  return root_key_digest(local) > root_key_digest(remote) ? local : remote;
}

function root_key_digest(state: RatchetState): string {
  return bytesToHex(sha256(new TextEncoder().encode(state.root_key ?? "")));
}

function created_at_or_zero(state: RatchetState): number {
  const value = state.created_at;

  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : 0;
}

function newer_session(a: RatchetState, b: RatchetState): RatchetState | null {
  const first = created_at_or_zero(a);
  const second = created_at_or_zero(b);

  if (first === 0 || second === 0 || first === second) return null;
  if (a.session_binding && a.session_binding === b.session_binding) return null;
  if (Math.max(first, second) > Date.now() + MAX_CREATED_AT_LEAD_MS) return null;

  const newer = first > second ? a : b;
  const older = newer === a ? b : a;

  return older.updated_at < newer.created_at ? newer : null;
}

function is_session_binding(value: unknown): value is string {
  return (
    typeof value === "string" &&
    canonical_base64_to_array(value)?.length === SESSION_BINDING_LEN
  );
}

function carried_session_binding(
  winner: RatchetState,
  local: RatchetState,
  remote: RatchetState,
): string | undefined {
  if (winner.session_binding) return winner.session_binding;

  const created = created_at_or_zero(winner);

  if (created === 0) return undefined;

  return [local, remote].find(
    (other) =>
      other !== winner &&
      is_session_binding(other.session_binding) &&
      created_at_or_zero(other) === created,
  )?.session_binding;
}

function same_session_binding(
  local: RatchetState,
  remote: RatchetState,
): string | undefined {
  if (local.session_binding) return local.session_binding;

  return is_session_binding(remote.session_binding) &&
    created_at_or_zero(remote) === created_at_or_zero(local)
    ? remote.session_binding
    : undefined;
}

function pick_winner(
  local: RatchetState,
  remote: RatchetState,
  remote_versioned: boolean,
): RatchetState {
  const newer = newer_session(local, remote);

  if (newer) return newer;

  if (remote_versioned) return pick_newer_epoch(local, remote);

  if (created_at_or_zero(remote) < created_at_or_zero(local)) {
    return local;
  }

  const local_epoch = local.epoch ?? 0;
  const remote_epoch = remote.epoch ?? 0;

  if (remote_epoch !== local_epoch) {
    return remote_epoch > local_epoch ? remote : local;
  }

  return remote.updated_at > local.updated_at ? remote : local;
}

export function merge_discards_local_epoch(
  local: SerializedState,
  remote: SerializedState,
  remote_versioned = true,
): boolean {
  if (local.conversation_id !== remote.conversation_id) return false;

  if (same_epoch(local.state, remote.state)) return false;

  return (
    pick_winner(local.state, remote.state, remote_versioned) !== local.state
  );
}

export function session_dropped_by_merge(
  local: SerializedState,
  remote: SerializedState,
  remote_versioned = true,
): SerializedState | null {
  if (!remote_versioned) return null;
  if (local.conversation_id !== remote.conversation_id) return null;
  if (same_epoch(local.state, remote.state)) return null;

  return newer_session(local.state, remote.state) === local.state
    ? remote
    : null;
}

export function merge_ratchet_states(
  local: SerializedState,
  remote: SerializedState,
  remote_versioned = true,
): SerializedState {
  if (local.conversation_id !== remote.conversation_id) {
    throw new Error("Ratchet state conversation mismatch");
  }

  const local_skipped = local.state.skipped_message_keys ?? [];
  const merged_skipped = merge_skipped_keys(
    local_skipped,
    remote.state.skipped_message_keys ?? [],
  );

  if (!same_epoch(local.state, remote.state)) {
    const winner = pick_winner(local.state, remote.state, remote_versioned);
    const keep_local_skipped = !remote_versioned && winner === local.state;
    const header_bound =
      local.state.header_bound || remote.state.header_bound || undefined;

    return {
      conversation_id: local.conversation_id,
      state: {
        ...winner,
        remote_identity_key:
          winner.remote_identity_key ||
          local.state.remote_identity_key ||
          remote.state.remote_identity_key,
        header_bound,
        session_binding: carried_session_binding(
          winner,
          local.state,
          remote.state,
        ),
        skipped_message_keys: keep_local_skipped
          ? merge_skipped_keys(local_skipped, [])
          : merged_skipped,
        dirty_since_sync: true,
        updated_at: Math.max(local.state.updated_at, remote.state.updated_at),
      },
    };
  }

  const send_ahead =
    local.state.send_message_number >= remote.state.send_message_number
      ? local.state
      : remote.state;

  const recv_behind =
    local.state.chain_key_recv === null
      ? remote.state
      : remote.state.chain_key_recv === null || !remote_versioned
        ? local.state
        : local.state.recv_message_number <= remote.state.recv_message_number
          ? local.state
          : remote.state;
  const skipped_message_keys =
    remote_versioned || local.state.chain_key_recv === null
      ? merged_skipped
      : merge_skipped_keys(local_skipped, []);

  return {
    conversation_id: local.conversation_id,
    state: {
      ...local.state,
      chain_key_send: send_ahead.chain_key_send,
      send_message_number: send_ahead.send_message_number,
      chain_key_recv: recv_behind.chain_key_recv,
      recv_message_number: recv_behind.recv_message_number,
      previous_chain_length: Math.max(
        local.state.previous_chain_length,
        remote.state.previous_chain_length,
      ),
      epoch: Math.max(local.state.epoch ?? 0, remote.state.epoch ?? 0),
      bootstrap: local.state.bootstrap ?? remote.state.bootstrap,
      remote_identity_key:
        local.state.remote_identity_key || remote.state.remote_identity_key,
      header_bound:
        local.state.header_bound || remote.state.header_bound || undefined,
      session_binding: same_session_binding(local.state, remote.state),
      skipped_message_keys,
      dirty_since_sync: true,
      updated_at: Math.max(local.state.updated_at, remote.state.updated_at),
    },
  };
}

export function merge_retired_ratchet_state(
  local: SerializedState,
  remote: SerializedState,
): SerializedState {
  if (local.conversation_id !== remote.conversation_id) {
    throw new Error("Ratchet state conversation mismatch");
  }

  return {
    conversation_id: local.conversation_id,
    state: {
      ...local.state,
      skipped_message_keys: merge_skipped_keys(
        local.state.skipped_message_keys ?? [],
        [],
      ),
      dirty_since_sync: true,
    },
  };
}

export function retired_send_target(
  local: SerializedState,
  remote: SerializedState,
): number {
  const current = local.state.send_message_number;

  if (
    local.conversation_id !== remote.conversation_id ||
    local.state.chain_key_send === null ||
    !same_epoch(local.state, remote.state)
  ) {
    return current;
  }

  const target = remote.state.send_message_number;

  return Number.isSafeInteger(target) &&
    target > current &&
    target - current <= MAX_RETIRED_SEND_CATCH_UP
    ? target
    : current;
}
