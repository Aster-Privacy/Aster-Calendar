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
const encoder = new TextEncoder();
const prefix = encoder.encode("ASTERR02");
const additionalData = encoder.encode("aster-resealed-field-v2:ASTERR02");

function byte_view(source: BufferSource): Uint8Array {
  return ArrayBuffer.isView(source)
    ? new Uint8Array(source.buffer, source.byteOffset, source.byteLength)
    : new Uint8Array(source);
}

export function has_resealed_prefix(ciphertext: BufferSource): boolean {
  const bytes = byte_view(ciphertext);

  return prefix.every((byte, index) => bytes[index] === byte);
}

export async function open_resealed_or_legacy(
  key: CryptoKey,
  iv: BufferSource,
  ciphertext: BufferSource,
): Promise<ArrayBuffer> {
  if (has_resealed_prefix(ciphertext)) {
    return crypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData },
      key,
      byte_view(ciphertext).subarray(prefix.length),
    );
  }

  return crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
}
