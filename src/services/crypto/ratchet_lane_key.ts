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
import { p256 } from "@noble/curves/nist";
import { sha256 } from "@noble/hashes/sha2.js";

import { array_to_base64, base64_to_array } from "./base64";
import { base64url_decode } from "./address_sender_identity";

export const LANE_KEY_LABEL = "aster.ratchet.lane-key.v2";
export const LANE_KEY_STORAGE_LABEL = "aster.ratchet.lane-key.storage.v2";
export const LANE_KEY_STORAGE_SEALED_LABEL =
  "aster.ratchet.lane-key.storage.v3";

const P256_POINT_LEN = 65;
const P256_SCALAR_LEN = 32;
const ML_KEM_PUBLIC_LEN = 1184;
const ML_KEM_SECRET_LEN = 2400;
const ML_KEM_PKE_SECRET_LEN = 1152;
const SIGNATURE_LEN = 64;
const NONCE_LEN = 12;
const GCM_TAG_LEN = 16;
const SEAL_KEY_LEN = 32;
const SEALED_V3_VERSION = 3;
const SEALED_V3_LEN =
  1 + NONCE_LEN + P256_SCALAR_LEN + ML_KEM_SECRET_LEN + GCM_TAG_LEN;

export interface LaneKeyPublic {
  lane_key_id: number;
  not_after: number;
  identity_public: string;
  ec_public: string;
  pq_public: string;
}

export interface LaneKeySecret extends LaneKeyPublic {
  ec_private: Uint8Array;
  pq_secret: Uint8Array;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;

  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }

  return out;
}

function read_field(
  bytes: Uint8Array,
  offset: number,
  length: number,
): Uint8Array | null {
  if (offset + 2 > bytes.length) return null;
  if (((bytes[offset] << 8) | bytes[offset + 1]) !== length) return null;
  if (offset + 2 + length > bytes.length) return null;

  return bytes.slice(offset + 2, offset + 2 + length);
}

export function parse_lane_key_record(
  record: string,
): { key: LaneKeyPublic; message: Uint8Array; signature: Uint8Array } | null {
  let bytes: Uint8Array;

  try {
    bytes = base64_to_array(record);
  } catch {
    return null;
  }

  const label = new TextEncoder().encode(LANE_KEY_LABEL);
  const head_end = label.length + 1 + 12;

  if (bytes.length < head_end + SIGNATURE_LEN) return null;
  if (!label.every((b, i) => bytes[i] === b) || bytes[label.length] !== 0) {
    return null;
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset);
  const lane_key_id = view.getUint32(label.length + 1, false);
  const not_after = Number(view.getBigUint64(label.length + 5, false));
  const identity = read_field(bytes, head_end, P256_POINT_LEN);
  const ec = read_field(bytes, head_end + 2 + P256_POINT_LEN, P256_POINT_LEN);
  const pq_offset = head_end + 4 + 2 * P256_POINT_LEN;
  const pq = read_field(bytes, pq_offset, ML_KEM_PUBLIC_LEN);
  const message_end = pq_offset + 2 + ML_KEM_PUBLIC_LEN;

  if (!identity || !ec || !pq || lane_key_id === 0) return null;
  if (bytes.length !== message_end + SIGNATURE_LEN) return null;
  if (!Number.isSafeInteger(not_after)) return null;

  return {
    key: {
      lane_key_id,
      not_after,
      identity_public: array_to_base64(identity),
      ec_public: array_to_base64(ec),
      pq_public: array_to_base64(pq),
    },
    message: bytes.slice(0, message_end),
    signature: bytes.slice(message_end),
  };
}

function identity_scalar(identity_jwk: string): Uint8Array {
  const scalar = base64url_decode(
    (JSON.parse(identity_jwk) as JsonWebKey).d ?? "",
  );

  if (scalar.length !== P256_SCALAR_LEN) throw new Error("bad identity key");

  return scalar;
}

