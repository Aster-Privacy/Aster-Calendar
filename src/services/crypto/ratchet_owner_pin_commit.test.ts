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

import { describe, it, expect, beforeAll, beforeEach, vi } from "vitest";
import * as openpgp from "openpgp";

const h = vi.hoisted(() => ({
  vault: null as unknown,
  bundle: null as unknown,
  owner_key: "",
  store: new Map<string, unknown>(),
  bundle_verification: {
    verdict: "verified" as "verified" | "tampered",
    format: "v2" as "v1" | "v2",
    strict: true,
  },
}));

vi.mock("@/services/crypto/key_manager_pgp", async (import_original) => ({
  ...(await import_original<
    typeof import("@/services/crypto/key_manager_pgp")
  >()),
  verify_ratchet_prekey_bundle_detailed: async () => h.bundle_verification,
}));

vi.mock("@/services/api/keys", async (import_original) => ({
  ...(await import_original<typeof import("@/services/api/keys")>()),
  get_recipient_public_key: async () => ({
    data: { public_key: h.owner_key },
  }),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => h.vault,
  get_passphrase_from_memory: () => null,
  get_passphrase_bytes: () => null,
  get_derived_encryption_key: () => new Uint8Array(32).fill(7),
  has_vault_in_memory: () => h.vault !== null,
}));

vi.mock("@/services/crypto/encrypted_storage", async () => ({
  ...(
    await import("@/tests/fixtures/storage_name_support")
  ).storage_name_support(h.store),
  encrypted_get: vi.fn(async (key: string) =>
    h.store.has(key) ? JSON.parse(JSON.stringify(h.store.get(key))) : null,
  ),
  encrypted_set: vi.fn(async (key: string, value: unknown) => {
    h.store.set(key, JSON.parse(JSON.stringify(value)));
  }),
  encrypted_delete: vi.fn(async (key: string) => {
    h.store.delete(key);
  }),
}));

vi.mock("@/services/crypto/ratchet_plaintext_cache", () => ({
  get_cached_ratchet_plaintext: vi.fn(async () => null),
  get_cached_ratchet_sender_key: vi.fn(async () => null),
  set_cached_ratchet_plaintext: vi.fn(async () => {}),
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: vi.fn(async (url: string) =>
      url.includes("prekey-bundle")
        ? { data: h.bundle }
        : { code: "NOT_FOUND" },
    ),
    put: vi.fn(async () => ({ data: { state_version: 1 } })),
    post: vi.fn(async () => ({ data: { state_version: 1 } })),
    delete: vi.fn(async () => ({})),
  },
}));

import {
  generate_ratchet_keys,
  encrypt_for_ratchet_recipient,
  recipient_post_quantum_status,
} from "@/services/crypto/ratchet_manager";
import {
  check_and_pin_identity,
  check_owner_key_pin,
  flag_recipient_untrusted,
  get_pinned_owner_key_fingerprint,
  is_recipient_flagged_untrusted,
  lookup_identity_pin_record,
  note_owner_key_evidence,
  owner_key_fingerprint,
  trust_recipient_keys,
} from "@/services/crypto/ratchet_identity_pin";
import { mark_account_key_load_settled } from "@/services/crypto/account_key_events";
import { encrypted_get } from "@/services/crypto/encrypted_storage";
import {
  base64_to_array,
  compute_hash,
} from "@/services/crypto/key_manager_core";
import {
  KeyPinUnavailableError,
  RecipientKeyUntrustedError,
} from "@/services/crypto/ratchet_types";
import { clear_sender_identity_authentication_cache } from "@/services/crypto/sender_identity_authentication";
import { clear_ratchet_verification_status } from "@/services/crypto/ratchet_verification_status";
import {
  IDENTITY_PIN_PREFIX,
  OWNER_KEY_PIN_PREFIX,
  RATCHET_STATE_PREFIX,
  SENDER_HISTORY_PREFIX,
  scoped_set,
} from "@/services/crypto/storage_key_names";

const SENDER = "sender@astermail.org";
const RECIPIENT = "recipient@astermail.org";

type Keys = NonNullable<Awaited<ReturnType<typeof generate_ratchet_keys>>>;

function make_vault(keys: Keys): EncryptedVault {
  return {
    identity_key: "",
    ratchet_identity_key: keys.identity_jwk,
    ratchet_identity_public: keys.identity_public,
    ratchet_signed_prekey: keys.signed_prekey_jwk,
    ratchet_signed_prekey_public: keys.signed_prekey_public,
  } as unknown as EncryptedVault;
}

function bundle_for(keys: Keys) {
  return {
    kem_identity_key: keys.identity_public,
    signed_prekey: keys.signed_prekey_public,
    signed_prekey_signature: "",
    one_time_prekey: null,
    pq_prekey: null,
  };
}

