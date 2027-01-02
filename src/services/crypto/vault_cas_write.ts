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
import type { EncryptedVault } from "./key_manager";

import type { ApiResponse } from "@/services/api/client/helpers";

import { decrypt_vault, encrypt_vault } from "./key_manager";
import {
  fits_ratchet_history,
  list_ratchet_key_sets,
  ratchet_history_bytes,
  ratchet_key_set_id,
  stored_ratchet_key_set,
  working_copies_first,
  type RatchetKeySet,
} from "./key_manager_core";
import {
  get_passphrase_bytes,
  get_passphrase_from_memory,
  get_vault_from_memory,
  MASTER_KEY_VAULT_FORMAT,
  store_vault_in_memory,
} from "./memory_key_store";
import {
  carry_displaced_ratchet_keys,
  current_ratchet_key_set,
  merge_ratchet_key_history,
  retain_overwritten_ratchet_keys,
  secrets_are_held,
} from "./ratchet_key_continuity";
import { private_key_ids } from "./private_key_copies";
import { is_retired_kek } from "./retired_identity_keks";
import {
  merge_retired_storage_kek_ids,
  strip_retired_storage_keks,
} from "./retired_storage_keks";
import { collect_vault_key_fingerprints } from "./vault_key_fingerprints";
import {
  apply_generation_markers,
  is_rolled_back_vault,
  note_recovery_report,
  next_vault_generation,
  VAULT_ROLLED_BACK,
} from "./vault_generation";
import {
  note_vault_written,
  vault_write_iterations,
  write_vault_at_level,
  type SealedVault,
  type VaultKdfIterations,
} from "./vault_level2";

import { get_current_account } from "@/services/account_manager";
import { api_client } from "@/services/api/client";
import { ignore_error } from "@/lib/ignore_error";

export const VAULT_PATH = "/crypto/v1/keys/vault";
export const MAX_VAULT_CONFLICT_RETRIES = 3;
export const KEY_HISTORY_FULL = "key_history_full";

export const STORAGE_KEY_FIELDS = [
  "data_kek",
  "data_kek_random",
  "storage_rekey",
  "mk_created_at",
] as const;

type VaultRecord = Record<string, unknown>;

interface ServerVaultView {
  encrypted_vault?: string;
  vault_nonce?: string;
  vault_sha256?: string;
  vault_recovered_write_count?: number;
}

export interface ServerVaultSnapshot {
  encrypted_vault: string;
  vault_nonce: string;
  vault_sha256: string;
}

export interface FetchedVault {
  encrypted_vault: string;
  vault_nonce: string;
  vault_sha256: string | null;
  vault_recovered_write_count?: number;
}

export type FetchResult =
  | { kind: "ok"; snapshot: FetchedVault }
  | { kind: "missing" }
  | { kind: "error" };

export interface VaultWriteRequest {
  next: EncryptedVault;
  base?: EncryptedVault | null;
  passphrase?: string;
  user_id?: string;
  vault_format?: number;
  preserve_pq_prekeys?: boolean;
  key_repair?: boolean;
  owns_storage_key?: boolean;
  snapshot?: ServerVaultSnapshot;
  max_conflict_retries?: number;
  still_current?: () => boolean;
}

export type VaultWriteResult =
  | {
      status: "written";
      vault: EncryptedVault;
      encrypted_vault: string;
      vault_nonce: string;
    }
  | { status: "conflict" }
  | { status: "superseded"; vault: EncryptedVault }
  | { status: "failed"; error?: string };

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

function is_storage_key_field(key: string): boolean {
  return (STORAGE_KEY_FIELDS as readonly string[]).includes(key);
}

function field(vault: EncryptedVault | null | undefined, key: string): unknown {
  return vault ? (vault as unknown as VaultRecord)[key] : undefined;
}

function has_random_storage_key(
  vault: EncryptedVault | null | undefined,
): boolean {
  return vault?.data_kek_random === true || !!vault?.storage_rekey;
}

function storage_key_fields_match(
  a: EncryptedVault | null | undefined,
  b: EncryptedVault | null | undefined,
): boolean {
  if (!has_random_storage_key(a) && !has_random_storage_key(b)) return true;

  return STORAGE_KEY_FIELDS.every((key) => same(field(a, key), field(b, key)));
}

