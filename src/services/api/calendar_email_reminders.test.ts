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
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as openpgp from "openpgp";

const ADDRESS = "windy@astermail.org";
const PASSPHRASE = "test passphrase";

const h = vi.hoisted(() => ({
  identity_key: "",
  posted: [] as { delivery: Record<string, unknown> }[],
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    post: vi.fn(async (_url: string, body: (typeof h.posted)[number]) => {
      h.posted.push(body);

      return {
        data: { id: "job-1", scheduled_at: "2026-03-04T08:30:00.000Z" },
      };
    }),
  },
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => ({ identity_key: h.identity_key }),
  get_passphrase_from_memory: () => PASSPHRASE,
  get_passphrase_bytes: () => new TextEncoder().encode(PASSPHRASE),
  has_passphrase_in_memory: () => true,
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account: vi.fn(async () => ({
    user: { id: "user-1", email: ADDRESS, username: "windy" },
  })),
  get_current_account_id: vi.fn(async () => "user-1"),
}));

vi.mock("@/services/current_identity", () => ({
  resolve_current_user: vi.fn(async () => ({
    email: ADDRESS,
    display_name: "Windy",
  })),
}));

vi.mock("@/services/crypto/account_data_writer", () => ({
  account_data_write_key: vi.fn(async () =>
    crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
      "encrypt",
    ]),
  ),
}));

vi.mock("@/services/recipient_classification", () => ({
  classify_recipients: vi.fn(async () => {}),
  is_internal_recipient: () => true,
}));

vi.mock("@/services/send_queue_body_encryption", async (import_original) => ({
  ...(await import_original<
    typeof import("@/services/send_queue_body_encryption")
  >()),
  encrypt_for_recipients: vi.fn(async () => ({
    encrypted_body: JSON.stringify({
      type: "double_ratchet",
      recipients: { [ADDRESS]: {} },
    }),
    is_encrypted: true,
  })),
}));

const { schedule_email_reminder } =
  await import("@/services/api/calendar_email_reminders");

describe("schedule_email_reminder", () => {
  beforeAll(async () => {
    const pair = await openpgp.generateKey({
      userIDs: [{ email: ADDRESS }],
      passphrase: PASSPHRASE,
      format: "armored",
    });

    h.identity_key = pair.privateKey;
  }, 30000);

  it("seals the reminder body to the account's own key", async () => {
    const created = await schedule_email_reminder({
      key: "a".repeat(64),
      subject: "Planning",
      body: "<p>Room 4</p>",
      scheduled_at: "2026-03-04T08:30:00.000Z",
    });

    expect(created?.id).toBe("job-1");

    const sealed = h.posted[0].delivery.internal_encrypted_body as string;

    expect(sealed.startsWith("-----BEGIN PGP MESSAGE-----")).toBe(true);

    const opened = await openpgp.decrypt({
      message: await openpgp.readMessage({ armoredMessage: sealed }),
      decryptionKeys: await openpgp.decryptKey({
        privateKey: await openpgp.readPrivateKey({
          armoredKey: h.identity_key,
        }),
        passphrase: PASSPHRASE,
      }),
    });

    expect(opened.data).toContain("Room 4");
  }, 30000);
});
