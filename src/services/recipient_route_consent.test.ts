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
  store: new Map<string, unknown>(),
  key: new Uint8Array(32).fill(3) as Uint8Array | null,
  internal: false,
  account: "acct-1",
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => h.account,
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_derived_encryption_key: () => (h.key ? new Uint8Array(h.key) : null),
}));

vi.mock("@/services/crypto/openpgp_loader", () => ({
  load_openpgp: async () => ({
    readKey: async ({ armoredKey }: { armoredKey: string }) => ({
      getFingerprint: () => `fp_${armoredKey}`,
    }),
  }),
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

vi.mock("@/services/api/keys", () => ({
  is_internal_email: (email: string) => email.endsWith("@astermail.org"),
  get_recipient_public_key: vi.fn(async () => ({
    data: { public_key: "key", internal: h.internal },
  })),
}));

import {
  check_and_pin_identity,
  check_owner_key_pin,
} from "@/services/crypto/ratchet_identity_pin";
import { forget_external_route } from "@/services/crypto/hosted_contact_route";
import {
  begin_recipient_classification_session,
  classify_recipients,
  clear_recipient_classification_cache,
  held_recipients,
  is_internal_recipient,
} from "@/services/recipient_classification";
import {
  set_recipient_route_prompt_handler,
  settle_recipient_routes,
} from "@/services/recipient_route_consent";

const CONTACT = "tracy@scofz.com";
const IDENTITY_KEY = btoa("identity-key-aaaaaaaaaaaaaaaaaaaaaaaa");

async function is_settled(recipients: string[]): Promise<boolean> {
  return (await settle_recipient_routes(recipients)).settled;
}

describe("settle_recipient_routes", () => {
  const prompt = vi.fn(async (_recipients: string[]) => true);

  beforeEach(() => {
    h.store.clear();
    h.key = new Uint8Array(32).fill(3);
    h.internal = false;
    h.account = "acct-1";
    forget_external_route(CONTACT);
    prompt.mockReset().mockResolvedValue(true);
    clear_recipient_classification_cache();
    set_recipient_route_prompt_handler(prompt);
  });

  it("sends to an outside contact without asking", async () => {
    expect(await is_settled(["guest@example.com"])).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
    expect(is_internal_recipient("guest@example.com")).toBe(false);
  });

  it("asks about a contact with a saved identity key", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);

    expect(await is_settled([CONTACT])).toBe(true);
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(prompt).toHaveBeenCalledWith([CONTACT]);
    expect(is_internal_recipient(CONTACT)).toBe(false);
  });

  it("asks again for the next message", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);

    const first = await settle_recipient_routes([CONTACT]);

    await first.release();
    expect(held_recipients([CONTACT])).toEqual([CONTACT]);

    prompt.mockResolvedValue(false);

    expect(await is_settled([CONTACT])).toBe(false);
    expect(prompt).toHaveBeenCalledTimes(2);
  });

  it("asks again while another message is being sent", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);

    const first = await settle_recipient_routes([CONTACT]);

    prompt.mockResolvedValue(false);

    const second = await settle_recipient_routes([CONTACT]);

    await second.release();
    await classify_recipients([CONTACT]);

    expect(prompt).toHaveBeenCalledTimes(2);
    expect(second.settled).toBe(false);
    expect(held_recipients([CONTACT])).toEqual([]);

    await first.release();

    expect(held_recipients([CONTACT])).toEqual([CONTACT]);
  });

  it("stops when the account changes while the question is open", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);
    prompt.mockImplementation(async () => {
      h.account = "acct-2";

      return true;
    });

    expect(await is_settled([CONTACT])).toBe(false);

    h.account = "acct-1";
    await classify_recipients([CONTACT]);

    expect(held_recipients([CONTACT])).toEqual([CONTACT]);
  });

  it("asks about a contact whose hosted owner key is saved", async () => {
    await check_owner_key_pin(CONTACT, "owner", true, true);

    expect(await is_settled([CONTACT])).toBe(true);
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("doesn't ask about an outside contact whose own key is saved", async () => {
    await check_owner_key_pin(CONTACT, "owner");

    expect(await is_settled([CONTACT])).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
  });

  it("keeps the address held when the user declines", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);
    prompt.mockResolvedValue(false);

    expect(await is_settled([CONTACT])).toBe(false);
    expect(held_recipients([CONTACT])).toEqual([CONTACT]);
  });

  it("keeps the address held when nobody can answer", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);
    set_recipient_route_prompt_handler(null);

    expect(await is_settled([CONTACT])).toBe(false);
  });

  it("asks again after the address was hosted in between", async () => {
    await check_and_pin_identity(CONTACT, IDENTITY_KEY);
    await settle_recipient_routes([CONTACT]);

    h.internal = true;
    begin_recipient_classification_session();
    await classify_recipients([CONTACT]);

    h.internal = false;
    begin_recipient_classification_session();
    await settle_recipient_routes([CONTACT]);

    expect(prompt).toHaveBeenCalledTimes(2);
  });

  it("stops when this device can't read its saved records", async () => {
    h.key = null;

    await expect(settle_recipient_routes([CONTACT])).rejects.toThrow();
    expect(prompt).not.toHaveBeenCalled();
  });
});