function merge_legacy_keks(
  server: EncryptedVault["legacy_keks"],
  base: EncryptedVault["legacy_keks"] | null,
  next: EncryptedVault["legacy_keks"],
): EncryptedVault["legacy_keks"] {
  const merged = [...(server ?? [])];
  const seen = new Set(merged.map((entry) => entry.k));
  const carried = new Set((base ?? []).map((entry) => entry.k));
  let withheld = false;

  for (const entry of next ?? []) {
    if (seen.has(entry.k)) continue;
    if (carried.has(entry.k) && is_retired_kek(entry.k)) {
      withheld = true;
      continue;
    }
    seen.add(entry.k);
    merged.push(entry);
  }

  if (merged.length) return merged;

  return server ?? (withheld ? undefined : next);
}

function larger_generation(a: unknown, b: unknown): number | undefined {
  const values = [a, b].filter(
    (value): value is number =>
      typeof value === "number" && Number.isSafeInteger(value) && value > 0,
  );

  return values.length ? Math.max(...values) : undefined;
}

function merged_floors(
  a: unknown,
  b: unknown,
): Record<string, number> | undefined {
  const out: Record<string, number> = {};

  for (const source of [a, b]) {
    if (!source || typeof source !== "object") continue;
    for (const [key, value] of Object.entries(source)) {
      const best = larger_generation(out[key], value);

      if (best !== undefined) out[key] = best;
    }
  }

  return Object.keys(out).length ? out : undefined;
}

function keep_monotonic_fields(
  merged: VaultRecord,
  server: EncryptedVault,
  next: EncryptedVault,
): void {
  const generation = larger_generation(
    server.recovery_backup_generation,
    next.recovery_backup_generation,
  );

  if (generation !== undefined) merged.recovery_backup_generation = generation;

  if (server.ratchet_state_v2 === true || next.ratchet_state_v2 === true) {
    merged.ratchet_state_v2 = true;
  }

  if (server.recovery_backup_v2 === true || next.recovery_backup_v2 === true) {
    merged.recovery_backup_v2 = true;
  }

  const floors = merged_floors(
    server.ratchet_sync_floors,
    next.ratchet_sync_floors,
  );

  if (floors) merged.ratchet_sync_floors = floors;
}

function keep_added_history(
  merged: VaultRecord,
  server: EncryptedVault,
  base: EncryptedVault | null,
  next: EncryptedVault,
): void {
  const added = <T>(
    stored: T[] | undefined,
    ...known_lists: Array<T[] | undefined>
  ): T[] => {
    const known = new Set(
      known_lists
        .flatMap((list) => list ?? [])
        .map((entry) => JSON.stringify(entry)),
    );

    return (stored ?? []).filter((entry) => !known.has(JSON.stringify(entry)));
  };

  if (!same(next.previous_keys, base?.previous_keys)) {
    const keys = added(
      server.previous_keys,
      base?.previous_keys,
      next.previous_keys,
    );

    if (keys.length > 0) {
      merged.previous_keys = [...keys, ...(next.previous_keys ?? [])];
    }
  }

  if (!same(next.legacy_identity_keys, base?.legacy_identity_keys)) {
    const keys = added(
      server.legacy_identity_keys,
      base?.legacy_identity_keys,
      next.legacy_identity_keys,
    );

    if (keys.length > 0) {
      merged.legacy_identity_keys = [
        ...(next.legacy_identity_keys ?? []),
        ...keys,
      ];
    }
  }

  if (!same(next.ratchet_previous_keys, base?.ratchet_previous_keys)) {
    const sets = added(
      server.ratchet_previous_keys,
      base?.ratchet_previous_keys,
      next.ratchet_previous_keys,
    );

    if (sets.length > 0) {
      merged.ratchet_previous_keys = merge_ratchet_key_history(
        current_ratchet_key_set(merged as unknown as EncryptedVault),
        sets,
        next.ratchet_previous_keys,
      );
    }
  }
}

const FIELDS_WRITTEN_WITHOUT_BASE: ReadonlySet<string> = new Set<
  keyof EncryptedVault
