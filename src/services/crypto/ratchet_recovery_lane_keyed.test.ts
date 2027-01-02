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
import { beforeEach, describe, expect, it, vi } from "vitest";

const server = vi.hoisted(() => ({
  rows: [] as Array<{ record: string; sealed_private: string }>,
  requests: 0,
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: async (url: string) => {
      server.requests += 1;

      return url.includes("/lane-key/own?identity=")
        ? { data: { keys: server.rows } }
        : { error: "unexpected" };
    },
  },
}));

import { array_to_base64 } from "./base64";
import { clear_vault_from_memory } from "./memory_key_store";
import { open_lane_key_private } from "./ratchet_lane_key";
import {
  open_recovery_lane,
  recovery_lane_sent_at,
  seal_recovery_lane,
  type RecoveryLaneData,
  type RecoveryLaneTranscript,
} from "./ratchet_recovery_lane";
import vectors from "./recovery_lane_keyed_vectors.json";

const { inputs, expected } = vectors;
const lane = expected.lane as RecoveryLaneData;
const stored = {
  record: expected.record,
  sealed_private: expected.sealed_private,
};

function open(
  data: RecoveryLaneData = lane,
  transcript: RecoveryLaneTranscript | null = inputs.transcript,
  conversation_id = inputs.conversation_id,
) {
  return open_recovery_lane(
    data,
    conversation_id,
    inputs.sender_identity_public,
    {
      identity_jwk: inputs.recipient_identity_jwk,
      identity_public: inputs.recipient_identity_public,
    },
    "",
    transcript,
  );
}

beforeEach(() => {
  clear_vault_from_memory();
  server.rows = [stored];
  server.requests = 0;
});

describe("recovery lanes sealed to a stored lane key", () => {
  it("opens the shared lane with the stored row", async () => {
    expect(await open()).toBe(inputs.plaintext);
    expect(await open()).toBe(inputs.plaintext);
    expect(server.requests).toBe(1);
  });

  it("opens the shared row only with its own identity key", async () => {
    const opened = await open_lane_key_private(
      inputs.recipient_identity_jwk,
      stored.record,
      stored.sealed_private,
    );

    expect(array_to_base64(opened!.ec_private)).toBe(inputs.lane_ec_private);
    expect(array_to_base64(opened!.pq_secret)).toBe(expected.lane_pq_secret);
    expect(
      await open_lane_key_private(
        inputs.sender_identity_jwk,
        stored.record,
        stored.sealed_private,
      ),
    ).toBeNull();
  });

  it("stays closed when any bound value differs", async () => {
    const changed: Array<Partial<RecoveryLaneTranscript>> = [
      { dh_public: inputs.sender_identity_public },
      { previous_chain_length: inputs.transcript.previous_chain_length + 1 },
      { message_number: inputs.transcript.message_number + 1 },
      { nonce: "AAAAAAAAAAAAAAAA" },
      { sent_at: inputs.transcript.sent_at + 1 },
    ];

    for (const change of changed) {
      expect(await open(lane, { ...inputs.transcript, ...change })).toBeNull();
    }

    expect(await open(lane, null)).toBeNull();
    expect(await open(lane, inputs.transcript, "another")).toBeNull();
    expect(
      await open({ ...lane, rid: inputs.sender_identity_public }),
    ).toBeNull();
  });

  it("stays closed without the stored row and opens once it is back", async () => {
    server.rows = [];
    expect(await open()).toBeNull();

    clear_vault_from_memory();
    server.rows = [stored];
    expect(await open()).toBe(inputs.plaintext);
  });

  it("still opens lanes in the first format", async () => {
    const sealed = await seal_recovery_lane(
      "first format",
      inputs.conversation_id,
      inputs.sender_identity_public,
      { identity_public: inputs.recipient_identity_public },
    );

    expect(await open(sealed, null)).toBe("first format");
    expect(server.requests).toBe(0);
  });

  it("accepts only a positive whole number as the sent time", () => {
    expect(recovery_lane_sent_at(lane)).toBe(inputs.transcript.sent_at);

    for (const t of [undefined, 0, -1, 1.5, "1" as unknown as number]) {
      expect(recovery_lane_sent_at({ ...lane, t })).toBeNull();
    }
  });
});
