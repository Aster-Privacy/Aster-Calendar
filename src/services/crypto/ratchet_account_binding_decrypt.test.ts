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
import type { EncryptedVault } from "@/services/crypto/key_manager";

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { p256 } from "@noble/curves/nist.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import * as openpgp from "openpgp";

vi.mock("@/services/crypto/key_manager_pgp", async (import_original) => ({
  ...(await import_original<
    typeof import("@/services/crypto/key_manager_pgp")
  >()),
  verify_ratchet_prekey_bundle_detailed: async () => ({
    verdict: "verified" as const,
    format: "v2" as const,
    strict: true,
  }),
}));

interface DirectoryEntry {
  bundle: Record<string, unknown>;
  history: string[];
}

const h = vi.hoisted(() => ({
  vault: null as unknown,
  directory: new Map<string, unknown>(),
  store: new Map<string, unknown>(),
  one_time_secrets: new Map<number, string>(),
  deleted_one_time_ids: [] as number[],
  published_keys: new Map<string, string>(),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  on_vault_cleared: () => () => {},
  on_vault_stored: () => () => {},
  get_vault_account_epoch: () => 0,
  get_vault_from_memory: () =>
    h.vault
      ? {
          data_kek: Buffer.from(new Uint8Array(32).fill(7)).toString("base64"),
          ...(h.vault as object),
        }
      : null,
  get_passphrase_from_memory: () => null,
  get_passphrase_bytes: () => null,
  get_derived_encryption_key: () => new Uint8Array(32).fill(7),
  has_vault_in_memory: () => h.vault !== null,
  store_vault_in_memory: vi.fn(async (vault: unknown) => {
    h.vault = vault;
  }),
}));

vi.mock("@/services/crypto/encrypted_storage", async () => ({
  ...(
    await import("@/tests/fixtures/storage_name_support")
  ).storage_name_support(h.store),
  encrypted_get: vi.fn(async (key: string) =>
    h.store.has(key) ? JSON.parse(JSON.stringify(h.store.get(key))) : undefined,
  ),
  encrypted_set: vi.fn(async (key: string, value: unknown) => {
    h.store.set(key, JSON.parse(JSON.stringify(value)));
  }),
  encrypted_delete: vi.fn(async (key: string) => {
    h.store.delete(key);
  }),
}));

vi.mock("@/services/crypto/ec_prekey_store", () => ({
  ec_one_time_storage_available: async () => true,
  load_ec_one_time_secret: async (key_id: number) => {
    const d = h.one_time_secrets.get(key_id);

    return d ? { kty: "EC", crv: "P-256", d } : null;
  },
  delete_ec_one_time_secret: async (key_id: number) => {
    h.deleted_one_time_ids.push(key_id);
    h.one_time_secrets.delete(key_id);
  },
}));

vi.mock("@/services/crypto/ratchet_plaintext_cache", () => ({
  get_cached_ratchet_plaintext: vi.fn(async () => null),
  get_cached_ratchet_sender_key: vi.fn(async () => null),
  set_cached_ratchet_plaintext: vi.fn(async () => {}),
}));

vi.mock("@/services/crypto/message_escrow", () => ({
  upload_to_escrow: vi.fn(async () => {}),
  fetch_from_escrow: vi.fn(async () => null),
  fetch_verified_from_escrow: vi.fn(async () => null),
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: vi.fn(async (url: string) => {
      const owner = url.match(/\/crypto\/v1\/keys\/public\/([^/?]+)/);

      if (owner) {
        const public_key = h.published_keys.get(decodeURIComponent(owner[1]));

        return public_key ? { data: { public_key } } : { code: "NOT_FOUND" };
      }

      const match = url.match(
        /\/ratchet\/(identity|prekey-bundle)\/([^/?]+)(\/history)?/,
      );

      if (!match) return { code: "NOT_FOUND" };

      const who = decodeURIComponent(match[2]);
      const entry = h.directory.get(who) as DirectoryEntry | undefined;

      if (!entry) return { code: "NOT_FOUND" };

      if (match[3]) {
        return {
          data: {
            user_id: who,
            entries: entry.history.map((key) => ({
              kem_identity_key: key,
              first_published_at: "2026-09-04T00:00:00Z",
              last_published_at: "2026-09-04T00:00:00Z",
            })),
            history_complete: true,
          },
        };
      }

      return { data: entry.bundle };
    }),
    put: vi.fn(async () => ({ data: { state_version: 1 } })),
    post: vi.fn(async () => ({ data: { state_version: 1 } })),
    delete: vi.fn(async () => ({})),
  },
}));

