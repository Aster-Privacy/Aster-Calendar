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
  CALENDAR_WEB_ORIGIN,
  NEW_CALENDAR_WEB_ORIGIN,
  NEW_MAIL_WEB_ORIGIN,
} from "@/lib/session_handoff/session_handoff_protocol";

export const WEBAUTHN_RELAY_PROTOCOL = "aster-webauthn-relay-1";

export const WEBAUTHN_RELAY_OPENER_ORIGINS: readonly string[] = [
  NEW_MAIL_WEB_ORIGIN,
  NEW_CALENDAR_WEB_ORIGIN,
  CALENDAR_WEB_ORIGIN,
];

export interface RelayCredentialDescriptor {
  id: string;
  transports?: string[];
}

export interface RelayGetOptions {
  challenge: string;
  rp_id: string;
  allow_credentials: RelayCredentialDescriptor[];
  timeout?: number;
  user_verification?: string;
  mediation?: string;
  prf_first?: string;
}

export interface RelayCreateOptions {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; display_name: string };
  pub_key_cred_params: { alg: number }[];
  timeout?: number;
  attestation?: string;
  authenticator_selection?: {
    authenticator_attachment?: string;
    resident_key?: string;
    user_verification?: string;
  };
  exclude_credentials?: RelayCredentialDescriptor[];
  hints?: string[];
  prf_followup_first?: string;
}

export interface RelayAssertion {
  type: "public-key";
  raw_id: string;
  authenticator_data: string;
  client_data_json: string;
  signature: string;
  user_handle: string | null;
  prf_first: string | null;
}

export interface RelayPrfFollowup {
  authenticator_data: string;
  prf_first: string;
}

export interface RelayAttestation {
  type: "public-key";
  raw_id: string;
  attestation_object: string;
  client_data_json: string;
  transports: string[];
  prf_followup: RelayPrfFollowup | null;
}

export function is_allowed_opener_origin(origin: string): boolean {
  return WEBAUTHN_RELAY_OPENER_ORIGINS.includes(origin);
}

export function base64url_to_bytes(value: string): Uint8Array {
  let base64 = value.replace(/-/g, "+").replace(/_/g, "/");

  while (base64.length % 4 !== 0) {
    base64 += "=";
  }

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

export function bytes_to_base64url(value: ArrayBuffer | ArrayBufferView): string {
  const bytes =
    value instanceof ArrayBuffer
      ? new Uint8Array(value)
      : new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  let binary = "";

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
