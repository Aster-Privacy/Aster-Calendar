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
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as openpgp from "openpgp";

interface PublishedIdentity {
  kem_identity_key: string;
  signed_prekey: string;
  signed_prekey_signature: string;
  pq_kem_public_key: string | null;
  owner_signature?: string | null;
}

const h = vi.hoisted(() => ({
  store: new Map<string, unknown>(),
  key: null as Uint8Array | null,
  identity: null as PublishedIdentity | null,
  scoped: false,
  identity_absent: false,
  owner_key: null as string | null,
  owner_failure: null as { code: string; status?: number } | null,
  lookups_cleared: 0,
  account_id: "acct-1",
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_derived_encryption_key: () => (h.key ? new Uint8Array(h.key) : null),
}));

vi.mock("@/services/crypto/encrypted_storage", async () => ({
  ...(
    await import("@/tests/fixtures/storage_name_support")
  ).storage_name_support(h.store),
  encrypted_get: async (key: string) =>
    h.store.has(key) ? JSON.parse(JSON.stringify(h.store.get(key))) : null,
  encrypted_set: async (key: string, value: unknown) => {
    h.store.set(key, JSON.parse(JSON.stringify(value)));
  },
  encrypted_delete: async (key: string) => {
    h.store.delete(key);
  },
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => h.account_id,
}));

vi.mock("@/services/crypto/address_identity_directory", () => ({
  resolve_recipient_bundle: async () =>
    h.identity && { entry: h.identity, scoped: h.scoped, trust: "account" },
  resolve_recipient_identity: async () => null,
}));

vi.mock("@/services/crypto/ratchet_prekey_bundle", () => ({
  is_address_identity_absent: () => h.identity_absent,
  clear_ratchet_lookup_misses: () => {
    h.lookups_cleared += 1;
  },
}));

vi.mock("@/services/api/keys", () => ({
  get_recipient_public_key: async () =>
    h.owner_key
      ? { data: { public_key: h.owner_key } }
      : {
          error: "lookup failed",
          ...(h.owner_failure ?? { code: "NOT_FOUND", status: 404 }),
        },
}));

vi.mock("@/services/send_queue_recipients", () => ({
  resolve_username_for_key_lookup: async (email: string) => email.split("@")[0],
}));

import {
  review_contact_key,
  set_contact_key_prompt_handler,
  type ContactKeyChange,
} from "@/services/contact_key_trust";
import {
  check_and_pin_identity,
  check_owner_key_pin,
  flag_recipient_untrusted,
  is_recipient_flagged_untrusted,
  lookup_identity_pin_record,
  owner_key_fingerprint,
} from "@/services/crypto/ratchet_identity_pin";
import { address_owner_binding_text } from "@/services/crypto/address_entry_owner_binding";
import { sign_ratchet_prekey_bundle } from "@/services/crypto/key_manager_pgp_signing";
import { mark_account_key_load_settled } from "@/services/crypto/account_key_events";
import { clear_sender_identity_authentication_cache } from "@/services/crypto/sender_identity_authentication";
import {
  IDENTITY_PIN_PREFIX,
  OWNER_KEY_PIN_PREFIX,
  SENDER_HISTORY_PREFIX,
  scoped_storage_name,
} from "@/services/crypto/storage_key_names";

const CONTACT = "alice@astermail.org";
const SAVED_KEY = btoa("identity-key-aaaaaaaaaaaaaaaaaaaaaaaa");
const NEW_KEY = btoa("identity-key-bbbbbbbbbbbbbbbbbbbbbbbb");
const LATER_KEY = btoa("identity-key-cccccccccccccccccccccccc");

function publish_identity(kem_identity_key: string) {
  h.identity = {
    kem_identity_key,
    signed_prekey: "signed-prekey",
    signed_prekey_signature: "signature",
    pq_kem_public_key: null,
  };
}

