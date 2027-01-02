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

const h = vi.hoisted(() => ({
  vault: null as unknown,
  bundle: null as unknown,
  owner_key: "",
  lane_fails: false,
  lookup_fails: false,
  store: new Map<string, unknown>(),
  sent: [] as Record<string, unknown>[],
  broken: "",
}));

const PASSPHRASE = "test passphrase";

vi.mock("@/services/api/keys", async (import_original) => ({
  ...(await import_original<typeof import("@/services/api/keys")>()),
  get_recipient_public_key: async () =>
    h.owner_key
      ? { data: { internal: true, public_key: h.owner_key } }
      : { code: "NOT_FOUND", error: "not found" },
}));

vi.mock("@/services/api/send", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  send_simple_email: vi.fn(async (request: Record<string, unknown>) => {
    h.sent.push(request);

    return { data: { success: true } };
  }),
}));

vi.mock("@/services/send_queue_envelope", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  create_sent_envelope: vi.fn(async () => ({
    encrypted_envelope: "envelope",
    envelope_nonce: "nonce",
    folder_token: "folder",
    encrypted_metadata: "metadata",
    metadata_nonce: "nonce",
  })),
}));

vi.mock("@/services/crypto/ratchet_recovery_lane", async (import_original) => {
  const real =
    await import_original<
      typeof import("@/services/crypto/ratchet_recovery_lane")
    >();

  return {
    ...real,
    seal_recovery_lane: async (
      ...parts: Parameters<typeof real.seal_recovery_lane>
    ) => {
      if (h.lane_fails) throw new Error("lane failed");

      return real.seal_recovery_lane(...parts);
    },
  };
});

vi.mock("@/services/account_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_current_account_id: vi.fn(async () => "user-1"),
  get_current_account: vi.fn(async () => ({
    user: { id: "user-1", username: "sender", email: "sender@astermail.org" },
  })),
}));

vi.mock("@/services/crypto/ensure_ratchet_keys", () => ({
  ensure_ratchet_keys: vi.fn(async () => {}),
}));

vi.mock("@/services/crypto/memory_key_store", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_vault_from_memory: () => h.vault,
  get_passphrase_from_memory: () => PASSPHRASE,
  get_passphrase_bytes: () => new TextEncoder().encode(PASSPHRASE),
  get_derived_encryption_key: () => new Uint8Array(32).fill(7),
  has_vault_in_memory: () => h.vault !== null,
  has_passphrase_in_memory: () => true,
}));

vi.mock("@/services/crypto/encrypted_storage", async () => ({
  ...(
    await import("@/tests/fixtures/storage_name_support")
  ).storage_name_support(h.store),
  encrypted_get: vi.fn(async (key: string) => {
    if (h.broken && key.startsWith(h.broken)) throw new Error("unreadable");

    return h.store.has(key)
      ? JSON.parse(JSON.stringify(h.store.get(key)))
      : null;
  }),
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
    get: vi.fn(async (url: string) => {
      if (h.lookup_fails) return { error: "failed", status: 503 };

      return (url.includes("prekey-bundle") || url.includes("/identity/")) &&
        h.bundle
        ? { data: h.bundle }
        : { code: "NOT_FOUND", status: 404 };
    }),
    put: vi.fn(async () => ({ data: { state_version: 1 } })),
    post: vi.fn(async () => ({ data: { state_version: 1 } })),
    delete: vi.fn(async () => ({})),
  },
}));

import {
  review_contact_key,
  set_contact_key_prompt_handler,
} from "./contact_key_trust";
import { generate_ratchet_keys } from "./crypto/ratchet_manager";
import { clear_ratchet_lookup_misses } from "./crypto/ratchet_prekey_bundle";
import {
  check_and_pin_identity,
  check_owner_key_pin,
  is_owner_key_awaiting_review,
  is_owner_key_held,
  is_recipient_flagged_untrusted,
  lookup_identity_pin_record,
  lookup_owner_key_pin,
  note_owner_key_evidence,
  owner_key_fingerprint,
} from "./crypto/ratchet_identity_pin";
import {
  sign_cleartext,
  sign_ratchet_prekey_bundle,
} from "./crypto/key_manager_pgp_signing";
import { address_owner_binding_text } from "./crypto/address_entry_owner_binding";
import {
  sign_address_entry,
  type SignedAddressEntry,
} from "./crypto/address_identity_entry";
import { decrypt_message } from "./crypto/key_manager";
import { clear_ratchet_verification_status } from "./crypto/ratchet_verification_status";
import {
  clear_sender_identity_authentication_cache,
  read_identity_history,
} from "./crypto/sender_identity_authentication";
import {
  OWNER_KEY_PIN_PREFIX,
  RATCHET_STATE_PREFIX,
  OWNER_KEY_EVIDENCE_PREFIX,
  SENDER_HISTORY_PREFIX,
  scoped_set,
} from "./crypto/storage_key_names";
import {
  encrypt_attachments_with_private_bcc,
  encrypt_with_private_bcc,
} from "./send_private_bcc";
import { execute_send } from "./send_queue_execute";
import {
  clear_own_addresses,
  find_own_recipients,
  set_own_addresses,
} from "./calendar/own_addresses";
import {
  classify_recipients,
  clear_recipient_classification_cache,
} from "./recipient_classification";
import {
  find_first_contacts,
  take_waiting_file_key,
} from "./send_queue_recipients";