>([
  "identity_key",
  "previous_keys",
  "legacy_identity_keys",
  "signed_prekey",
  "signed_prekey_private",
  "recovery_codes",
  "ratchet_identity_key",
  "ratchet_identity_public",
  "ratchet_signed_prekey",
  "ratchet_signed_prekey_public",
  "ratchet_pq_identity_key",
  "ratchet_pq_identity_public",
  "ratchet_pq_identity_seed",
  "ratchet_previous_keys",
  "ratchet_regen_v4_done",
  "data_kek",
  "data_kek_random",
  "storage_rekey",
  "mk_created_at",
  "kdf_version",
]);

const CURRENT_KEY_FIELDS: readonly (readonly (keyof EncryptedVault)[])[] = [
  ["identity_key", "signed_prekey", "signed_prekey_private"],
  [
    "ratchet_identity_key",
    "ratchet_identity_public",
    "ratchet_signed_prekey",
    "ratchet_signed_prekey_public",
    "ratchet_pq_identity_key",
    "ratchet_pq_identity_public",
    "ratchet_pq_identity_seed",
  ],
];

function held_current_fields(server: EncryptedVault): ReadonlySet<string> {
  return new Set(
    CURRENT_KEY_FIELDS.filter(([private_key]) => server[private_key]).flat(),
  );
}

function keep_unused_keys(merged: VaultRecord, next: EncryptedVault): void {
  const vault = merged as unknown as EncryptedVault;
  const previous = vault.previous_keys ?? [];

  if (
    next.identity_key &&
    next.identity_key !== vault.identity_key &&
    !previous.includes(next.identity_key)
  ) {
    merged.previous_keys = [next.identity_key, ...previous];
  }

  const unused = stored_ratchet_key_set(next);

  if (!unused) return;

  const history = merge_ratchet_key_history(
    current_ratchet_key_set(vault),
    vault.ratchet_previous_keys,
    [unused],
  );

  if (history.length > 0) merged.ratchet_previous_keys = history;
}

function keep_replaced_identity(
  merged: VaultRecord,
  server: EncryptedVault,
  base: EncryptedVault | null,
): void {
  const replaced = server.identity_key;
  const previous = (merged.previous_keys as string[] | undefined) ?? [];

  if (!replaced || replaced === merged.identity_key) return;
  if (base && base.identity_key === replaced) return;
  if (previous.includes(replaced)) return;

  merged.previous_keys = [replaced, ...previous];
}

export function merge_vault_for_write(
  server: EncryptedVault,
  base: EncryptedVault | null,
  next: EncryptedVault,
  owns_storage_key = false,
): EncryptedVault {
  const merged: VaultRecord = { ...(server as unknown as VaultRecord) };
  const next_record = next as unknown as VaultRecord;
  const base_record = base ? (base as unknown as VaultRecord) : null;
  const keys = new Set([
    ...Object.keys(next_record),
    ...Object.keys(base_record ?? {}),
  ]);
  const held_fields = base ? null : held_current_fields(server);

  for (const key of keys) {
    if (key === "legacy_keks" || key === "vault_format") continue;
    if (is_storage_key_field(key) && !owns_storage_key) continue;
    if (held_fields?.has(key)) continue;
    if (!base && key in merged && !FIELDS_WRITTEN_WITHOUT_BASE.has(key)) {
      continue;
    }

    const changed = base_record
      ? !same(next_record[key], base_record[key])
      : key in next_record;

    if (!changed) continue;

    if (next_record[key] === undefined) {
      delete merged[key];
    } else {
      merged[key] = next_record[key];
    }
  }

  keep_added_history(merged, server, base, next);
  keep_replaced_identity(merged, server, base);
  if (!base) keep_unused_keys(merged, next);

  const legacy_keks = merge_legacy_keks(
    server.legacy_keks,
    base?.legacy_keks ?? null,
    next.legacy_keks,
  );

  if (legacy_keks) merged.legacy_keks = legacy_keks;

  const retired_ids = merge_retired_storage_kek_ids(
    server.retired_storage_kek_ids,
    base?.retired_storage_kek_ids,
    next.retired_storage_kek_ids,
  );

  if (retired_ids.length > 0) merged.retired_storage_kek_ids = retired_ids;

  keep_monotonic_fields(merged, server, next);

  merged.vault_format = Math.max(
    server.vault_format ?? 1,
    next.vault_format ?? 1,
  );

  if (server.data_kek_random === true && merged.data_kek_random !== true) {
    for (const key of STORAGE_KEY_FIELDS) {
      merged[key] = field(server, key);
    }
  }

  if (server.prekey_seal_key) merged.prekey_seal_key = server.prekey_seal_key;
  if (server.prekey_seal_migrated === true) merged.prekey_seal_migrated = true;

  return strip_retired_storage_keks(
    retain_overwritten_ratchet_keys(
      server,
      merged as unknown as EncryptedVault,
    ),
  );
}