async function send_to(recipient: Keys, sender_vault?: EncryptedVault) {
  const vault = sender_vault ?? make_vault((await generate_ratchet_keys())!);

  h.vault = vault;
  h.bundle = bundle_for(recipient);

  return encrypt_for_ratchet_recipient(
    SENDER,
    RECIPIENT,
    "recipient",
    "hello",
    vault,
  );
}

function stored_name(prefix: string): string {
  const names = [...h.store.keys()].filter((name) => name.startsWith(prefix));

  expect(names).toHaveLength(1);

  return names[0];
}

function delete_stored(prefix: string) {
  h.store.delete(stored_name(prefix));
}

function damage_stored(prefix: string) {
  h.store.set(stored_name(prefix), null);
}

describe("owner key pin when starting a session", () => {
  beforeAll(async () => {
    const { publicKey } = await openpgp.generateKey({
      type: "ecc",
      curve: "curve25519Legacy",
      userIDs: [{ email: RECIPIENT }],
      format: "armored",
    });

    h.owner_key = publicKey;
  });

  beforeEach(() => {
    h.store.clear();
    h.bundle_verification = { verdict: "verified", format: "v2", strict: true };
    clear_sender_identity_authentication_cache();
    clear_ratchet_verification_status();
  });

  it("pins the owner key once the first bundle verifies", async () => {
    expect(await send_to((await generate_ratchet_keys())!)).not.toBeNull();
    expect(await get_pinned_owner_key_fingerprint(RECIPIENT)).not.toBeNull();
    expect(await check_owner_key_pin(RECIPIENT, h.owner_key)).toBe("ok");
  });

  it("leaves no owner pin when the first bundle does not verify", async () => {
    h.bundle_verification.verdict = "tampered";

    const sent = await send_to((await generate_ratchet_keys())!).catch(
      () => null,
    );

    expect(sent).toBeNull();
    expect(await get_pinned_owner_key_fingerprint(RECIPIENT)).toBeNull();
  });

  it("keeps a pinned identity when no owner key was pinned with it", async () => {
    const first = (await generate_ratchet_keys())!;
    const second = (await generate_ratchet_keys())!;

    await check_and_pin_identity(RECIPIENT, first.identity_public, true);

    await expect(send_to(second)).rejects.toBeInstanceOf(
      RecipientKeyUntrustedError,
    );
    expect(await get_pinned_owner_key_fingerprint(RECIPIENT)).toBeNull();
  });

  it("follows a new identity signed by the pinned owner key", async () => {
    const first = (await generate_ratchet_keys())!;
    const second = (await generate_ratchet_keys())!;

    await check_owner_key_pin(RECIPIENT, h.owner_key);
    await check_and_pin_identity(RECIPIENT, first.identity_public, true);

    expect(await send_to(second)).not.toBeNull();
  });

  describe("first send to a contact known from received mail", () => {
    let received: Keys;
    let other: Keys;

    beforeEach(async () => {
      received = (await generate_ratchet_keys())!;
      other = (await generate_ratchet_keys())!;
      await scoped_set(
        SENDER_HISTORY_PREFIX,
        null,
        RECIPIENT,
        [received.identity_public],
        {} as CryptoKey,
      );
    });

    it("sends when the published identity matches the received one", async () => {
      expect(await send_to(received)).not.toBeNull();
      expect(await is_recipient_flagged_untrusted(RECIPIENT)).toBe(false);
    });

    it("keeps following an identity the owner key signs after that", async () => {
      await note_owner_key_evidence(
        RECIPIENT,
        received.identity_public,
        await owner_key_fingerprint(h.owner_key),
      );
      expect(await send_to(received)).not.toBeNull();
      expect(await send_to(other)).not.toBeNull();
    });

    it.each([false, true])(
      "asks before a different identity, owner key saved: %s",
      async (owner_saved) => {
        if (owner_saved) await check_owner_key_pin(RECIPIENT, h.owner_key);

        await expect(send_to(other)).rejects.toBeInstanceOf(
          RecipientKeyUntrustedError,
        );
        expect(await lookup_identity_pin_record(RECIPIENT)).toBeNull();
        expect(await is_recipient_flagged_untrusted(RECIPIENT)).toBe(true);
      },
    );

    it("reports a different identity before the send", async () => {
      h.vault = make_vault((await generate_ratchet_keys())!);
      h.bundle = bundle_for(other);

      expect(
        await recipient_post_quantum_status(SENDER, RECIPIENT, "recipient"),
      ).toBe("untrusted");
    });

    it("sends once the different identity is accepted", async () => {
      await send_to(other).catch(() => null);
      await trust_recipient_keys(RECIPIENT, other.identity_public, h.owner_key);

      expect(await send_to(other)).not.toBeNull();
    });

    it("sends to another address of the same account after its keys changed", async () => {
      expect(await send_to(other, make_vault(other))).not.toBeNull();
    });
  });

  describe("saved contact key when reusing a session", () => {
    let recipient: Keys;
    let sender_vault: EncryptedVault;

    beforeEach(async () => {
      recipient = (await generate_ratchet_keys())!;
      sender_vault = make_vault((await generate_ratchet_keys())!);

      const first = await send_to(recipient, sender_vault);

      expect(first?.header.message_number).toBe(0);
    });

    async function save_another_contact_key() {
      const other = (await generate_ratchet_keys())!;

      expect(
        await check_and_pin_identity(RECIPIENT, other.identity_public, true),
      ).toBe("rotated");
    }

    it("reuses the session when the saved key matches", async () => {
      const second = await send_to(recipient, sender_vault);

      expect(second?.header.message_number).toBe(1);
    });

    it("refuses to reuse the session while the contact is marked for review", async () => {
      await flag_recipient_untrusted(RECIPIENT);

      expect(
        await recipient_post_quantum_status(SENDER, RECIPIENT, "recipient"),
      ).toBe("untrusted");
      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        RecipientKeyUntrustedError,
      );
    });

    it("sends again once the marked contact's key is accepted", async () => {
      await flag_recipient_untrusted(RECIPIENT);
      await trust_recipient_keys(
        RECIPIENT,
        recipient.identity_public,
        h.owner_key,
      );

      const second = await send_to(recipient, sender_vault);

      expect(second?.header.message_number).toBe(1);
    });

    it("reuses the session when no key is saved", async () => {
      delete_stored(IDENTITY_PIN_PREFIX);

      const second = await send_to(recipient, sender_vault);

      expect(second?.header.message_number).toBe(1);
    });

    it("starts one new session when the owner signed a key unlike the saved one", async () => {
      await save_another_contact_key();

      const second = await send_to(recipient, sender_vault);
      const third = await send_to(recipient, sender_vault);

      expect(second?.header.message_number).toBe(0);
      expect(third?.header.message_number).toBe(1);
    });

    it("refuses to send when the saved key differs and no owner key is pinned", async () => {
      await save_another_contact_key();
      delete_stored(OWNER_KEY_PIN_PREFIX);

      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        RecipientKeyUntrustedError,
      );
    });

    it("reports an untrusted key when the saved key differs from the session", async () => {
      await save_another_contact_key();
      h.bundle_verification.verdict = "tampered";

      expect(
        await recipient_post_quantum_status(SENDER, RECIPIENT, "recipient"),
      ).toBe("untrusted");
    });

    it("refuses to reuse the session when the saved key cannot be opened", async () => {
      damage_stored(IDENTITY_PIN_PREFIX);

      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        KeyPinUnavailableError,
      );
    });

    it("refuses a new session when the saved key cannot be opened", async () => {
      damage_stored(IDENTITY_PIN_PREFIX);
      delete_stored(RATCHET_STATE_PREFIX);

      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        KeyPinUnavailableError,
      );
    });

    it("sends again once the user accepts the contact's key", async () => {
      damage_stored(IDENTITY_PIN_PREFIX);
      mark_account_key_load_settled(true);

      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        KeyPinUnavailableError,
      );

      await trust_recipient_keys(
        RECIPIENT,
        recipient.identity_public,
        h.owner_key,
      );

      expect(await send_to(recipient, sender_vault)).not.toBeNull();
      expect(await lookup_identity_pin_record(RECIPIENT)).toMatchObject({
        fingerprint: await compute_hash(
          base64_to_array(recipient.identity_public),
        ),
      });
    });

    it("sends under the accepted key after an untrusted key was refused", async () => {
      await save_another_contact_key();
      delete_stored(OWNER_KEY_PIN_PREFIX);
      mark_account_key_load_settled(true);

      await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
        RecipientKeyUntrustedError,
      );
      expect(await is_recipient_flagged_untrusted(RECIPIENT)).toBe(true);

      await trust_recipient_keys(
        RECIPIENT,
        recipient.identity_public,
        h.owner_key,
        bundle_for(recipient),
      );

      const sent = await send_to(recipient, sender_vault);

      expect(sent).not.toBeNull();
      expect(sent?.header.message_number).toBe(1);
      expect(await is_recipient_flagged_untrusted(RECIPIENT)).toBe(false);
      expect(await lookup_identity_pin_record(RECIPIENT)).toMatchObject({
        fingerprint: await compute_hash(
          base64_to_array(recipient.identity_public),
        ),
      });
    });

    it("refuses to send while the saved key cannot be read", async () => {
      const read_stored = vi.mocked(encrypted_get).getMockImplementation()!;

      vi.mocked(encrypted_get).mockImplementation(async (name, storage_key) => {
        if (name.startsWith(IDENTITY_PIN_PREFIX)) {
          throw new Error("storage unavailable");
        }

        return read_stored(name, storage_key);
      });

      try {
        await expect(send_to(recipient, sender_vault)).rejects.toBeInstanceOf(
          KeyPinUnavailableError,
        );
      } finally {
        vi.mocked(encrypted_get).mockImplementation(read_stored);
      }

      const second = await send_to(recipient, sender_vault);

      expect(second?.header.message_number).toBe(1);
    });
  });
});