vi.mock("@/services/account_manager", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get_current_account: vi.fn(async () => ({ user: { id: "user-1" } })),
  get_current_account_id: vi.fn(async () => "user-1"),
}));

import {
  generate_ratchet_keys,
  build_ratchet_envelope,
  derive_conversation_id,
  parse_ratchet_envelope,
  decrypt_ratchet_message,
} from "@/services/crypto/ratchet_manager";
import { clear_sender_identity_authentication_cache } from "@/services/crypto/sender_identity_authentication";
import { array_to_base64, base64_to_array } from "@/services/crypto/base64";
import {
  compute_signed_prekey_id,
  PQ_IDENTITY_KEY_ID,
} from "@/services/crypto/x3dh";
import { AmbiguousRatchetMessageError } from "@/services/crypto/ratchet_decrypt";
import { fetch_from_escrow } from "@/services/crypto/message_escrow";
import { encrypted_set } from "@/services/crypto/encrypted_storage";
import { DoubleRatchet } from "@/services/crypto/double_ratchet";
import { encode_fields } from "@/services/crypto/handshake_encoding";
import {
  check_owner_key_pin,
  owner_key_fingerprint,
} from "@/services/crypto/ratchet_identity_pin";

const SENDER = "davidw@astermail.org";
const RECIPIENT = "hello@astermail.org";
const ONE_TIME_KEY_ID = 424242;

type Keys = NonNullable<Awaited<ReturnType<typeof generate_ratchet_keys>>>;

function make_vault(keys: Keys, identity_key: string): EncryptedVault {
  return {
    identity_key,
    ratchet_identity_key: keys.identity_jwk,
    ratchet_identity_public: keys.identity_public,
    ratchet_signed_prekey: keys.signed_prekey_jwk,
    ratchet_signed_prekey_public: keys.signed_prekey_public,
    ratchet_pq_identity_key: keys.pq_identity_secret,
    ratchet_pq_identity_public: keys.pq_identity_public,
    ratchet_pq_identity_seed: keys.pq_identity_seed,
  } as unknown as EncryptedVault;
}

async function new_one_time_prekey(key_id: number): Promise<string> {
  const keypair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"],
  );
  const jwk = await crypto.subtle.exportKey("jwk", keypair.privateKey);
  const raw = new Uint8Array(
    await crypto.subtle.exportKey("raw", keypair.publicKey),
  );

  h.one_time_secrets.set(key_id, jwk.d!);

  return array_to_base64(raw);
}

async function publish(
  username: string,
  vault: EncryptedVault,
  public_key: string,
) {
  const bundle: Record<string, unknown> = {
    user_id: username,
    kem_identity_key: vault.ratchet_identity_public,
    signed_prekey: vault.ratchet_signed_prekey_public,
    signed_prekey_signature: "",
    one_time_prekey: null,
    pq_prekey: null,
    pq_kem_public_key: vault.ratchet_pq_identity_public,
  };

  h.directory.set(username, {
    bundle,
    history: [vault.ratchet_identity_public as string],
  });
  h.published_keys.set(username, public_key);
}

async function receive(
  envelope_json: string,
  receiver_vault: EncryptedVault,
  message_id: string,
) {
  h.vault = receiver_vault;

  return decrypt_ratchet_message(
    RECIPIENT,
    SENDER,
    parse_ratchet_envelope(envelope_json)!,
    receiver_vault,
    message_id,
  );
}

async function new_owner(email: string) {
  return openpgp.generateKey({
    type: "ecc",
    curve: "curve25519Legacy",
    userIDs: [{ email }],
    format: "armored",
  });
}

function private_scalar(jwk: string): Uint8Array {
  return new Uint8Array(Buffer.from(JSON.parse(jwk).d, "base64url"));
}

function key_id_bytes(key_id: number): Uint8Array {
  const bytes = new Uint8Array(4);

  new DataView(bytes.buffer).setUint32(0, key_id, false);

  return bytes;
}

function fingerprint_bytes(fingerprint: string): Uint8Array {
  return new Uint8Array(Buffer.from(fingerprint, "hex"));
}

interface SentParty {
  vault: EncryptedVault;
  fingerprint: string;
}