const DROPPED_KEY_CODE = "identity_continuity_required";

interface VaultWriteError {
  status?: number;
  code?: string;
  server_code?: string;
  error?: string;
}

function drops_published_key(response: VaultWriteError): boolean {
  return [response.server_code, response.code, response.error].some((text) =>
    text?.toLowerCase().includes(DROPPED_KEY_CODE),
  );
}

export function is_vault_conflict(response: VaultWriteError): boolean {
  return is_conflict(response);
}

function is_conflict(response: VaultWriteError): boolean {
  if (drops_published_key(response)) return false;

  return response.status === 409 || response.code === "CONFLICT";
}

export async function fetch_latest_vault(): Promise<FetchResult> {
  try {
    const response = await api_client.get<ServerVaultView>(VAULT_PATH, {
      skip_cache: true,
      skip_dedup: true,
    });

    if (response.code === "NOT_FOUND") return { kind: "missing" };

    const data = response.data;

    if (response.error || !data?.encrypted_vault || !data.vault_nonce) {
      return { kind: "error" };
    }

    return {
      kind: "ok",
      snapshot: {
        encrypted_vault: data.encrypted_vault,
        vault_nonce: data.vault_nonce,
        vault_sha256: data.vault_sha256 ?? null,
        vault_recovered_write_count: data.vault_recovered_write_count,
      },
    };
  } catch {
    return { kind: "error" };
  }
}

export async function fetch_server_vault_snapshot(): Promise<ServerVaultSnapshot | null> {
  const fetched = await fetch_latest_vault();

  if (fetched.kind !== "ok" || !fetched.snapshot.vault_sha256) return null;

  return {
    encrypted_vault: fetched.snapshot.encrypted_vault,
    vault_nonce: fetched.snapshot.vault_nonce,
    vault_sha256: fetched.snapshot.vault_sha256,
  };
}

async function open_snapshot(
  snapshot: { encrypted_vault: string; vault_nonce: string },
  passphrase: string,
): Promise<EncryptedVault | null> {
  try {
    return await decrypt_vault(
      snapshot.encrypted_vault,
      snapshot.vault_nonce,
      passphrase,
    );
  } catch {
    return null;
  }
}

export interface LatestVault {
  vault: EncryptedVault;
  vault_sha256: string | null;
  encrypted_vault: string;
  vault_nonce: string;
}

export async function read_latest_vault(
  passphrase: string,
): Promise<LatestVault | null> {
  const fetched = await fetch_latest_vault();

  if (fetched.kind !== "ok") return null;

  const vault = await open_snapshot(fetched.snapshot, passphrase);

  return vault
    ? {
        vault,
        vault_sha256: fetched.snapshot.vault_sha256,
        encrypted_vault: fetched.snapshot.encrypted_vault,
        vault_nonce: fetched.snapshot.vault_nonce,
      }
    : null;
}

export function persist_local_vault(
  user_id: string,
  encrypted_vault: string,
  vault_nonce: string,
): void {
  try {
    localStorage.setItem(
      `astermail_encrypted_vault_${user_id}`,
      encrypted_vault,
    );
    localStorage.setItem(`astermail_vault_nonce_${user_id}`, vault_nonce);
  } catch (caught) {
    ignore_error("services/crypto/vault_cas_write:persist", caught);
  }
}

async function sealed_matches(
  encrypted_vault: string,
  vault_nonce: string,
  passphrase: string,
  expected: EncryptedVault,
): Promise<boolean> {
  const roundtrip = await open_snapshot(
    { encrypted_vault, vault_nonce },
    passphrase,
  );

  return (
    !!roundtrip &&
    roundtrip.identity_key === expected.identity_key &&
    roundtrip.data_kek === expected.data_kek &&
    roundtrip.data_kek_random === expected.data_kek_random &&
    roundtrip.storage_rekey?.state === expected.storage_rekey?.state
  );
}

