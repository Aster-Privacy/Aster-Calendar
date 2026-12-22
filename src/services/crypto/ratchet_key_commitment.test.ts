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
import { describe, expect, it, vi } from "vitest";

import { DoubleRatchet, generate_keypair } from "./double_ratchet";
import {
  assert_key_commitment,
  derive_key_commitment,
  KeyCommitmentMismatchError,
} from "./ratchet_key_commitment";

vi.mock("./encrypted_storage", () => ({
  encrypted_get: vi.fn(),
  encrypted_set: vi.fn(),
  encrypted_delete: vi.fn(),
}));

vi.mock("./memory_key_store", () => ({
  get_derived_encryption_key: vi.fn(() => new Uint8Array(32).fill(1)),
  has_vault_in_memory: vi.fn(() => true),
}));

async function make_pair() {
  const shared_secret = new Uint8Array(32).fill(7);
  const receiver_keypair = await generate_keypair();
  const receiver = await DoubleRatchet.init_receiver(
    shared_secret,
    receiver_keypair,
    "conversation",
  );
  const sender = await DoubleRatchet.init_sender(
    shared_secret,
    receiver_keypair.public_key,
    "conversation",
  );

  return { sender, receiver };
}

describe("ratchet key commitment", () => {
  it("matches the shared vectors", async () => {
    expect(await derive_key_commitment(new Uint8Array(32).fill(7))).toBe(
      "1YNAa3Cn0FMUi5u9T4m8gmB2rBSvt+jp8kU4JkBUKOc=",
    );
    expect(
      await derive_key_commitment(Uint8Array.from({ length: 32 }, (_, i) => i)),
    ).toBe("yv7P84ilX9WUWG2QgI17g8spLsfa3VCivc6umQ+yFYw=");
  });

  it("sends a commitment to the message key", async () => {
    const { sender, receiver } = await make_pair();
    const { message, message_key } =
      await sender.encrypt_returning_message_key("hello");

    await assert_key_commitment(message_key, message.kc);
    expect(await receiver.decrypt(message)).toBe("hello");
  });

  it("opens a message that carries no commitment", async () => {
    const { sender, receiver } = await make_pair();
    const { message, message_key } =
      await sender.encrypt_returning_message_key("hello");
    const without = { ...message, kc: undefined };

    expect(
      await DoubleRatchet.decrypt_with_message_key(without, message_key),
    ).toBe("hello");
    expect(await receiver.decrypt(without)).toBe("hello");
  });

  it.each(["", "AAAA", btoa(String.fromCharCode(...new Uint8Array(32)))])(
    "refuses the commitment %j and keeps the session usable",
    async (kc) => {
      const { sender, receiver } = await make_pair();
      const { message, message_key } =
        await sender.encrypt_returning_message_key("hello");

      await expect(
        DoubleRatchet.decrypt_with_message_key({ ...message, kc }, message_key),
      ).rejects.toBeInstanceOf(KeyCommitmentMismatchError);
      await expect(receiver.decrypt({ ...message, kc })).rejects.toThrow();
      expect(await receiver.decrypt(message)).toBe("hello");
    },
  );

  it("checks the commitment of a message opened out of order", async () => {
    const { sender, receiver } = await make_pair();
    const first = await sender.encrypt("first");
    const second = await sender.encrypt("second");

    expect(await receiver.decrypt(second)).toBe("second");
    await expect(
      receiver.decrypt({ ...first, kc: second.kc }),
    ).rejects.toThrow();
    expect(await receiver.decrypt(first)).toBe("first");
  });
});
