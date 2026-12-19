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
import { zlibSync } from "fflate";
import { p256 } from "@noble/curves/nist";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

import {
  INBOUND_ECIES_BOUND_MARKER,
  INBOUND_PQ_HYBRID_BOUND_MARKER,
  INBOUND_ECIES_BOUND_INFO,
  INBOUND_PQ_HYBRID_BOUND_INFO,
  inbound_owner_bytes,
  inbound_gcm_params,
} from "@/services/crypto/inbound_binding";

export interface BookingSealingKey {
  ecdh: Uint8Array;
  pq: Uint8Array | null;
}

export interface BookingGuestDetails {
  guest_name: string;
  guest_email: string;
  note: string;
}

interface BookingSealContext {
  starts_at: string;
  schedule_id: string | null;
}

interface SealedBookingDetails {
  sealed_details: string;
  details_nonce: string;
}

const SCHEDULE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function valid_schedule_id(value: unknown): value is string {
  return typeof value === "string" && SCHEDULE_ID_PATTERN.test(value);
}

const P256_UNCOMPRESSED_LEN = 65;
const ML_KEM_768_EK_LEN = 1184;
function decode_base64(value: unknown): Uint8Array | null {
  if (typeof value !== "string" || value.length === 0) return null;

  try {
    return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function encode_base64(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary);
}

function is_valid_point(bytes: Uint8Array): boolean {
  try {
    p256.ProjectivePoint.fromHex(bytes).assertValidity();

    return true;
  } catch {
    return false;
  }
}

export type ParsedBookingSealingKey = BookingSealingKey | "invalid" | null;

function is_valid_sealing_key(key: BookingSealingKey): boolean {
  return (
    key.ecdh.length === P256_UNCOMPRESSED_LEN &&
    is_valid_point(key.ecdh) &&
    (key.pq === null || key.pq.length === ML_KEM_768_EK_LEN)
  );
}

export function parse_booking_sealing_key(
  raw: unknown,
): ParsedBookingSealingKey {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== "object") return "invalid";

  const value = raw as Record<string, unknown>;
  const ecdh = decode_base64(value.ecdh);
  const has_pq = value.pq !== undefined && value.pq !== null;
  const pq = has_pq ? decode_base64(value.pq) : null;

  if (!ecdh || (has_pq && !pq)) return "invalid";

  const key = { ecdh, pq };

  return is_valid_sealing_key(key) ? key : "invalid";
}

async function aes_key_from(
  ikm: Uint8Array,
  info: Uint8Array,
): Promise<CryptoKey> {
  const hkdf_key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, [
    "deriveKey",
  ]);

  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info },
    hkdf_key,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"],
  );
}

function pq_encapsulation(
  pq_key: Uint8Array | null,
): { cipher_text: Uint8Array; shared_secret: Uint8Array } | null {
  if (!pq_key) return null;

  const { cipherText, sharedSecret } = ml_kem768.encapsulate(pq_key);

  return { cipher_text: cipherText, shared_secret: sharedSecret };
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;

  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }

  return out;
}

export async function seal_booking_details(
  details: BookingGuestDetails,
  key: BookingSealingKey,
  context: BookingSealContext,
): Promise<SealedBookingDetails> {
  if (!is_valid_sealing_key(key)) {
    throw new Error("booking sealing key is not valid");
  }

  if (
    !valid_schedule_id(context.schedule_id) ||
    typeof context.starts_at !== "string" ||
    !Number.isFinite(Date.parse(context.starts_at))
  ) {
    throw new Error("booking context is not valid");
  }

  const scope = inbound_owner_bytes(context.schedule_id);

  if (!scope) throw new Error("booking context is not valid");

  const bound = {
    ...details,
    starts_at: context.starts_at,
    schedule_id: context.schedule_id.toLowerCase(),
  };
  const plaintext = new TextEncoder().encode(JSON.stringify(bound));
  const ephemeral_secret = p256.utils.randomPrivateKey();
  let compressed: Uint8Array | undefined;
  let shared_x: Uint8Array | undefined;
  let pq: ReturnType<typeof pq_encapsulation> = null;
  let ikm: Uint8Array | undefined;

  try {
    const payload = zlibSync(plaintext);

    compressed = payload;
    const ephemeral_public = p256.getPublicKey(ephemeral_secret, false);

    shared_x = p256
      .getSharedSecret(ephemeral_secret, key.ecdh, false)
      .slice(1, 33);
    pq = pq_encapsulation(key.pq);
    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const header = pq ? [ephemeral_public, pq.cipher_text] : [ephemeral_public];
    const marker = pq
      ? INBOUND_PQ_HYBRID_BOUND_MARKER
      : INBOUND_ECIES_BOUND_MARKER;
    const prefix = concat([Uint8Array.of(marker), ...header]);

    ikm = pq ? concat([shared_x, pq.shared_secret]) : shared_x;
    const aes_key = await aes_key_from(
      ikm,
      pq ? INBOUND_PQ_HYBRID_BOUND_INFO : INBOUND_ECIES_BOUND_INFO,
    );

    const ciphertext = new Uint8Array(
      await crypto.subtle.encrypt(
        inbound_gcm_params(prefix, nonce, prefix.length - 1, scope),
        aes_key,
        payload,
      ),
    );

    return {
      details_nonce: encode_base64(nonce),
      sealed_details: encode_base64(concat([prefix, ciphertext])),
    };
  } finally {
    ikm?.fill(0);
    pq?.shared_secret.fill(0);
    shared_x?.fill(0);
    compressed?.fill(0);
    ephemeral_secret.fill(0);
    plaintext.fill(0);
  }
}