export function signed_lane_key(
  record: string,
  identity_public: string,
): LaneKeyPublic | null {
  const parsed = parse_lane_key_record(record);

  if (!parsed || parsed.key.identity_public !== identity_public) return null;

  try {
    const valid = p256.verify(
      parsed.signature,
      sha256(parsed.message),
      base64_to_array(identity_public),
      { prehash: false, lowS: true },
    );

    return valid ? parsed.key : null;
  } catch {
    return null;
  }
}

async function storage_key(
  identity_jwk: string,
  message: Uint8Array,
  seal_key: Uint8Array | null = null,
): Promise<CryptoKey> {
  const scalar = identity_scalar(identity_jwk);
  const material = seal_key ? concat([scalar, seal_key]) : scalar;
  const label = seal_key
    ? LANE_KEY_STORAGE_SEALED_LABEL
    : LANE_KEY_STORAGE_LABEL;

  try {
    const base = await crypto.subtle.importKey("raw", material, "HKDF", false, [
      "deriveKey",
    ]);

    return await crypto.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: sha256(new TextEncoder().encode(label)),
        info: sha256(message),
      },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    material.fill(0);
    scalar.fill(0);
  }
}

export function is_seal_key_sealed_private(sealed_private: string): boolean {
  try {
    const sealed = base64_to_array(sealed_private);

    return sealed.length === SEALED_V3_LEN && sealed[0] === SEALED_V3_VERSION;
  } catch {
    return false;
  }
}

async function decrypt_sealed_private(
  identity_jwk: string,
  message: Uint8Array,
  sealed: Uint8Array,
  seal_key: Uint8Array | null,
): Promise<Uint8Array> {
  const keyed =
    sealed.length === SEALED_V3_LEN && sealed[0] === SEALED_V3_VERSION;

  if (keyed && seal_key?.length !== SEAL_KEY_LEN) {
    throw new Error("lane key seal key missing");
  }

  const body = keyed ? sealed.slice(1) : sealed;
  const digest = sha256(message);

  return new Uint8Array(
    await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: body.slice(0, NONCE_LEN),
        additionalData: keyed
          ? concat([new Uint8Array([SEALED_V3_VERSION]), digest])
          : digest,
      },
      await storage_key(identity_jwk, message, keyed ? seal_key : null),
      body.slice(NONCE_LEN),
    ),
  );
}

export async function open_lane_key_private(
  identity_jwk: string,
  record: string,
  sealed_private: string,
  seal_key: Uint8Array | null = null,
): Promise<LaneKeySecret | null> {
  const parsed = parse_lane_key_record(record);

  if (!parsed) return null;

  try {
    const opened = await decrypt_sealed_private(
      identity_jwk,
      parsed.message,
      base64_to_array(sealed_private),
      seal_key,
    );

    if (opened.length !== P256_SCALAR_LEN + ML_KEM_SECRET_LEN) return null;

    const ec_private = opened.slice(0, P256_SCALAR_LEN);
    const pq_secret = opened.slice(P256_SCALAR_LEN);

    opened.fill(0);

    const pq_public = pq_secret.slice(
      ML_KEM_PKE_SECRET_LEN,
      ML_KEM_PKE_SECRET_LEN + ML_KEM_PUBLIC_LEN,
    );

    if (
      array_to_base64(p256.getPublicKey(ec_private, false)) !==
        parsed.key.ec_public ||
      array_to_base64(pq_public) !== parsed.key.pq_public
    ) {
      ec_private.fill(0);
      pq_secret.fill(0);

      return null;
    }

    return { ...parsed.key, ec_private, pq_secret };
  } catch {
    return null;
  }
}

export function lane_key_agreement(
  ec_private: Uint8Array,
  peer_public: Uint8Array,
): Uint8Array {
  return p256.getSharedSecret(ec_private, peer_public, true).slice(1);
}
