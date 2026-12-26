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

const h = vi.hoisted(() => ({
  owner_pin: null as string | null,
  identity_pin: null as
    | { fingerprint: string; rotated: boolean; address_rooted: boolean }
    | null
    | "unreadable",
  flag_calls: [] as string[],
  encrypted: vi.fn(),
}));

vi.mock("@/services/crypto/ratchet_identity_pin", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  check_owner_key_pin: vi.fn(async () => "first"),
  flag_recipient_untrusted: vi.fn(async (pin_id: string) => {
    h.flag_calls.push(pin_id);
  }),
  is_recipient_flagged_untrusted: vi.fn(async () => false),
  lookup_owner_key_pin: vi.fn(async () => h.owner_pin),
  lookup_identity_pin_record: vi.fn(async () => h.identity_pin),
}));

vi.mock("@/services/crypto/memory_key_store", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_vault_from_memory: () => ({
    identity_key: "identity",
    ratchet_identity_key: "ratchet-secret",
    ratchet_identity_public: "ratchet-public",
  }),
  get_passphrase_from_memory: () => "passphrase",
  get_passphrase_bytes: () => new Uint8Array(32).fill(3),
  has_passphrase_in_memory: () => true,
}));

vi.mock("@/services/crypto/ensure_ratchet_keys", () => ({
  ensure_ratchet_keys: vi.fn(async () => {}),
}));

vi.mock("@/services/crypto/ratchet_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  encrypt_for_ratchet_recipient: vi.fn(async () => null),
}));

vi.mock("@/services/crypto/key_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  encrypt_message_multi: (...args: unknown[]) => h.encrypted(...args),
}));

vi.mock("@/services/api/keys", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_recipient_public_key: vi.fn(async () => ({
    data: { public_key: "pgp-public-key" },
  })),
}));

vi.mock("@/services/account_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_current_account: vi.fn(async () => ({
    user: { id: "user-1", username: "sender", email: "sender@astermail.org" },
  })),
}));

import {
  clear_ratchet_verification_status,
  record_peer_identity_event,
} from "./crypto/ratchet_verification_status";
import { encrypt_for_recipients } from "./send_queue_encryption";
import * as recipients from "./send_queue_recipients";

import { get_active_translations } from "@/lib/i18n/translations";

const SENDER = "sender@astermail.org";
const PEER = "bob@astermail.org";
const PINNED = {
  fingerprint: "pinned",
  rotated: false,
  address_rooted: false,
};

beforeEach(() => {
  h.owner_pin = null;
  h.identity_pin = null;
  h.flag_calls = [];
  h.encrypted.mockReset();
  h.encrypted.mockResolvedValue("pgp-message");
  clear_ratchet_verification_status();
});

describe("assert_pgp_fallback_allowed", () => {
  it("allows a recipient with no pinned identity", async () => {
    await expect(
      recipients.assert_pgp_fallback_allowed(PEER),
    ).resolves.toBeUndefined();
  });

  it("allows a pinned recipient whose owner key is pinned too", async () => {
    h.identity_pin = PINNED;
    h.owner_pin = "owner";

    await expect(
      recipients.assert_pgp_fallback_allowed(PEER),
    ).resolves.toBeUndefined();
  });

  it("refuses a pinned recipient whose owner key was never pinned", async () => {
    h.identity_pin = PINNED;

    await expect(recipients.assert_pgp_fallback_allowed(PEER)).rejects.toThrow(
      get_active_translations().errors.recipient_key_untrusted,
    );
    expect(h.flag_calls).toEqual([]);
  });

  it("flags a pinned recipient whose keys were downgraded", async () => {
    h.identity_pin = PINNED;
    record_peer_identity_event(PEER, "downgraded");

    await expect(
      recipients.assert_pgp_fallback_allowed(` ${PEER.toUpperCase()} `),
    ).rejects.toThrow(get_active_translations().errors.recipient_key_untrusted);
    expect(h.flag_calls).toEqual([PEER]);
  });

  it("refuses when the saved pin cannot be read", async () => {
    h.identity_pin = "unreadable";

    await expect(recipients.assert_pgp_fallback_allowed(PEER)).rejects.toThrow(
      get_active_translations().errors.key_trust_check_failed,
    );
  });
});

describe("owner_key_pinned_before_send", () => {
  it("refuses when the saved owner key cannot be opened", async () => {
    h.owner_pin = "unreadable";

    await expect(recipients.owner_key_pinned_before_send(PEER)).rejects.toThrow(
      get_active_translations().errors.key_trust_check_failed,
    );
  });
});

describe("a send that falls back to PGP", () => {
  it("does not encrypt to a new owner key for a pinned recipient", async () => {
    h.identity_pin = PINNED;

    await expect(
      encrypt_for_recipients("body", [PEER], SENDER, true),
    ).rejects.toThrow(get_active_translations().errors.recipient_key_untrusted);
    expect(h.encrypted).not.toHaveBeenCalled();
  });

  it("still encrypts for a recipient seen for the first time", async () => {
    const result = await encrypt_for_recipients("body", [PEER], SENDER, true);

    expect(result).toEqual({
      encrypted_body: "pgp-message",
      is_encrypted: true,
    });
  });
});