async function send_account_bound(
  body: string,
  sender: SentParty,
  receiver: SentParty,
  one_time_public?: string,
) {
  const identity_secret = private_scalar(sender.vault.ratchet_identity_key!);
  const ephemeral_secret = p256.utils.randomSecretKey();
  const ephemeral = p256.getPublicKey(ephemeral_secret, false);
  const sender_identity = base64_to_array(
    sender.vault.ratchet_identity_public!,
  );
  const identity = base64_to_array(receiver.vault.ratchet_identity_public!);
  const signed_prekey = base64_to_array(
    receiver.vault.ratchet_signed_prekey_public!,
  );
  const pq_identity = base64_to_array(
    receiver.vault.ratchet_pq_identity_public!,
  );
  const one_time = one_time_public ? base64_to_array(one_time_public) : null;
  const kem = ml_kem768.encapsulate(pq_identity);
  const agree = (secret: Uint8Array, key: Uint8Array) =>
    p256.getSharedSecret(secret, key, true).slice(1);
  const transcript = encode_fields([
    new TextEncoder().encode("aster/handshake/transcript/v5"),
    Uint8Array.of(5),
    fingerprint_bytes(sender.fingerprint),
    fingerprint_bytes(receiver.fingerprint),
    sender_identity,
    identity,
    signed_prekey,
    ephemeral,
    one_time ? key_id_bytes(ONE_TIME_KEY_ID) : null,
    one_time,
    sha256(pq_identity),
    null,
    null,
    sha256(kem.cipherText),
  ]);
  const shared_secret = hkdf(
    sha256,
    encode_fields([
      agree(identity_secret, signed_prekey),
      agree(ephemeral_secret, identity),
      agree(ephemeral_secret, signed_prekey),
      one_time ? agree(ephemeral_secret, one_time) : null,
      kem.sharedSecret,
      transcript,
    ]),
    new Uint8Array(32),
    new TextEncoder().encode("Aster Mail_PQXDH_identity_v5"),
    32,
  );
  const ratchet = await DoubleRatchet.init_sender(
    shared_secret,
    signed_prekey,
    await derive_conversation_id(SENDER, RECIPIENT),
    sha256(transcript),
  );
  const message = await ratchet.encrypt(body);

  return build_ratchet_envelope(sender.vault.ratchet_identity_public!, {
    [RECIPIENT]: {
      ...message,
      ephemeral_key: array_to_base64(ephemeral),
      pq_ciphertext: array_to_base64(kem.cipherText),
      pq_key_id: PQ_IDENTITY_KEY_ID,
      x3dh_v: 5,
      ifp: sender.fingerprint,
      spk_id: await compute_signed_prekey_id(signed_prekey),
      ...(one_time ? { opk_id: ONE_TIME_KEY_ID } : {}),
    },
  });
}

function with_fingerprint(envelope_json: string, ifp?: string): string {
  const envelope = JSON.parse(envelope_json);

  envelope.recipients[RECIPIENT].ifp = ifp;

  return JSON.stringify(envelope);
}

async function refused(pending: Promise<string | null>) {
  return pending.then(
    (value) => value === null,
    () => true,
  );
}

async function make_party(username: string, email: string) {
  const owner = await new_owner(email);
  const vault = make_vault((await generate_ratchet_keys())!, owner.privateKey);

  await publish(username, vault, owner.publicKey);

  return { vault, fingerprint: await owner_key_fingerprint(owner.publicKey) };
}

describe("first message bound to both accounts", () => {
  let sender: SentParty;
  let receiver: SentParty;

  beforeEach(async () => {
    h.vault = null;
    h.directory.clear();
    h.published_keys.clear();
    h.store.clear();
    h.one_time_secrets.clear();
    h.deleted_one_time_ids.length = 0;
    localStorage.clear();
    clear_sender_identity_authentication_cache();
    sender = await make_party("davidw", SENDER);
    receiver = await make_party("hello", RECIPIENT);
    h.vault = receiver.vault;
  });

  it("opens a message from the account the sender names", async () => {
    const envelope = await send_account_bound("hello", sender, receiver);

    expect(await receive(envelope, receiver.vault, "m1")).toBe("hello");
  });

  it("opens with a one-time prekey and then discards it", async () => {
    const one_time = await new_one_time_prekey(ONE_TIME_KEY_ID);
    const envelope = await send_account_bound(
      "hello",
      sender,
      receiver,
      one_time,
    );

    expect(await receive(envelope, receiver.vault, "m1")).toBe("hello");
    expect(h.deleted_one_time_ids).toEqual([ONE_TIME_KEY_ID]);
  });

  it("refuses a missing, malformed, or different account", async () => {
    const envelope = await send_account_bound("hello", sender, receiver);

    for (const ifp of [
      undefined,
      "",
      "zz",
      sender.fingerprint.toUpperCase(),
      receiver.fingerprint,
    ]) {
      expect(
        await refused(
          receive(with_fingerprint(envelope, ifp), receiver.vault, "m1"),
        ),
      ).toBe(true);
    }

    expect(await receive(envelope, receiver.vault, "m1")).toBe("hello");
  });

  it("refuses an account that differs from the remembered one", async () => {
    const other = await new_owner(SENDER);

    await check_owner_key_pin(SENDER, other.publicKey);

    const envelope = await send_account_bound("hello", sender, receiver);

    expect(await refused(receive(envelope, receiver.vault, "m1"))).toBe(true);
  });

  it("refuses a message made for another recipient account", async () => {
    const envelope = await send_account_bound("hello", sender, {
      ...receiver,
      fingerprint: sender.fingerprint,
    });

    expect(await refused(receive(envelope, receiver.vault, "m1"))).toBe(true);
  });
});

