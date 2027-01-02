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
import { base64_to_array, compute_hash } from "./key_manager_core";
import {
  OWNER_KEY_EVIDENCE_PREFIX,
  scoped_get,
  scoped_set,
} from "./storage_key_names";

interface OwnerKeyEvidence {
  owner: string;
  seen_at: number;
}

type StoredEvidence = Record<string, OwnerKeyEvidence>;

export type OwnerKeyProof = "new" | "matched" | "conflict" | "unproven";

const MAX_IDENTITIES = 24;

export async function read_owner_key_evidence(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
): Promise<StoredEvidence> {
  return (
    (await scoped_get<StoredEvidence>(
      OWNER_KEY_EVIDENCE_PREFIX,
      uid,
      pin_id,
      storage_key,
    )) ?? {}
  );
}

export async function store_owner_key_evidence(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
  identity_key: string,
  owner_fingerprint: string,
): Promise<void> {
  const identity = await compute_hash(base64_to_array(identity_key));
  const current = await read_owner_key_evidence(storage_key, uid, pin_id);
  const kept = Object.entries(current)
    .filter(([known]) => known !== identity)
    .sort(([, left], [, right]) => left.seen_at - right.seen_at)
    .slice(1 - MAX_IDENTITIES);

  await scoped_set(
    OWNER_KEY_EVIDENCE_PREFIX,
    uid,
    pin_id,
    {
      ...Object.fromEntries(kept),
      [identity]: {
        owner: owner_fingerprint.toLowerCase(),
        seen_at: Date.now(),
      },
    } satisfies StoredEvidence,
    storage_key,
  );
}

export async function newest_named_owner(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
  identities: string[],
): Promise<string | null> {
  const evidence = await read_owner_key_evidence(
    storage_key,
    uid,
    pin_id,
  ).catch(() => ({}) as StoredEvidence);
  const [newest] = identities
    .flatMap((identity) => evidence[identity] ?? [])
    .sort((left, right) => right.seen_at - left.seen_at);

  return newest?.owner ?? null;
}

export function owner_key_proof(
  named_owner: string | null,
  owner_fingerprint: string,
): "matched" | "conflict" | "unproven" {
  if (!named_owner) return "unproven";

  return named_owner === owner_fingerprint.toLowerCase()
    ? "matched"
    : "conflict";
}

export async function prove_owner_key(
  storage_key: CryptoKey,
  uid: string | null,
  pin_id: string,
  identities: string[],
  owner_fingerprint: string,
): Promise<"matched" | "conflict" | "unproven"> {
  return owner_key_proof(
    await newest_named_owner(storage_key, uid, pin_id, identities),
    owner_fingerprint,
  );
}
