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
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

import { base64_to_array } from "./base64";
import {
  lane_key_agreement,
  type LaneKeyPublic,
  type LaneKeySecret,
} from "./ratchet_lane_key";
import {
  derive_lane_key,
  frame_and_digest,
  static_agreement,
  type RecoveryLaneData,
  type RecoveryLaneTranscript,
} from "./ratchet_recovery_lane";

export const RECOVERY_LANE_VERSION_KEYED = 2;

export const KEYED_LANE_LABEL = "aster.ratchet.recovery.lane.v2";

export function keyed_binding_info(
  conversation_id: string,
  sender_identity_public: string,
  lane_key: LaneKeyPublic,
  epk: string,
  kem_ct: string,
  transcript: RecoveryLaneTranscript,
): Promise<Uint8Array> {
  return frame_and_digest([
    KEYED_LANE_LABEL,
    conversation_id,
    sender_identity_public,
    lane_key.identity_public,
    String(lane_key.lane_key_id),
    lane_key.ec_public,
    lane_key.pq_public,
    epk,
    kem_ct,
    transcript.dh_public,
    String(transcript.previous_chain_length),
    String(transcript.message_number),
    transcript.nonce,
    String(transcript.sent_at),
  ]);
}

export async function open_keyed_recovery_lane(
  data: RecoveryLaneData,
  conversation_id: string,
  sender_identity_public: string,
  own_identity_jwk: string,
  lane_secret: LaneKeySecret,
  transcript: RecoveryLaneTranscript | null,
): Promise<string | null> {
  if (
    data.v !== RECOVERY_LANE_VERSION_KEYED ||
    data.lk !== lane_secret.lane_key_id ||
    data.rid !== lane_secret.identity_public ||
    !transcript ||
    !data.kem_ct ||
    !data.sct ||
    !data.snonce
  ) {
    return null;
  }

  const secrets: Uint8Array[] = [];

  try {
    secrets.push(
      lane_key_agreement(lane_secret.ec_private, base64_to_array(data.epk)),
    );
    secrets.push(
      await static_agreement(own_identity_jwk, sender_identity_public),
    );
    secrets.push(
      ml_kem768.decapsulate(
        base64_to_array(data.kem_ct),
        lane_secret.pq_secret,
      ),
    );

    const info = await keyed_binding_info(
      conversation_id,
      sender_identity_public,
      lane_secret,
      data.epk,
      data.kem_ct,
      transcript,
    );
    const key = await derive_lane_key(secrets, info, KEYED_LANE_LABEL);
    const plaintext = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: base64_to_array(data.snonce),
        additionalData: info,
      },
      key,
      base64_to_array(data.sct),
    );

    return new TextDecoder().decode(plaintext);
  } catch {
    return null;
  } finally {
    secrets.forEach((secret) => secret.fill(0));
  }
}
