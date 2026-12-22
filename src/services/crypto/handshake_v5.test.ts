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
import { describe, expect, it, vi } from "vitest";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { p256 } from "@noble/curves/nist.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";

import vectors from "./__fixtures__/handshake_v5_vectors.json";

const OPK_D = "AwoRGB8mLTQ7QklQV15lbHN6gYiPlp2kq7K5wMfO1dw";

vi.mock("./pq_prekey_store", async () => {
  const { ml_kem768: kem } = await import("@noble/post-quantum/ml-kem.js");
  const keypair = kem.keygen(
    new Uint8Array(64).map((_, i) => (i * 13 + 5) & 0xff),
  );

  return {
    load_pq_secret: vi.fn(async () => new Uint8Array(keypair.secretKey)),
  };
});

vi.mock("./ec_prekey_store", () => ({
  load_ec_one_time_secret: vi.fn(async () => ({
    kty: "EC",
    crv: "P-256",
    d: "AwoRGB8mLTQ7QklQV15lbHN6gYiPlp2kq7K5wMfO1dw",
  })),
}));

import { encode_fields, encode_ratchet_header_ad } from "./handshake_encoding";
import {
  perform_x3dh_receiver,
  receive_handshake,
  PQ_IDENTITY_KEY_ID,
  X3DH_VERSION_ACCOUNT_BOUND,
  type HandshakeBinding,
} from "./x3dh";
import { DoubleRatchet, generate_keypair } from "./double_ratchet";

const KEM_SEED = new Uint8Array(64).map((_, i) => (i * 13 + 5) & 0xff);
const KEM_RANDOMNESS = new Uint8Array(32).map((_, i) => (i * 17 + 9) & 0xff);
const RECEIVER_IDENTITY_JWK: JsonWebKey = {
  kty: "EC",
  crv: "P-256",
  d: "S-TtOFuUV4kV3U_6iwvv7w_2FsCMvB2JJAP2qEHWENc",
  x: "pV5xYiD-maXwHlWFdNcTXU29RbWx7B2M-emR-q5SWkg",
  y: "49TZk81Zt_rBFqwpi_u3egcVqAoeqoAMliPxQTxFxC4",
};
const RECEIVER_SIGNED_PREKEY_JWK: JsonWebKey = {
  kty: "EC",
  crv: "P-256",
  d: "_964242B7JrwBFGRDZSqeWB-34nP1X8JeFrM_kcb2h8",
  x: "PbTXUe1njdNErFScycKZY__RMrTM8lnPkIK8XPmMjRg",
  y: "IgTYHpcXHehrOpf9cUy8sk9Pl6Xi4-JuPtkA-ZiK1Cc",
};
const SENDER_IDENTITY_RAW_B64 =
  "BN8n2kbWCqaAzmq3WZqLmpl2H7G6DM2o8LP4z0ZA6DWEkVAiEcrDMyM/SF0M6g4KvkIGKE52GkieLoXBCXfcGbs=";
const SENDER_EPHEMERAL_RAW_B64 =
  "BDfQMwe0A3dW5WScHDZPToNk67qpP/VdQspfEd1zHZwW/IoCDYVRxpWBUF92xIgp85tfr76G3fgbq6w1F8NtXjw=";
const ONE_TIME_PREKEY_ID = 0x01020304;
const PQ_PREKEY_ID = 7;
const INITIATOR_FINGERPRINT = new Uint8Array(20).fill(0xa1);
const RESPONDER_FINGERPRINT = new Uint8Array(20).fill(0xb2);

const HEADER = {
  dh_public: to_base64(raw_public(RECEIVER_SIGNED_PREKEY_JWK)),
  previous_chain_length: 3,
  message_number: 9,
};
const SESSION_BINDING = to_base64(sha256(new Uint8Array([1, 2, 3])));

type Mode = "none" | "identity" | "onetime";

function from_base64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

function to_base64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function from_base64url(value: string): Uint8Array {
  return from_base64(
    value.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (value.length % 4)) % 4),
  );
}

function to_hex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function u32(value: number): Uint8Array {
  const out = new Uint8Array(4);

  new DataView(out.buffer).setUint32(0, value, false);

  return out;
}

function raw_public(jwk: JsonWebKey): Uint8Array {
  return p256.getPublicKey(from_base64url(jwk.d ?? ""), false);
}

function ecdh(private_d: string, public_raw: Uint8Array): Uint8Array {
  return p256
    .getSharedSecret(from_base64url(private_d), public_raw, true)
    .slice(1);
}

const kem_keypair = ml_kem768.keygen(KEM_SEED);
const kem = ml_kem768.encapsulate(kem_keypair.publicKey, KEM_RANDOMNESS);
const opk_public = p256.getPublicKey(from_base64url(OPK_D), false);

