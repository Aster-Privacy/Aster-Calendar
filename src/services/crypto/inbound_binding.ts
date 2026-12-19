//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//
export const INBOUND_ECIES_BOUND_MARKER = 0x05;
export const INBOUND_PQ_HYBRID_BOUND_MARKER = 0x06;
export const INBOUND_ECIES_BOUND_INFO = new TextEncoder().encode(
  "aster-inbound-v2",
);
export const INBOUND_PQ_HYBRID_BOUND_INFO = new TextEncoder().encode(
  "aster-inbound-pq-v2",
);
const INBOUND_BOUND_AAD_LABEL = new TextEncoder().encode("aster-inbound-v2");
const INBOUND_BOUND_OWNER_LEN = 16;

export function is_inbound_bound_marker(marker: number): boolean {
  return (
    marker === INBOUND_ECIES_BOUND_MARKER ||
    marker === INBOUND_PQ_HYBRID_BOUND_MARKER
  );
}

export function inbound_owner_bytes(
  user_id: string | null | undefined,
): Uint8Array | null {
  const hex = (user_id ?? "").trim().replace(/-/g, "");

  if (!/^[0-9a-fA-F]{32}$/.test(hex)) return null;

  const out = new Uint8Array(INBOUND_BOUND_OWNER_LEN);

  for (let i = 0; i < INBOUND_BOUND_OWNER_LEN; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }

  return out;
}

function inbound_bound_aad(
  enc_bytes: Uint8Array,
  header_len: number,
  owner: Uint8Array,
): Uint8Array {
  const aad = new Uint8Array(
    INBOUND_BOUND_AAD_LABEL.length + 1 + owner.length + header_len,
  );
  let offset = 0;

  aad.set(INBOUND_BOUND_AAD_LABEL, offset);
  offset += INBOUND_BOUND_AAD_LABEL.length;
  aad[offset] = enc_bytes[0];
  offset += 1;
  aad.set(owner, offset);
  offset += owner.length;
  aad.set(enc_bytes.subarray(1, 1 + header_len), offset);

  return aad;
}

export function inbound_gcm_params(
  enc_bytes: Uint8Array,
  nonce_bytes: Uint8Array,
  header_len: number,
  owner: Uint8Array | null,
): AesGcmParams {
  if (!is_inbound_bound_marker(enc_bytes[0])) {
    return { name: "AES-GCM", iv: nonce_bytes };
  }
  if (!owner || owner.length !== INBOUND_BOUND_OWNER_LEN) {
    throw new Error("bound inbound envelope needs its owner");
  }

  return {
    name: "AES-GCM",
    iv: nonce_bytes,
    additionalData: inbound_bound_aad(enc_bytes, header_len, owner),
  };
}