async function identity_fingerprint(key: string): Promise<string> {
  const bytes = Uint8Array.from(atob(key), (char) => char.charCodeAt(0));
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function make_owner_key(): Promise<string> {
  const { publicKey } = await openpgp.generateKey({
    type: "ecc",
    curve: "curve25519Legacy",
    userIDs: [{ email: CONTACT }],
    format: "armored",
  });

  return publicKey;
}

describe("review_contact_key", () => {
  let saved_owner = "";
  let new_owner = "";
  let shown: ContactKeyChange[] = [];

  beforeAll(async () => {
    saved_owner = await make_owner_key();
    new_owner = await make_owner_key();
  });

  function answer(trust: boolean, before_answer: () => void = () => {}) {
    set_contact_key_prompt_handler(async (change) => {
      shown.push(change);
      before_answer();

      return trust;
    });
  }

  function saved_name(prefix: string): Promise<string> {
    return scoped_storage_name(prefix, "acct-1", CONTACT);
  }

  beforeEach(async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    h.key = new Uint8Array(32).fill(7);
    h.identity_absent = false;
    h.scoped = false;
    h.owner_key = saved_owner;
    h.owner_failure = null;
    h.lookups_cleared = 0;
    shown = [];
    h.account_id = "acct-1";
    mark_account_key_load_settled(true);
    await check_and_pin_identity(CONTACT, SAVED_KEY);
    await check_owner_key_pin(CONTACT, saved_owner);
    await flag_recipient_untrusted(CONTACT);
    publish_identity(NEW_KEY);
  });

  it("trusts the exact keys it showed", async () => {
    h.owner_key = new_owner;
    answer(true);

    expect(await review_contact_key(` ${CONTACT.toUpperCase()} `)).toBe(
      "trusted",
    );
    expect(shown).toEqual([
      {
        email: CONTACT,
        saved_key_unreadable: false,
        removes_saved_key: false,
        fingerprints: [
          {
            prior: await owner_key_fingerprint(saved_owner),
            current: await owner_key_fingerprint(new_owner),
          },
          {
            prior: await identity_fingerprint(SAVED_KEY),
            current: await identity_fingerprint(NEW_KEY),
          },
        ],
        unsigned: true,
      },
    ]);
    expect(await check_and_pin_identity(CONTACT, NEW_KEY)).toBe("ok");
    expect(await check_and_pin_identity(CONTACT, SAVED_KEY)).toBe("drift");
    expect(await check_owner_key_pin(CONTACT, new_owner)).toBe("ok");
    expect(await is_recipient_flagged_untrusted(CONTACT)).toBe(false);
  });

  it("trusts nothing when the identity key changes before the answer", async () => {
    answer(true, () => publish_identity(LATER_KEY));
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(shown).toHaveLength(1);
    expect(h.store).toEqual(before);
  });

  it("trusts nothing when the owner key changes before the answer", async () => {
    answer(true, () => {
      h.owner_key = new_owner;
    });
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(h.store).toEqual(before);
  });

  it("trusts nothing when the account changes before the answer", async () => {
    answer(true, () => {
      h.account_id = "acct-2";
    });
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(h.store).toEqual(before);
  });

  it("changes nothing when the user cancels", async () => {
    answer(false);
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("declined");
    expect(h.store).toEqual(before);
  });

  it("shows no prompt and changes nothing while the vault is locked", async () => {
    answer(true);
    h.key = null;
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(shown).toEqual([]);
    expect(h.store).toEqual(before);
  });

  it("replaces saved entries that cannot be opened", async () => {
    h.store.set(await saved_name(IDENTITY_PIN_PREFIX), null);
    h.store.set(await saved_name(OWNER_KEY_PIN_PREFIX), null);
    answer(true);

    expect(await review_contact_key(CONTACT)).toBe("trusted");
    expect(shown).toEqual([
      {
        email: CONTACT,
        saved_key_unreadable: true,
        removes_saved_key: false,
        fingerprints: [
          { prior: null, current: await owner_key_fingerprint(saved_owner) },
          { prior: null, current: await identity_fingerprint(NEW_KEY) },
        ],
      },
    ]);
    expect(await check_and_pin_identity(CONTACT, NEW_KEY)).toBe("ok");
    expect(await check_owner_key_pin(CONTACT, saved_owner)).toBe("ok");
  });

  it("clears an unopenable identity entry when the contact publishes none", async () => {
    const name = await saved_name(IDENTITY_PIN_PREFIX);

    h.store.set(name, null);
    h.identity = null;
    h.identity_absent = true;
    answer(true);

    expect(await review_contact_key(CONTACT)).toBe("trusted");
    expect(shown[0].fingerprints).toHaveLength(1);
    expect(shown[0].removes_saved_key).toBe(true);
    expect(h.store.has(name)).toBe(false);
  });

  it("keeps an unopenable owner entry unless the user accepts its removal", async () => {
    const name = await saved_name(OWNER_KEY_PIN_PREFIX);

    h.store.set(name, null);
    h.owner_key = null;
    answer(false);

    expect(await review_contact_key(CONTACT)).toBe("declined");
    expect(shown[0].fingerprints).toHaveLength(1);
    expect(shown[0].removes_saved_key).toBe(true);
    expect(h.store.has(name)).toBe(true);
  });

  describe("when the contact has an address entry", () => {
    let account: { publicKey: string; privateKey: string };
    let reset_account: { publicKey: string; privateKey: string };

    beforeAll(async () => {
      const make = () =>
        openpgp.generateKey({
          type: "ecc",
          curve: "curve25519Legacy",
          userIDs: [{ email: CONTACT }],
          format: "armored",
        });

      account = await make();
      reset_account = await make();
    });

    async function make_entry_key(): Promise<string> {
      const pair = await crypto.subtle.generateKey(
        { name: "ECDH", namedCurve: "P-256" },
        true,
        ["deriveBits"],
      );
      const raw = new Uint8Array(
        await crypto.subtle.exportKey("raw", pair.publicKey),
      );

      return btoa(String.fromCharCode(...raw));
    }

    async function publish_entry(identity: string, private_key: string | null) {
      const keys = {
        kem_identity_key: identity,
        signed_prekey: await make_entry_key(),
        pq_kem_public_key: null,
      };
      const signed =
        private_key &&
        (await openpgp.sign({
          message: await openpgp.createCleartextMessage({
            text: address_owner_binding_text(CONTACT, keys),
          }),
          signingKeys: await openpgp.readPrivateKey({
            armoredKey: private_key,
          }),
          format: "armored",
        }));

      h.scoped = true;
      h.identity = {
        ...keys,
        signed_prekey_signature: "signature",
        owner_signature: signed ? btoa(String(signed)) : null,
      };
    }

    let saved_entry_key = "";

    beforeEach(async () => {
      saved_entry_key = await make_entry_key();
      h.store.clear();
      await check_and_pin_identity(CONTACT, saved_entry_key);
      await check_owner_key_pin(CONTACT, account.publicKey);
      h.owner_key = account.publicKey;
    });

    it("says when the known account key did not sign the new key", async () => {
      await publish_entry(await make_entry_key(), null);
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBe(true);
    });

    it("says so when the new key is published without the address mark", async () => {
      await publish_entry(await make_entry_key(), null);
      h.scoped = false;
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBe(true);
    });

    it("says nothing when the known account key signed the new account bundle", async () => {
      const identity = await make_entry_key();
      const locked = await openpgp.encryptKey({
        privateKey: await openpgp.readPrivateKey({
          armoredKey: account.privateKey,
        }),
        passphrase: "passphrase",
      });

      await publish_entry(identity, null);
      h.scoped = false;
      h.identity = {
        ...h.identity!,
        signed_prekey_signature: await sign_ratchet_prekey_bundle(
          locked.armor(),
          "passphrase",
          identity,
          h.identity!.signed_prekey,
        ),
      };
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBeUndefined();
    });

    it("says nothing when the known account key signed the new key", async () => {
      await publish_entry(await make_entry_key(), account.privateKey);
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBeUndefined();
    });

    it("says so and keeps a way through when both keys were reset", async () => {
      await publish_entry(await make_entry_key(), reset_account.privateKey);
      h.owner_key = reset_account.publicKey;
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBe(true);
      expect(await check_owner_key_pin(CONTACT, reset_account.publicKey)).toBe(
        "ok",
      );
    });

    it("says so when only the account key changed", async () => {
      await publish_entry(saved_entry_key, reset_account.privateKey);
      h.owner_key = reset_account.publicKey;
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBe(true);
    });

    it("says nothing when the same key is published without a signature", async () => {
      await publish_entry(saved_entry_key, null);
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBeUndefined();
    });

    it("says nothing when no account key is saved", async () => {
      h.store.clear();
      await check_and_pin_identity(CONTACT, saved_entry_key);
      await publish_entry(await make_entry_key(), null);
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown[0].unsigned).toBeUndefined();
    });

    it("trusts nothing when the signature disappears before the answer", async () => {
      await publish_entry(await make_entry_key(), account.privateKey);
      answer(true, () => {
        h.identity = { ...h.identity!, owner_signature: null };
      });

      expect(await review_contact_key(CONTACT)).toBe("failed");
    });
  });

  describe("when the contact publishes no key", () => {
    beforeEach(() => {
      h.identity = null;
      h.identity_absent = true;
      h.owner_key = null;
    });

    async function make_saved_entries_unopenable() {
      h.store.set(await saved_name(IDENTITY_PIN_PREFIX), null);
      h.store.set(await saved_name(OWNER_KEY_PIN_PREFIX), null);
    }

    it("offers to remove unopenable entries and treats the next key as a first contact", async () => {
      await make_saved_entries_unopenable();
      answer(true);

      expect(await review_contact_key(CONTACT)).toBe("trusted");
      expect(shown).toEqual([
        {
          email: CONTACT,
          saved_key_unreadable: true,
          removes_saved_key: true,
          fingerprints: [],
        },
      ]);
      expect(h.lookups_cleared).toBe(2);
      expect(h.store.has(await saved_name(IDENTITY_PIN_PREFIX))).toBe(false);
      expect(h.store.has(await saved_name(OWNER_KEY_PIN_PREFIX))).toBe(false);
      expect(await check_and_pin_identity(CONTACT, NEW_KEY)).toBe("first");
      expect(await lookup_identity_pin_record(CONTACT)).toMatchObject({
        address_rooted: false,
        rotated: false,
      });
    });

    it("removes nothing when the user cancels", async () => {
      await make_saved_entries_unopenable();
      answer(false);
      const before = new Map(h.store);

      expect(await review_contact_key(CONTACT)).toBe("declined");
      expect(h.store).toEqual(before);
    });

    it("removes nothing when a key appears before the answer", async () => {
      await make_saved_entries_unopenable();
      answer(true, () => publish_identity(NEW_KEY));
      const before = new Map(h.store);

      expect(await review_contact_key(CONTACT)).toBe("failed");
      expect(h.store).toEqual(before);
    });

    it.each([
      ["times out", { code: "TIMEOUT" }],
      ["returns a server error", { code: "SERVER_ERROR", status: 503 }],
    ])("offers no removal when the owner key lookup %s", async (_, failure) => {
      await make_saved_entries_unopenable();
      h.owner_failure = failure;
      answer(true);
      const before = new Map(h.store);

      expect(await review_contact_key(CONTACT)).toBe("failed");
      expect(shown).toEqual([]);
      expect(h.store).toEqual(before);
    });

    it("offers no removal when the identity lookup fails", async () => {
      await make_saved_entries_unopenable();
      h.identity_absent = false;
      answer(true);
      const before = new Map(h.store);

      expect(await review_contact_key(CONTACT)).toBe("failed");
      expect(shown).toEqual([]);
      expect(h.store).toEqual(before);
    });

    it("offers no removal of entries that can be opened", async () => {
      answer(true);
      const before = new Map(h.store);

      expect(await review_contact_key(CONTACT)).toBe("failed");
      expect(shown).toEqual([]);
      expect(h.store).toEqual(before);
    });
  });

  it("says when a contact known from mail publishes only an account key", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    h.store.set(await saved_name(SENDER_HISTORY_PREFIX), [SAVED_KEY]);
    h.identity = null;
    h.identity_absent = true;
    answer(true);

    expect(await review_contact_key(CONTACT)).toBe("trusted");
    expect(shown[0].account_only).toBe(true);
  });

  it("shows no prompt when the key lookup fails", async () => {
    h.identity = null;
    answer(true);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(shown).toEqual([]);
  });

  it("trusts nothing without a prompt", async () => {
    set_contact_key_prompt_handler(null);
    const before = new Map(h.store);

    expect(await review_contact_key(CONTACT)).toBe("failed");
    expect(h.store).toEqual(before);
  });
});
