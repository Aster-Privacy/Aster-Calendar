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
import type { PrekeySecretKind } from "./prekey_secret_binding";

import { p256 } from "@noble/curves/nist";
import { sha256 } from "@noble/hashes/sha2.js";

import { array_to_base64 } from "./base64";
import {
  encrypted_delete,
  encrypted_get,
  encrypted_has,
  encrypted_set,
} from "./encrypted_storage";
import { get_derived_encryption_key } from "./memory_key_store";

import { ignore_error } from "@/lib/ignore_error";

const PUBLIC_RECORD_PREFIX = "prekey_public_record_";
const P256_SCALAR_LEN = 32;
const ML_KEM_768_DK_LEN = 2400;
const ML_KEM_768_EK_OFFSET = 1152;
const ML_KEM_768_EK_LEN = 1184;
const RECORD_LOCK_WAIT_MS = 1000;

type PublicRecord = Record<string, string>;

export type PrekeyPublicMatch = "match" | "mismatch" | "unknown";

const pending_updates = new Map<string, Promise<void>>();

function public_record_key(kind: PrekeySecretKind, uid: string | null): string {
  return `${PUBLIC_RECORD_PREFIX}${kind}_${uid ?? "unknown"}`;
}

function public_key_from_secret(
  kind: PrekeySecretKind,
  secret: Uint8Array,
): Uint8Array | null {
  if (kind === "pq") {
    if (secret.length !== ML_KEM_768_DK_LEN) return null;

    return secret.slice(
      ML_KEM_768_EK_OFFSET,
      ML_KEM_768_EK_OFFSET + ML_KEM_768_EK_LEN,
    );
  }

  if (secret.length !== P256_SCALAR_LEN) return null;

  try {
    return p256.getPublicKey(secret, false);
  } catch {
    return null;
  }
}

function public_fingerprint(
  kind: PrekeySecretKind,
  secret: Uint8Array,
): string | null {
  const public_key = public_key_from_secret(kind, secret);

  return public_key ? array_to_base64(sha256(public_key)) : null;
}

async function read_public_record(
  record_key: string,
  storage_key: CryptoKey,
): Promise<PublicRecord> {
  const stored = await encrypted_get<PublicRecord>(record_key, storage_key);

  if (stored && typeof stored === "object") return stored;

  if (await encrypted_has(record_key)) {
    throw new Error("Prekey record unavailable");
  }

  return {};
}

function is_current_master(master: Uint8Array): boolean {
  const current = get_derived_encryption_key();

  if (!current) return false;

  try {
    return (
      current.length === master.length &&
      current.every((byte, i) => byte === master[i])
    );
  } finally {
    current.fill(0);
  }
}

async function is_current_account(uid: string | null): Promise<boolean> {
  const { get_current_account_id } = await import("@/services/account_manager");

  return (await get_current_account_id()) === uid;
}

async function with_record_lock(
  record_key: string,
  run: () => Promise<void>,
): Promise<void> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;

  if (!locks?.request) return run();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RECORD_LOCK_WAIT_MS);

  try {
    await locks.request(
      `astermail_${record_key}`,
      { signal: controller.signal },
      () => {
        clearTimeout(timer);

        return run();
      },
    );
  } finally {
    clearTimeout(timer);
  }
}

async function apply_record_update(
  record_key: string,
  uid: string | null,
  master: Uint8Array,
  storage_key: CryptoKey,
  mutate: (record: PublicRecord) => boolean,
): Promise<void> {
  const record = await read_public_record(record_key, storage_key);

  if (!mutate(record)) return;
  if (!(await is_current_account(uid)) || !is_current_master(master)) return;

  if (Object.keys(record).length === 0) {
    await encrypted_delete(record_key);
  } else {
    await encrypted_set(record_key, record, storage_key);
  }
}

function current_master(): Uint8Array | null {
  try {
    return get_derived_encryption_key();
  } catch (caught) {
    ignore_error("services/crypto/prekey_public_record:master", caught);

    return null;
  }
}

async function update_public_record(
  kind: PrekeySecretKind,
  uid: string | null,
  storage_key: CryptoKey,
  mutate: (record: PublicRecord) => boolean,
): Promise<void> {
  const master = current_master();

  if (!master) return;

  const record_key = public_record_key(kind, uid);
  const previous = pending_updates.get(record_key) ?? Promise.resolve();
  const update = previous.then(async () => {
    try {
      await with_record_lock(record_key, () =>
        apply_record_update(record_key, uid, master, storage_key, mutate),
      );
    } catch (caught) {
      ignore_error("services/crypto/prekey_public_record:update", caught);
    } finally {
      master.fill(0);
    }
  });

  pending_updates.set(record_key, update);
  await update;

  if (pending_updates.get(record_key) === update) {
    pending_updates.delete(record_key);
  }
}

export async function remember_prekey_publics(
  kind: PrekeySecretKind,
  uid: string | null,
  items: { key_id: number; secret: Uint8Array }[],
  storage_key: CryptoKey,
): Promise<void> {
  const entries: [string, string][] = [];

  for (const { key_id, secret } of items) {
    const fingerprint = public_fingerprint(kind, secret);

    if (fingerprint) entries.push([String(key_id), fingerprint]);
  }

  if (entries.length === 0) return;

  await update_public_record(kind, uid, storage_key, (record) => {
    for (const [key_id, fingerprint] of entries) record[key_id] = fingerprint;

    return true;
  });
}

export async function forget_prekey_public(
  kind: PrekeySecretKind,
  uid: string | null,
  key_id: number,
  storage_key: CryptoKey,
): Promise<void> {
  await update_public_record(kind, uid, storage_key, (record) => {
    if (!(String(key_id) in record)) return false;

    delete record[String(key_id)];

    return true;
  });
}

export async function match_prekey_public(
  kind: PrekeySecretKind,
  uid: string | null,
  key_id: number,
  secret: Uint8Array,
  storage_key: CryptoKey,
): Promise<PrekeyPublicMatch> {
  const fingerprint = public_fingerprint(kind, secret);

  if (!fingerprint) return "unknown";

  let record: PublicRecord;

  try {
    record = await read_public_record(
      public_record_key(kind, uid),
      storage_key,
    );
  } catch (caught) {
    ignore_error("services/crypto/prekey_public_record:read", caught);

    return "unknown";
  }

  const expected = record[String(key_id)];

  if (expected) return expected === fingerprint ? "match" : "mismatch";

  return Object.values(record).includes(fingerprint) ? "mismatch" : "unknown";
}