import { get_active_translations } from "@/lib/i18n/translations";

const SENDER = "sender@astermail.org";
const GUEST = "guest@astermail.org";

type Keys = NonNullable<Awaited<ReturnType<typeof generate_ratchet_keys>>>;

let sender_vault: unknown;
let guest_keys: Keys;
let account_key: string;
let account: Awaited<ReturnType<typeof make_account_key>>;
let other_account: Awaited<ReturnType<typeof make_account_key>>;
let later_keys: Keys;

async function make_account_key(email: string) {
  return openpgp.generateKey({
    type: "ecc",
    curve: "curve25519Legacy",
    userIDs: [{ email }],
    passphrase: PASSPHRASE,
    format: "armored",
  });
}

async function send(with_attachment: boolean) {
  const recipients = { to: [GUEST] };
  const sealed = await encrypt_with_private_bcc(
    "body",
    recipients,
    SENDER,
    true,
  );
  const files = with_attachment
    ? await encrypt_attachments_with_private_bcc(
        [
          {
            id: "1",
            name: "invite.ics",
            size: "3 B",
            size_bytes: 3,
            mime_type: "text/calendar",
            data: new Uint8Array([1, 2, 3]).buffer,
          },
        ],
        recipients,
        true,
      )
    : [];

  return { sealed, files };
}

beforeAll(async () => {
  const own = (await generate_ratchet_keys())!;

  sender_vault = {
    identity_key: (await make_account_key(SENDER)).privateKey,
    ratchet_identity_key: own.identity_jwk,
    ratchet_identity_public: own.identity_public,
    ratchet_signed_prekey: own.signed_prekey_jwk,
    ratchet_signed_prekey_public: own.signed_prekey_public,
    ratchet_pq_identity_key: own.pq_identity_secret,
    ratchet_pq_identity_public: own.pq_identity_public,
  };
  guest_keys = (await generate_ratchet_keys())!;
  later_keys = (await generate_ratchet_keys())!;
  account = await make_account_key(GUEST);
  other_account = await make_account_key(GUEST);
  account_key = account.publicKey;
}, 30000);

beforeEach(async () => {
  h.vault = sender_vault;
  h.bundle = null;
  h.lane_fails = false;
  h.lookup_fails = false;
  h.broken = "";
  h.sent = [];
  h.owner_key = account_key;
  h.store.clear();
  clear_ratchet_lookup_misses();
  clear_sender_identity_authentication_cache();
  clear_ratchet_verification_status();
  set_contact_key_prompt_handler(null);
  await scoped_set(
    SENDER_HISTORY_PREFIX,
    "user-1",
    GUEST,
    [guest_keys.identity_public],
    {} as CryptoKey,
  );
  expect(await read_identity_history(GUEST)).toEqual([
    guest_keys.identity_public,
  ]);
});

describe.each([
  ["without a file", false],
  ["with a file", true],
])("a first message %s to a guest known only from mail", (_name, file) => {
  const refused = get_active_translations().errors.recipient_key_untrusted;

  it("keeps waiting after a send that couldn't use unsigned keys", async () => {
    h.bundle = {
      kem_identity_key: guest_keys.identity_public,
      signed_prekey: guest_keys.signed_prekey_public,
      signed_prekey_signature: btoa("unsigned"),
      one_time_prekey: null,
      pq_prekey: null,
      pq_kem_public_key: guest_keys.pq_identity_public,
    };
    await expect(send(file)).rejects.toThrow(refused);
    await expect(send(file)).rejects.toThrow(refused);

    h.bundle = null;
    clear_ratchet_lookup_misses();
    await expect(send(file)).rejects.toThrow(refused);
    expect(await lookup_identity_pin_record(GUEST)).toBeNull();
    expect(await lookup_owner_key_pin(GUEST)).toBeNull();
  });

  it("goes out after the review, and so does the next one", async () => {
    await expect(send(file)).rejects.toThrow(refused);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    expect(prompt).toHaveBeenCalledWith(
      expect.objectContaining({ account_only: true }),
    );

    for (let turn = 0; turn < 2; turn += 1) {
      const { sealed, files } = await send(file);

      expect(sealed.encrypted_body).toContain("BEGIN PGP MESSAGE");
      expect(files).toHaveLength(file ? 1 : 0);
    }
  });
});