function receiver_binding(
  initiator: Uint8Array = INITIATOR_FINGERPRINT,
): HandshakeBinding {
  return {
    initiator_fingerprint: initiator,
    responder_fingerprint: RESPONDER_FINGERPRINT,
    responder_pq_identity: kem_keypair.publicKey,
  };
}

function pq_input(mode: Mode) {
  if (mode === "none") return null;

  return {
    pq_ciphertext: kem.cipherText,
    pq_key_id: mode === "identity" ? PQ_IDENTITY_KEY_ID : PQ_PREKEY_ID,
  };
}

async function receive_v5(
  mode: Mode,
  with_opk: boolean,
  initiator?: Uint8Array,
) {
  return receive_handshake(
    RECEIVER_IDENTITY_JWK,
    RECEIVER_SIGNED_PREKEY_JWK,
    from_base64(SENDER_IDENTITY_RAW_B64),
    from_base64(SENDER_EPHEMERAL_RAW_B64),
    pq_input(mode),
    mode === "identity" ? to_base64(kem_keypair.secretKey) : null,
    X3DH_VERSION_ACCOUNT_BOUND,
    with_opk ? ONE_TIME_PREKEY_ID : undefined,
    receiver_binding(initiator),
  );
}

function spec_transcript(mode: Mode, with_opk: boolean): Uint8Array {
  const onetime = mode === "onetime";

  return encode_fields([
    new TextEncoder().encode("aster/handshake/transcript/v5"),
    Uint8Array.of(5),
    INITIATOR_FINGERPRINT,
    RESPONDER_FINGERPRINT,
    from_base64(SENDER_IDENTITY_RAW_B64),
    raw_public(RECEIVER_IDENTITY_JWK),
    raw_public(RECEIVER_SIGNED_PREKEY_JWK),
    from_base64(SENDER_EPHEMERAL_RAW_B64),
    with_opk ? u32(ONE_TIME_PREKEY_ID) : null,
    with_opk ? opk_public : null,
    sha256(kem_keypair.publicKey),
    onetime ? u32(PQ_PREKEY_ID) : null,
    onetime ? sha256(kem_keypair.publicKey) : null,
    mode === "none" ? null : sha256(kem.cipherText),
  ]);
}

function spec_secret(mode: Mode, with_opk: boolean, transcript: Uint8Array) {
  const ik_a = from_base64(SENDER_IDENTITY_RAW_B64);
  const ek = from_base64(SENDER_EPHEMERAL_RAW_B64);
  const ikm = encode_fields([
    ecdh(RECEIVER_SIGNED_PREKEY_JWK.d ?? "", ik_a),
    ecdh(RECEIVER_IDENTITY_JWK.d ?? "", ek),
    ecdh(RECEIVER_SIGNED_PREKEY_JWK.d ?? "", ek),
    with_opk ? ecdh(OPK_D, ek) : null,
    mode === "none" ? null : kem.sharedSecret,
    transcript,
  ]);
  const lane = { none: "X3DH", onetime: "PQXDH", identity: "PQXDH_identity" };

  return hkdf(
    sha256,
    ikm,
    new Uint8Array(32),
    new TextEncoder().encode(`Aster Mail_${lane[mode]}_v5`),
    32,
  );
}

const CASES: { mode: Mode; with_opk: boolean }[] = [
  { mode: "none", with_opk: false },
  { mode: "none", with_opk: true },
  { mode: "identity", with_opk: true },
  { mode: "onetime", with_opk: true },
];

type LegacyMode = "none" | "identity" | "onetime";

async function legacy_secret(version: number, mode: LegacyMode) {
  const secret = await perform_x3dh_receiver(
    RECEIVER_IDENTITY_JWK,
    RECEIVER_SIGNED_PREKEY_JWK,
    from_base64(SENDER_IDENTITY_RAW_B64),
    from_base64(SENDER_EPHEMERAL_RAW_B64),
    mode === "none"
      ? null
      : {
          pq_ciphertext: kem.cipherText,
          pq_key_id: mode === "identity" ? PQ_IDENTITY_KEY_ID : PQ_PREKEY_ID,
        },
    mode === "identity" ? to_base64(kem_keypair.secretKey) : null,
    version,
    version === 4 ? ONE_TIME_PREKEY_ID : undefined,
  );

  return to_hex(secret);
}

async function compute_legacy() {
  const out: { version: number; mode: LegacyMode; expected_output: string }[] = [];

  for (const version of [1, 2, 3, 4]) {
    for (const mode of ["none", "identity", "onetime"] as LegacyMode[]) {
      out.push({ version, mode, expected_output: await legacy_secret(version, mode) });
    }
  }

  return out;
}