describe("first message that more than one key set accepts", () => {
  const real_decrypt = DoubleRatchet.prototype.decrypt;
  let envelope: string;
  let receiver_vault: EncryptedVault;

  beforeEach(async () => {
    h.vault = null;
    h.directory.clear();
    h.published_keys.clear();
    h.store.clear();
    h.one_time_secrets.clear();
    h.deleted_one_time_ids.length = 0;
    localStorage.clear();
    clear_sender_identity_authentication_cache();
    vi.mocked(fetch_from_escrow).mockClear();
    vi.mocked(encrypted_set).mockClear();

    const sender = await make_party("davidw", SENDER);
    const receiver = await make_party("hello", RECIPIENT);

    envelope = await send_account_bound(
      "hello",
      sender,
      receiver,
      await new_one_time_prekey(ONE_TIME_KEY_ID),
    );
    receiver_vault = {
      ...receiver.vault,
      ratchet_previous_keys: [
        {
          ratchet_identity_key: receiver.vault.ratchet_identity_key,
          ratchet_identity_public: receiver.vault.ratchet_identity_public,
          ratchet_signed_prekey: receiver.vault.ratchet_signed_prekey,
          ratchet_signed_prekey_public:
            receiver.vault.ratchet_signed_prekey_public,
          ratchet_pq_identity_key: receiver.vault.ratchet_pq_identity_key,
          ratchet_pq_identity_public: receiver.vault.ratchet_pq_identity_public,
          ratchet_pq_identity_seed: receiver.vault.ratchet_pq_identity_seed,
        },
      ],
    } as unknown as EncryptedVault;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function second_opening(outcome: (text: string) => string) {
    let calls = 0;

    vi.spyOn(DoubleRatchet.prototype, "decrypt").mockImplementation(
      async function (this: DoubleRatchet, message) {
        const text = await real_decrypt.call(this, message);

        calls += 1;

        return calls === 2 ? outcome(text) : text;
      },
    );

    return () => calls;
  }

  function session_count(): number {
    return [...h.store.keys()].filter((key) => key.startsWith("ratchet_state_"))
      .length;
  }

  function session_writes(): number {
    return vi
      .mocked(encrypted_set)
      .mock.calls.filter(([key]) => key.startsWith("ratchet_state_")).length;
  }

  it("refuses two key sets that open to different text", async () => {
    const calls = second_opening((text) => `${text} with another body`);

    await expect(
      receive(envelope, receiver_vault, "m1"),
    ).rejects.toBeInstanceOf(AmbiguousRatchetMessageError);
    expect(calls()).toBe(2);
    expect(session_count()).toBe(0);
    expect(session_writes()).toBe(0);
    expect(h.deleted_one_time_ids).toEqual([]);
    expect(fetch_from_escrow).not.toHaveBeenCalled();
  });

  it("opens when two key sets agree on the text", async () => {
    const calls = second_opening((text) => text);

    expect(await receive(envelope, receiver_vault, "m1")).toBe("hello");
    expect(calls()).toBe(2);
    expect(session_count()).toBe(1);
    expect(session_writes()).toBe(1);
    expect(h.deleted_one_time_ids).toEqual([ONE_TIME_KEY_ID]);
  });

  it("opens when a later key set can't read the message", async () => {
    const calls = second_opening(() => {
      throw new Error("authentication failed");
    });

    expect(await receive(envelope, receiver_vault, "m1")).toBe("hello");
    expect(calls()).toBe(2);
    expect(session_count()).toBe(1);
    expect(session_writes()).toBe(1);
    expect(h.deleted_one_time_ids).toEqual([ONE_TIME_KEY_ID]);
  });
});