export const VAULT_MAX_BYTES = 720 * 1024;
export const VAULT_UPLOAD_MAX_BYTES =
  Math.floor(((1024 - 8) * 1024 * 3) / 4) - 32;

function private_key_texts(set: Partial<RatchetKeySet>): string[] {
  return [
    ...private_key_ids(set),
    set.ratchet_pq_identity_key,
    set.ratchet_pq_identity_seed,
  ].filter((text): text is string => !!text);
}

function adds_only_replaced_set(
  merged: EncryptedVault,
  server: EncryptedVault,
): boolean {
  const on_server = new Set(
    [server, ...(server.ratchet_previous_keys ?? [])].flatMap(
      private_key_texts,
    ),
  );

  return (merged.ratchet_previous_keys ?? [])
    .flatMap(private_key_texts)
    .every((text) => on_server.has(text));
}

function outgrows_history(
  merged: EncryptedVault,
  server: EncryptedVault,
  request: VaultWriteRequest,
): boolean {
  const sets = merged.ratchet_previous_keys ?? [];

  if (
    fits_ratchet_history(sets) ||
    ratchet_history_bytes(sets) <=
      ratchet_history_bytes(server.ratchet_previous_keys ?? [])
  ) {
    return false;
  }

  return (
    !adds_only_replaced_set(merged, server) ||
    new TextEncoder().encode(JSON.stringify(merged)).length >
      (request.key_repair ? VAULT_UPLOAD_MAX_BYTES : VAULT_MAX_BYTES)
  );
}

function without_device_copies(
  merged: EncryptedVault,
  server: EncryptedVault,
): EncryptedVault {
  const sets = merged.ratchet_previous_keys ?? [];
  const on_server = list_ratchet_key_sets(server);
  const copies_of = (set: RatchetKeySet) =>
    on_server.filter(
      (held) => ratchet_key_set_id(held) === ratchet_key_set_id(set),
    );
  const dropped = sets.filter((set) => {
    const copies = copies_of(set);

    return copies.length > 0 && !secrets_are_held(set, copies);
  });

  if (dropped.length === 0) return merged;

  const kept = sets.filter((set) => !dropped.includes(set));

  for (const held of dropped.flatMap(copies_of)) {
    const holders = list_ratchet_key_sets({
      ...merged,
      ratchet_previous_keys: kept,
    });

    if (!secrets_are_held(held, holders)) kept.push(held);
  }

  return { ...merged, ratchet_previous_keys: working_copies_first(kept) };
}