describe("a guest that is one of your own addresses", () => {
  const ALIAS = "work@aster.cx";
  const CUSTOM = "me.too@own.example";
  const own_key = () => (sender_vault as { identity_key: string }).identity_key;
  const open = (sealed: string) =>
    decrypt_message(sealed, own_key(), PASSPHRASE);

  function seal_own(to: string[], from: string) {
    return encrypt_with_private_bcc("body", { to }, from, true);
  }

  function seal_own_file(to: string[], from: string) {
    return encrypt_attachments_with_private_bcc(
      [
        {
          id: "1",
          name: "invite.ics",
          size: "3 B",
          size_bytes: 3,
          mime_type: "text/calendar",
          data: new Uint8Array([1, 2, 3]).buffer,
        },
      ],
      { to },
      true,
      false,
      from,
      new Set(to),
    );
  }

  beforeEach(() => {
    h.owner_key = other_account.publicKey;
    h.bundle = {
      kem_identity_key: guest_keys.identity_public,
      signed_prekey: guest_keys.signed_prekey_public,
      signed_prekey_signature: btoa("unsigned"),
      one_time_prekey: null,
      pq_prekey: null,
      pq_kem_public_key: guest_keys.pq_identity_public,
    };
    set_own_addresses([SENDER, ALIAS, CUSTOM]);

    return () => {
      clear_own_addresses();
      clear_recipient_classification_cache();
    };
  });

  it.each([
    ["your main address", SENDER, SENDER],
    ["a tagged form", "Sen.der+team@astermail.org", SENDER],
    ["an alias", ALIAS, SENDER],
    ["your main address from an alias", SENDER, ALIAS],
  ])("uses the key on this device for %s", async (_name, to, from) => {
    const sealed = await seal_own([to], from);

    expect(await open(sealed.encrypted_body)).toBe("body");

    const [file] = await seal_own_file([to], from);
    const copy = atob(file.recipient_encrypted_meta!);

    expect(JSON.parse(await open(copy)).filename).toBe("invite.ics");
    await expect(
      decrypt_message(copy, other_account.privateKey, PASSPHRASE),
    ).rejects.toThrow();
  });

  it("sends nothing when that key can't be loaded", async () => {
    h.vault = null;
    await expect(seal_own([ALIAS], SENDER)).rejects.toThrow();
    await expect(seal_own_file([ALIAS], SENDER)).rejects.toThrow();
  });

  it("keeps a separate copy beside another guest", async () => {
    h.bundle = null;
    h.store.clear();
    clear_sender_identity_authentication_cache();

    const sealed = await seal_own([GUEST, ALIAS], SENDER);

    expect(Object.keys(sealed.recipient_bodies ?? {})).toEqual([ALIAS]);
    expect(await open(sealed.recipient_bodies![ALIAS])).toBe("body");
    expect(
      await decrypt_message(
        sealed.encrypted_body,
        other_account.privateKey,
        PASSPHRASE,
      ),
    ).toBe("body");
  });

  it("uses the other person's key for an address on your domain", async () => {
    const member = "bob@shared.example";

    set_own_addresses([SENDER], ["shared.example"]);
    await classify_recipients([member]);
    h.bundle = null;
    h.store.clear();
    clear_sender_identity_authentication_cache();

    const sealed = await seal_own([member, SENDER], SENDER);

    expect(
      await decrypt_message(
        sealed.encrypted_body,
        other_account.privateKey,
        PASSPHRASE,
      ),
    ).toBe("body");
    expect(Object.keys(sealed.recipient_bodies ?? {})).toEqual([SENDER]);

    const [file] = await seal_own_file([member], SENDER);

    expect(
      JSON.parse(
        await decrypt_message(
          atob(file.recipient_encrypted_meta!),
          other_account.privateKey,
          PASSPHRASE,
        ),
      ).filename,
    ).toBe("invite.ics");
  });

  it("gives a copy only to listed people when everyone is hidden", async () => {
    h.bundle = null;
    h.store.clear();
    clear_sender_identity_authentication_cache();

    const sealed = await encrypt_with_private_bcc(
      "body",
      { to: [], bcc: [GUEST] },
      SENDER,
      true,
    );

    expect(await open(sealed.encrypted_body)).toBe("body");
    expect(Object.keys(sealed.recipient_bodies ?? {})).toEqual([GUEST]);
  });

  it("doesn't count a look-alike as yours", async () => {
    expect([
      ...(await find_own_recipients(
        [
          "sender@aster.cx",
          "works@aster.cx",
          "metoo@own.example",
          "me.too+a@own.example",
        ],
        SENDER,
      )),
    ]).toEqual(["me.too+a@own.example"]);
  });
});