describe("handshake conformance vectors", () => {
  it("keeps versions 1 to 4 byte-identical", async () => {
    expect(await compute_legacy()).toEqual(vectors.legacy);
  });

  it("matches the version 5 vectors and an independent derivation", async () => {
    for (const [index, { mode, with_opk }] of CASES.entries()) {
      const expected = vectors.v5[index];
      const received = await receive_v5(mode, with_opk);
      const transcript = spec_transcript(mode, with_opk);

      expect(expected).toMatchObject({ mode, one_time_prekey: with_opk });
      expect(to_hex(transcript)).toBe(expected.transcript);
      expect(to_hex(received.shared_secret)).toBe(expected.expected_output);
      expect(to_hex(received.shared_secret)).toBe(
        to_hex(spec_secret(mode, with_opk, transcript)),
      );
      expect(to_hex(received.session_binding ?? new Uint8Array())).toBe(
        expected.session_binding,
      );
    }
  });

  it("derives a different secret for a wrong account fingerprint", async () => {
    const right = await receive_v5("none", false);
    const wrong = await receive_v5(
      "none",
      false,
      new Uint8Array(20).fill(0x5e),
    );

    expect(to_hex(wrong.shared_secret)).not.toBe(to_hex(right.shared_secret));
    expect(to_hex(wrong.session_binding ?? new Uint8Array())).not.toBe(
      to_hex(right.session_binding ?? new Uint8Array()),
    );
  });

  it("refuses an account bound handshake without a binding", async () => {
    await expect(
      receive_handshake(
        RECEIVER_IDENTITY_JWK,
        RECEIVER_SIGNED_PREKEY_JWK,
        from_base64(SENDER_IDENTITY_RAW_B64),
        from_base64(SENDER_EPHEMERAL_RAW_B64),
        null,
        null,
        X3DH_VERSION_ACCOUNT_BOUND,
      ),
    ).rejects.toThrow(/account binding/);
  });

  it("refuses a handshake version outside the supported range", async () => {
    for (const version of [0, 6, 2.5, Number.NaN, -1]) {
      await expect(
        receive_handshake(
          RECEIVER_IDENTITY_JWK,
          RECEIVER_SIGNED_PREKEY_JWK,
          from_base64(SENDER_IDENTITY_RAW_B64),
          from_base64(SENDER_EPHEMERAL_RAW_B64),
          null,
          null,
          version,
        ),
      ).rejects.toThrow(/Unsupported handshake version/);
    }
  });
});

describe("bound ratchet header", () => {
  async function bound_pair() {
    const shared_secret = new Uint8Array(32).fill(9);
    const binding = sha256(new Uint8Array([4, 5, 6]));
    const bob_keypair = await generate_keypair();
    const bob = await DoubleRatchet.init_receiver(
      shared_secret,
      bob_keypair,
      "conv-v5",
      undefined,
      binding,
    );
    const alice = await DoubleRatchet.init_sender(
      shared_secret,
      bob_keypair.public_key,
      "conv-v5",
      binding,
    );

    return { alice, bob };
  }

  it("matches the published header AD vectors", () => {
    const { header, ad_v3, ad_v2 } = (
      vectors as unknown as {
        negative: {
          header_ad: { header: never; ad_v3: string; ad_v2: string };
        };
      }
    ).negative.header_ad;

    expect(to_hex(encode_ratchet_header_ad(header) ?? new Uint8Array())).toBe(
      ad_v3,
    );
    expect(
      to_hex(encode_ratchet_header_ad({ ...HEADER, v: 2 }) ?? new Uint8Array()),
    ).toBe(ad_v2);
    expect(encode_ratchet_header_ad({ ...HEADER, v: 1 })).toBeNull();
    expect(() => encode_ratchet_header_ad({ ...HEADER, v: 3 })).toThrow(
      /Malformed/,
    );
  });

  it("carries the session binding in every header", async () => {
    const { alice, bob } = await bound_pair();
    const message = await alice.encrypt("hello");

    expect(message.header.v).toBe(3);
    expect(message.header.sb).toBeTruthy();
    expect(await bob.decrypt(message)).toBe("hello");
  });

  it("rejects a tampered header counter", async () => {
    const { alice, bob } = await bound_pair();
    const message = await alice.encrypt("hello");

    await expect(
      bob.decrypt({
        ...message,
        header: { ...message.header, previous_chain_length: 1 },
      }),
    ).rejects.toThrow();
  });

  it("rejects a header from another session binding", async () => {
    const { alice, bob } = await bound_pair();
    const message = await alice.encrypt("hello");

    await expect(
      bob.decrypt({
        ...message,
        header: { ...message.header, sb: SESSION_BINDING },
      }),
    ).rejects.toThrow(/bound session/);
  });

  it("rejects an unbound header on a bound session", async () => {
    const { alice, bob } = await bound_pair();
    const message = await alice.encrypt("hello");

    await expect(
      bob.decrypt({
        ...message,
        header: { ...message.header, v: 2, sb: undefined },
      }),
    ).rejects.toThrow(/bound session/);
  });
});