async function write_once(
  request: VaultWriteRequest,
  base: EncryptedVault | null,
  passphrase: string,
  user_id: string,
  fetched: FetchResult,
): Promise<VaultWriteResult> {
  if (fetched.kind === "error") {
    return { status: "failed", error: "vault_unavailable" };
  }

  let server: EncryptedVault | null = null;

  if (fetched.kind === "ok") {
    server = await open_snapshot(fetched.snapshot, passphrase);
    if (!server) return { status: "failed", error: "vault_unreadable" };
  }

  if (fetched.kind === "ok") {
    note_recovery_report(
      user_id,
      fetched.snapshot.vault_recovered_write_count,
    );
  }

  if (server && is_rolled_back_vault(user_id, server)) {
    return { status: "failed", error: VAULT_ROLLED_BACK };
  }

  if (
    server &&
    request.owns_storage_key &&
    base &&
    !storage_key_fields_match(server, base)
  ) {
    return { status: "superseded", vault: server };
  }

  const combined = server
    ? merge_vault_for_write(
        server,
        base,
        request.next,
        request.owns_storage_key === true,
      )
    : { ...request.next };

  const merged =
    server && outgrows_history(combined, server, request)
      ? without_device_copies(combined, server)
      : combined;

  if (server && outgrows_history(merged, server, request)) {
    return { status: "failed", error: KEY_HISTORY_FULL };
  }

  merged.vault_generation = next_vault_generation(
    user_id,
    ...(server ? [server] : []),
    request.next,
  );
  apply_generation_markers(
    user_id,
    merged,
    ...(server ? [server] : []),
    request.next,
  );
  const vault_key_fingerprints = await collect_vault_key_fingerprints(merged);
  const vault_format = Math.max(
    merged.vault_format ?? 1,
    request.vault_format ?? 1,
    merged.data_kek ? MASTER_KEY_VAULT_FORMAT : 1,
  );
  const expected_vault_sha256 =
    fetched.kind === "ok" ? fetched.snapshot.vault_sha256 : null;
  let roundtrip_failed = false;
  const seal = async (iterations: VaultKdfIterations): Promise<SealedVault> => {
    const sealed = await encrypt_vault(merged, passphrase, iterations);

    if (
      !(await sealed_matches(
        sealed.encrypted_vault,
        sealed.vault_nonce,
        passphrase,
        merged,
      ))
    ) {
      roundtrip_failed = true;
    }

    return sealed;
  };
  const send = async (
    sealed: SealedVault,
    field: { vault_kdf_iterations?: VaultKdfIterations },
  ) => {
    if (request.still_current && !request.still_current()) {
      return { error: "account_changed" };
    }
    if (roundtrip_failed) return { roundtrip_failed: true as const };

    return api_client.put<{ success: boolean }>(VAULT_PATH, {
      encrypted_vault: sealed.encrypted_vault,
      vault_nonce: sealed.vault_nonce,
      expected_user_id: user_id,
      vault_format,
      preserve_pq_prekeys: request.preserve_pq_prekeys ?? true,
      ...field,
      ...(expected_vault_sha256 ? { expected_vault_sha256 } : {}),
      ...(vault_key_fingerprints.length ? { vault_key_fingerprints } : {}),
    });
  };
  const written = await write_vault_at_level(
    vault_write_iterations(
      fetched.kind === "ok" ? fetched.snapshot.encrypted_vault : null,
    ),
    seal,
    send,
  );
  const response = written.response;

  if ("roundtrip_failed" in response) {
    return { status: "failed", error: "roundtrip_failed" };
  }
  if (is_conflict(response)) return { status: "conflict" };
  if (response.error) return { status: "failed", error: response.error };

  const { encrypted_vault, vault_nonce } = written.sealed;

  if (request.still_current && !request.still_current()) {
    return { status: "failed", error: "account_changed" };
  }
  note_vault_written(written.sealed, written.iterations);
  persist_local_vault(user_id, encrypted_vault, vault_nonce);
  await store_vault_in_memory(
    carry_displaced_ratchet_keys(merged, request.next),
    passphrase,
    user_id,
  );

  return { status: "written", vault: merged, encrypted_vault, vault_nonce };
}

export function vault_passphrase(): string | null {
  return get_passphrase_from_memory();
}

export function vault_passphrase_bytes(): Uint8Array | null {
  return get_passphrase_bytes();
}

export function put_vault_with_expected_hash(
  body: Record<string, unknown>,
): Promise<ApiResponse<unknown>> {
  return api_client.put<unknown>(VAULT_PATH, body);
}

export async function open_vault_for_write(
  encrypted_vault: string,
  vault_nonce: string,
  vault?: EncryptedVault | null,
): Promise<{ next: EncryptedVault; passphrase: string } | null> {
  const passphrase = vault_passphrase();

  if (!passphrase) return null;
  if (vault) return { next: vault, passphrase };

  try {
    const next = await decrypt_vault(encrypted_vault, vault_nonce, passphrase);

    return { next, passphrase };
  } catch {
    return null;
  }
}

export async function write_vault_merged(
  request: VaultWriteRequest,
): Promise<VaultWriteResult> {
  const passphrase = request.passphrase ?? vault_passphrase();
  const account = await get_current_account();
  const account_id = account?.user?.id ?? null;
  const user_id = request.user_id ?? account_id;

  if (!passphrase || !user_id) return { status: "failed", error: "no_session" };
  if (account_id && account_id !== user_id) {
    return { status: "failed", error: "account_changed" };
  }

  const base =
    request.base === undefined ? get_vault_from_memory() : request.base;
  const retries = request.max_conflict_retries ?? MAX_VAULT_CONFLICT_RETRIES;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const fetched: FetchResult =
      attempt === 0 && request.snapshot
        ? { kind: "ok", snapshot: request.snapshot }
        : await fetch_latest_vault();
    const result = await write_once(
      request,
      base,
      passphrase,
      user_id,
      fetched,
    );

    if (result.status !== "conflict") return result;
  }

  return { status: "conflict" };
}