describe("an account key first seen after mail from the guest", () => {
  const { errors } = get_active_translations();
  const refused = errors.recipient_key_untrusted;
  const unconfirmed = errors.recipient_key_unconfirmed;
  const file = {
    id: "1",
    name: "invite.ics",
    size: "3 B",
    size_bytes: 3,
    mime_type: "text/calendar",
    data: new Uint8Array([1, 2, 3]).buffer,
  };

  async function publish(
    signer: typeof account,
    keys: Keys = guest_keys,
    signature?: string,
  ): Promise<void> {
    clear_ratchet_lookup_misses();
    h.owner_key = signer.publicKey;
    h.bundle = {
      kem_identity_key: keys.identity_public,
      signed_prekey: keys.signed_prekey_public,
      signed_prekey_signature:
        signature ??
        (await sign_ratchet_prekey_bundle(
          signer.privateKey,
          PASSPHRASE,
          keys.identity_public,
          keys.signed_prekey_public,
          keys.pq_identity_public,
        )),
      one_time_prekey: null,
      pq_prekey: null,
      pq_kem_public_key: keys.pq_identity_public,
      x3dh_max_version: 3,
    };
  }

  function forget_session(): void {
    for (const name of [...h.store.keys()]) {
      if (name.includes("ratchet_state_")) h.store.delete(name);
    }
  }

  async function name_account(
    signer: typeof account,
    change = (value: string) => value,
  ): Promise<void> {
    await note_owner_key_evidence(
      GUEST,
      guest_keys.identity_public,
      change(await owner_key_fingerprint(signer.publicKey)),
    );
  }

  async function seal_file(first_contacts?: ReadonlySet<string>) {
    const [sealed] = await encrypt_attachments_with_private_bcc(
      [file],
      { to: [GUEST] },
      true,
      false,
      SENDER,
      first_contacts,
    );

    return sealed;
  }

  async function expect_full_copy(
    sealed: Awaited<ReturnType<typeof seal_file>>,
    reader: typeof account,
  ): Promise<void> {
    const copy = JSON.parse(
      await read_copy(sealed.recipient_encrypted_meta!, reader),
    );

    expect(copy.filename).toBe("invite.ics");
    expect(copy.session_key).not.toBe("");
    expect(sealed).not.toHaveProperty("recipient_metas");
  }

  function read_copy(copy: string, reader: typeof account): Promise<string> {
    return decrypt_message(atob(copy), reader.privateKey, PASSPHRASE);
  }

  it("is reviewed before a later key it signed is used", async () => {
    await publish(other_account);
    await send(false);
    forget_session();
    await publish(other_account, later_keys);
    await expect(send(false)).rejects.toThrow(refused);
    await expect(send(true)).rejects.toThrow(refused);

    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    expect((await send(false)).sealed.encrypted_body).toContain(
      "double_ratchet",
    );
  });

  it("is reviewed exactly once when no message named it", async () => {
    const ask = vi.fn(async () => true);

    set_contact_key_prompt_handler(ask);
    await publish(other_account);
    await send(false);
    forget_session();
    await publish(other_account, later_keys);
    await expect(send(false)).rejects.toThrow(refused);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    for (const with_file of [false, true, false]) {
      forget_session();
      expect((await send(with_file)).sealed.encrypted_body).toContain(
        "double_ratchet",
      );
    }
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["before the first send", true],
    ["after the first send", false],
  ])("is followed when a message named it %s", async (_name, early) => {
    const upper = (value: string) => value.toUpperCase();

    if (early) await name_account(account, upper);
    await publish(account);
    await send(false);
    if (!early) await name_account(account, upper);
    forget_session();
    await publish(account, later_keys);
    expect((await send(false)).sealed.encrypted_body).toContain(
      "double_ratchet",
    );
  });

  it("is reviewed first when a message named another key", async () => {
    await name_account(account);
    await publish(other_account);
    await expect(send(false)).rejects.toThrow(refused);
    expect(await lookup_owner_key_pin(GUEST)).toBeNull();
  });

  it("isn't questioned after both of the guest's keys changed", async () => {
    const first = Date.now() - 60_000;

    vi.useFakeTimers({ toFake: ["Date"], now: first });
    try {
      await name_account(other_account);
    } finally {
      vi.useRealTimers();
    }
    await note_owner_key_evidence(
      GUEST,
      later_keys.identity_public,
      await owner_key_fingerprint(account.publicKey),
    );
    await scoped_set(
      SENDER_HISTORY_PREFIX,
      "user-1",
      GUEST,
      [guest_keys.identity_public, later_keys.identity_public],
      {} as CryptoKey,
    );
    clear_sender_identity_authentication_cache();
    expect(await check_owner_key_pin(GUEST, account.publicKey, false)).toBe(
      "first",
    );
    expect(
      await check_owner_key_pin(GUEST, other_account.publicKey, false),
    ).toBe("changed");
  });

  it("is followed for a guest who never wrote", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    await publish(account);
    await send(false);
    forget_session();
    await publish(account, later_keys);
    expect((await send(false)).sealed.encrypted_body).toContain(
      "double_ratchet",
    );
  });

  it("needs one review when the published keys stop verifying", async () => {
    await publish(other_account);
    await send(false);
    forget_session();
    await publish(other_account, guest_keys, btoa("unsigned"));
    await expect(send(false)).rejects.toThrow(refused);
    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    await expect(send(false)).resolves.toBeDefined();
    await expect(send(true)).resolves.toBeDefined();
  });

  it.each([
    [
      "have a damaged post-quantum key",
      async () => {
        const damaged = btoa("short");

        h.bundle = {
          ...(h.bundle as object),
          pq_kem_public_key: damaged,
          signed_prekey_signature: await sign_ratchet_prekey_bundle(
            other_account.privateKey,
            PASSPHRASE,
            guest_keys.identity_public,
            guest_keys.signed_prekey_public,
            damaged,
          ),
        };
      },
    ],
    [
      "can't seal the recovery copy",
      async () => {
        h.lane_fails = true;
      },
    ],
    [
      "are missing",
      async () => {
        h.bundle = null;
      },
    ],
  ])("isn't used when the published keys %s", async (_name, serve) => {
    await publish(other_account);
    await send(false);
    await serve();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      forget_session();
      clear_ratchet_lookup_misses();
      await expect(send(attempt === 2)).rejects.toThrow();
    }
  });

  it("isn't questioned or used while the lookup fails", async () => {
    await publish(other_account);
    await send(false);
    forget_session();
    h.bundle = null;
    h.lookup_fails = true;
    clear_ratchet_lookup_misses();
    await expect(send(false)).rejects.toThrow();
    h.lookup_fails = false;
    await publish(other_account);
    await expect(send(false)).resolves.toBeDefined();
  });

  it("needs one review when the guest no longer publishes keys", async () => {
    await publish(other_account);
    await send(false);
    forget_session();
    h.bundle = null;
    clear_ratchet_lookup_misses();
    await expect(send(false)).rejects.toThrow(refused);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    for (let attempt = 0; attempt < 2; attempt += 1) {
      forget_session();
      clear_ratchet_lookup_misses();
      await expect(send(attempt === 1)).resolves.toBeDefined();
    }
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  async function save_guest_without_account_key(): Promise<void> {
    await check_and_pin_identity(
      GUEST,
      guest_keys.identity_public,
      true,
      false,
      null,
      false,
    );
  }

  async function reach(signer: typeof account, version: number) {
    await publish(signer);
    h.bundle = { ...(h.bundle as object), x3dh_max_version: version };
    await send(false);
  }

  async function expect_one_review(
    seal: () => Promise<Awaited<ReturnType<typeof seal_file>>>,
    signer: typeof account,
  ): Promise<void> {
    await expect(seal()).rejects.toThrow(unconfirmed);
    expect(take_waiting_file_key(GUEST)).toBe(true);
    expect(await is_recipient_flagged_untrusted(GUEST)).toBe(false);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    expect(prompt).toHaveBeenCalledWith(
      expect.objectContaining({ unconfirmed: true, first_files: true }),
    );
    for (let turn = 0; turn < 3; turn += 1) {
      await expect_full_copy(await seal_file(), signer);
    }
    expect(prompt).toHaveBeenCalledTimes(1);
  }

  describe.each([2, 3])("with a file at %i", (version) => {
    it.each([
      ["before any reply", false],
      ["after a text reply", true],
    ])("is reviewed once %s", async (_name, text_first) => {
      await publish(other_account);
      h.bundle = { ...(h.bundle as object), x3dh_max_version: version };
      if (text_first) await send(false);
      await expect_one_review(
        async () => seal_file(await find_first_contacts([GUEST])),
        other_account,
      );
    });

    it("is reviewed once when text goes out just before it", async () => {
      const first_contacts = await find_first_contacts([GUEST]);

      await reach(other_account, version);
      await expect_one_review(() => seal_file(first_contacts), other_account);
    });

    it("isn't questioned after a message proved it", async () => {
      await name_account(account);
      await publish(account);
      h.bundle = { ...(h.bundle as object), x3dh_max_version: version };
      for (let turn = 0; turn < 3; turn += 1) {
        await expect_full_copy(
          await seal_file(await find_first_contacts([GUEST])),
          account,
        );
        await send(false);
      }
    });
  });

  it("isn't questioned once a later message proves it", async () => {
    await reach(account, 3);
    await expect(seal_file()).rejects.toThrow(unconfirmed);
    await name_account(account);
    await expect_full_copy(await seal_file(), account);
  });

  it("keeps sending text while a file waits for the review", async () => {
    await reach(account, 3);
    await expect(seal_file()).rejects.toThrow(unconfirmed);
    expect((await send(false)).sealed.encrypted_body).toContain(
      "double_ratchet",
    );
  });

  it("isn't used for text when a new address guest's keys go missing", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    await publish_entry();
    await send(false);
    expect(await lookup_owner_key_pin(GUEST)).not.toBeNull();
    forget_session();
    h.bundle = null;
    clear_ratchet_lookup_misses();
    await expect(send(false)).rejects.toThrow(refused);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    for (let turn = 0; turn < 2; turn += 1) {
      clear_ratchet_lookup_misses();
      expect((await send(false)).sealed.encrypted_body).toContain(
        "BEGIN PGP MESSAGE",
      );
    }
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("is reviewed with a file when a message names another key", async () => {
    await reach(other_account, 3);
    await name_account(account);
    await expect(seal_file()).rejects.toThrow(unconfirmed);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    await expect_full_copy(await seal_file(), other_account);
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  async function expect_review_for_each_named_key(): Promise<void> {
    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    for (const [index, named] of ["ab", "cd"].entries()) {
      await name_account(account, () => named.repeat(20));
      await expect(seal_file()).rejects.toThrow(unconfirmed);
      expect((await send(false)).sealed.encrypted_body).toContain(
        "double_ratchet",
      );
      expect(await review_contact_key(GUEST)).toBe("trusted");
      for (let turn = 0; turn < 2; turn += 1) {
        await expect_full_copy(await seal_file(), account);
        await send(false);
      }
      expect(prompt).toHaveBeenCalledTimes(index + 1);
    }
    await check_owner_key_pin(GUEST, account.publicKey, true, true);
    await expect_full_copy(await seal_file(), account);
  }

  async function save_history(identities: string[]): Promise<void> {
    await scoped_set(
      SENDER_HISTORY_PREFIX,
      "user-1",
      GUEST,
      identities,
      {} as CryptoKey,
    );
    clear_sender_identity_authentication_cache();
  }

  it("is reviewed for each other key a message names after a first text saved it", async () => {
    await save_history([]);
    await reach(account, 3);
    await expect_full_copy(await seal_file(), account);
    await save_history([guest_keys.identity_public]);
    await expect_review_for_each_named_key();
  });

  async function save_earlier_key(): Promise<void> {
    await save_guest_without_account_key();
    await scoped_set(
      OWNER_KEY_PIN_PREFIX,
      "user-1",
      GUEST,
      {
        fingerprint: await owner_key_fingerprint(account.publicKey),
        pinned_at: Date.now(),
      },
      {} as CryptoKey,
    );
    await publish(account);
  }

  it("keeps the file review when the account key isn't published", async () => {
    await save_earlier_key();
    forget_session();
    await publish(account, later_keys);
    h.owner_key = "";
    await note_owner_key_evidence(
      GUEST,
      later_keys.identity_public,
      "ab".repeat(20),
    );

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    expect(prompt.mock.calls).toEqual([
      [
        expect.objectContaining({
          fingerprints: [
            expect.objectContaining({ current: expect.any(String) }),
          ],
        }),
      ],
    ]);
    expect(await is_owner_key_awaiting_review(GUEST)).toBe(true);
  });

  it("keeps its review when it is checked again", async () => {
    await save_earlier_key();
    await name_account(other_account);
    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    await check_owner_key_pin(GUEST, account.publicKey, true, true);
    await expect_full_copy(await seal_file(), account);
  });

  it.each([SENDER_HISTORY_PREFIX, OWNER_KEY_EVIDENCE_PREFIX])(
    "gets no file on an earlier key while %s can't be read",
    async (prefix) => {
      await save_earlier_key();
      await expect_full_copy(await seal_file(), account);
      clear_sender_identity_authentication_cache();
      h.broken = prefix;
      await expect(seal_file()).rejects.toThrow(errors.key_trust_check_failed);
    },
  );

  it("is reviewed for each other key a message names after an earlier release saved it", async () => {
    await save_earlier_key();
    await expect_full_copy(await seal_file(), account);
    await expect_review_for_each_named_key();
  });

  it.each([SENDER_HISTORY_PREFIX, OWNER_KEY_EVIDENCE_PREFIX])(
    "gets no file while %s can't be read",
    async (prefix) => {
      await publish(account);
      clear_sender_identity_authentication_cache();
      await name_account(account);
      h.broken = prefix;

      const first_contacts = await find_first_contacts([GUEST]);

      expect([...first_contacts]).toEqual([]);
      for (const before_send of [first_contacts, new Set([GUEST])]) {
        await expect(seal_file(before_send)).rejects.toThrow(
          errors.key_trust_check_failed,
        );
      }
      expect(await lookup_owner_key_pin(GUEST)).toBeNull();
    },
  );

  it("is reviewed when a later message names another key before any reply", async () => {
    await publish(other_account);
    await name_account(account);
    await expect(seal_file()).rejects.toThrow(refused);
  });

  it("gets no file on a held key while message proofs can't be read", async () => {
    await reach(other_account, 3);
    await name_account(account);
    h.broken = OWNER_KEY_EVIDENCE_PREFIX;
    await expect(seal_file()).rejects.toThrow(errors.key_trust_check_failed);
  });

  it("is reviewed at the first file when a saved guest's text saved it", async () => {
    await save_guest_without_account_key();
    await publish(account);
    await send(false);
    for (let turn = 0; turn < 2; turn += 1) {
      await expect(
        seal_file(await find_first_contacts([GUEST])),
      ).rejects.toThrow(unconfirmed);
    }

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    await expect_full_copy(await seal_file(), account);
    await expect_full_copy(await seal_file(), account);
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("keeps a proven guest's own copy below 3", async () => {
    await name_account(account);
    await reach(account, 2);
    await expect_full_copy(await seal_file(), account);
  });

  it("stays unproven after it is checked again", async () => {
    await publish(other_account);
    await send(false);
    await check_owner_key_pin(GUEST, other_account.publicKey, true, true);
    forget_session();
    await publish(other_account, later_keys);
    await expect(send(false)).rejects.toThrow(refused);
  });

  function guest_entry(): SignedAddressEntry {
    const vault = {
      identity_key: account.privateKey,
      ratchet_identity_key: guest_keys.identity_jwk,
      ratchet_identity_public: guest_keys.identity_public,
      ratchet_signed_prekey: guest_keys.signed_prekey_jwk,
      ratchet_signed_prekey_public: guest_keys.signed_prekey_public,
      ratchet_pq_identity_key: guest_keys.pq_identity_secret,
      ratchet_pq_identity_public: guest_keys.pq_identity_public,
    } as Parameters<typeof sign_address_entry>[0];

    return sign_address_entry(vault, GUEST)!;
  }

  async function publish_entry(): Promise<void> {
    const entry = guest_entry();

    clear_ratchet_lookup_misses();
    h.owner_key = account.publicKey;
    h.bundle = {
      ...entry,
      one_time_prekey: null,
      pq_prekey: null,
      x3dh_max_version: 3,
      address_scoped: true,
      owner_signature: await sign_cleartext(
        account.privateKey,
        PASSPHRASE,
        address_owner_binding_text(entry.address, entry),
      ),
    };
  }

  async function save_from_address_entry(): Promise<void> {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    await check_and_pin_identity(
      GUEST,
      guest_entry().kem_identity_key,
      true,
      false,
      null,
      true,
    );
  }

  it("is reviewed when the guest was saved from an address entry", async () => {
    await save_from_address_entry();
    await publish(other_account, later_keys);
    await expect(seal_file()).rejects.toThrow(unconfirmed);
    for (const with_file of [false, true, false]) {
      await expect(send(with_file)).rejects.toThrow(refused);
    }
  });

  it("waits for one review when a saved guest's keys are missing", async () => {
    await save_from_address_entry();
    h.owner_key = other_account.publicKey;
    await expect(send(false)).rejects.toThrow();
    await expect(seal_file()).rejects.toThrow(unconfirmed);
    await expect(send(false)).rejects.toThrow(refused);

    const prompt = vi.fn(async () => true);

    set_contact_key_prompt_handler(prompt);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    for (const with_file of [false, true]) {
      clear_ratchet_lookup_misses();
      await expect(send(with_file)).resolves.toBeDefined();
    }
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("isn't saved for a known guest while the lookup fails", async () => {
    await save_from_address_entry();
    h.lookup_fails = true;
    await expect(send(false)).rejects.toThrow();
    expect(await lookup_owner_key_pin(GUEST)).toBeNull();
    h.lookup_fails = false;
    await publish_entry();
    await expect(send(false)).resolves.toBeDefined();
  });

  it("is reviewed once with a file for a guest saved without it", async () => {
    await save_from_address_entry();
    await publish_entry();
    await send(false);
    await expect(seal_file()).rejects.toThrow(unconfirmed);
    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    for (let turn = 0; turn < 3; turn += 1) {
      await publish_entry();
      await send(false);
      await expect_full_copy(await seal_file(), account);
    }
  });

  it.each([
    ["a file", true],
    ["text", false],
  ])(
    "isn't questioned for an address guest first sent %s",
    async (_name, file_first) => {
      h.store.clear();
      clear_sender_identity_authentication_cache();
      await publish_entry();
      for (let turn = 0; turn < 3; turn += 1) {
        const first_contacts = await find_first_contacts([GUEST]);

        expect(first_contacts.has(GUEST)).toBe(turn === 0);
        expect((await send(false)).sealed.encrypted_body).toContain(
          "double_ratchet",
        );
        if (turn === 0 && !file_first) continue;

        await expect_full_copy(await seal_file(first_contacts), account);
      }
    },
  );

  it("seals the first message's file as before", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    await publish(account);

    const first_contacts = await find_first_contacts([GUEST]);

    expect([...first_contacts]).toEqual([GUEST]);
    await check_and_pin_identity(
      GUEST,
      guest_keys.identity_public,
      true,
      false,
      null,
      true,
    );

    await expect_full_copy(await seal_file(first_contacts), account);
    expect(await is_owner_key_held(GUEST)).toBe(false);
    expect(await find_first_contacts([GUEST])).toEqual(new Set());
  });

  it.each([2, 3])(
    "goes unasked at %i once the guest has replied",
    async (version) => {
      h.store.clear();
      clear_sender_identity_authentication_cache();

      const first_contacts = await find_first_contacts([GUEST]);

      await reach(account, version);
      await expect_full_copy(await seal_file(first_contacts), account);
      await expect_full_copy(await seal_file(), account);
      await scoped_set(
        SENDER_HISTORY_PREFIX,
        "user-1",
        GUEST,
        [guest_keys.identity_public],
        {} as CryptoKey,
      );
      clear_sender_identity_authentication_cache();
      await expect_full_copy(await seal_file(), account);
    },
  );

  it("isn't asked about when the saved address key signed the next one", async () => {
    await save_from_address_entry();
    await check_owner_key_pin(GUEST, other_account.publicKey);
    expect(await is_owner_key_held(GUEST)).toBe(true);
    expect(
      await check_and_pin_identity(
        GUEST,
        later_keys.identity_public,
        true,
        false,
        null,
        true,
      ),
    ).not.toBe("drift");
  });

  it("gets the review when a saved guest's keys are missing for a reply", async () => {
    await save_from_address_entry();
    h.owner_key = other_account.publicKey;
    await expect(send(false)).rejects.toThrow(refused);
    expect(await is_recipient_flagged_untrusted(GUEST)).toBe(true);
    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    clear_ratchet_lookup_misses();
    await expect(send(false)).resolves.toBeDefined();
  });

  it("isn't replaced by another key when no keys are published", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    h.owner_key = account.publicKey;

    const first_contacts = await find_first_contacts([GUEST]);

    expect([...first_contacts]).toEqual([GUEST]);
    await send(false);

    await expect_full_copy(await seal_file(first_contacts), account);

    h.owner_key = other_account.publicKey;
    clear_ratchet_lookup_misses();
    await expect(seal_file(new Set([GUEST]))).rejects.toThrow(refused);
  });

  it("isn't replaced by a second account key", async () => {
    await publish(account);
    set_contact_key_prompt_handler(async () => true);
    expect(await review_contact_key(GUEST)).toBe("trusted");
    await expect_full_copy(await seal_file(), account);
    await publish(other_account);
    expect(await check_owner_key_pin(GUEST, other_account.publicKey)).toBe(
      "changed",
    );
    await expect(seal_file()).rejects.toThrow(refused);
  });

  it("gets no review for a saved guest while the lookup fails", async () => {
    await save_from_address_entry();
    h.lookup_fails = true;
    await expect(send(false)).rejects.toThrow();
    expect(await is_recipient_flagged_untrusted(GUEST)).toBe(false);
  });

  async function send_queued() {
    await execute_send({
      id: "1",
      to: [GUEST],
      subject: "Invitation",
      body: "body",
      sender_email: SENDER,
      attachments: [file],
      allow_non_post_quantum: true,
    } as unknown as Parameters<typeof execute_send>[0]);

    const request = h.sent.at(-1) as {
      attachments: Awaited<ReturnType<typeof seal_file>>[];
    };

    return request.attachments[0];
  }

  it("keeps a new address guest's own file copy in a queued send", async () => {
    h.store.clear();
    clear_sender_identity_authentication_cache();
    await publish_entry();

    await expect_full_copy(await send_queued(), account);
  });

  describe.each([
    ["with earlier mail", true],
    ["without earlier mail", false],
  ])("on a device that only has the session, %s", (_name, has_mail) => {
    async function lose_saved_keys(version: number): Promise<void> {
      await reach(other_account, version);

      for (const name of [...h.store.keys()]) {
        if (name.includes("ratchet_state_")) continue;
        if (has_mail && name.includes(SENDER_HISTORY_PREFIX)) continue;
        h.store.delete(name);
      }
      clear_sender_identity_authentication_cache();
      clear_ratchet_verification_status();
      clear_ratchet_lookup_misses();
      expect((await read_identity_history(GUEST))?.length).toBe(
        has_mail ? 1 : 0,
      );
      expect(await lookup_owner_key_pin(GUEST)).toBeNull();
    }

    async function change_own_keys(): Promise<void> {
      const own = (await generate_ratchet_keys())!;

      h.vault = {
        ...(sender_vault as object),
        ratchet_identity_key: own.identity_jwk,
        ratchet_identity_public: own.identity_public,
        ratchet_signed_prekey: own.signed_prekey_jwk,
        ratchet_signed_prekey_public: own.signed_prekey_public,
        ratchet_pq_identity_key: own.pq_identity_secret,
        ratchet_pq_identity_public: own.pq_identity_public,
      };
    }

    async function send_in_order(order: string) {
      if (order === "a file first") return send_queued();
      if (order === "text, then a file") await send(false);
      if (order === "text whose lookup fails, then a file") {
        h.lookup_fails = true;
        await send(false).catch(() => undefined);
        h.lookup_fails = false;
        clear_ratchet_lookup_misses();
      }

      const first_contacts = await find_first_contacts([GUEST]);

      return seal_file(first_contacts);
    }

    async function expect_first_file(order: string): Promise<void> {
      if (!has_mail) {
        await expect_full_copy(await send_in_order(order), other_account);

        return;
      }
      h.sent = [];
      await send_in_order(order).catch(() => undefined);
      expect(h.sent).toEqual([]);
      await expect_one_review(
        async () => seal_file(await find_first_contacts([GUEST])),
        other_account,
      );
    }

    const orders = [
      "a file first",
      "a file on its own",
      "text, then a file",
      "text whose lookup fails, then a file",
    ];

    describe.each([2, 3])("at %i", (version) => {
      it.each(orders)("asks only after earlier mail: %s", async (order) => {
        await lose_saved_keys(version);

        await expect_first_file(order);
        if (has_mail) return;
        await expect_first_file("text, then a file");
        expect(await is_recipient_flagged_untrusted(GUEST)).toBe(false);
      });
    });

    it("asks only after earlier mail after the organizer's own keys changed", async () => {
      await lose_saved_keys(3);
      await change_own_keys();
      await expect_first_file("text, then a file");
    });

    it("asks only after earlier mail when the saved session can't be opened", async () => {
      await lose_saved_keys(3);
      for (const name of [...h.store.keys()]) {
        if (name.startsWith(RATCHET_STATE_PREFIX)) h.store.set(name, null);
      }
      await expect_first_file("a file first");
    });

    it("waits for one review when the published keys are missing", async () => {
      await lose_saved_keys(3);
      h.bundle = null;
      expect((await send(false)).sealed.encrypted_body).toContain(
        "double_ratchet",
      );

      await change_own_keys();
      clear_ratchet_lookup_misses();
      await expect(send(false)).rejects.toThrow(refused);

      const prompt = vi.fn(async () => true);

      set_contact_key_prompt_handler(prompt);
      expect(await review_contact_key(GUEST)).toBe("trusted");
      for (let turn = 0; turn < 2; turn += 1) {
        clear_ratchet_lookup_misses();
        await expect(send(false)).resolves.toBeDefined();
      }
      expect(prompt).toHaveBeenCalledTimes(1);
    });
  });
});
