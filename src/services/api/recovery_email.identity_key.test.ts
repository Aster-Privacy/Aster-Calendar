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

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./client", () => ({
  api_client: {
    get: vi.fn(async () => ({ data: null, error: "unused" })),
    put: vi.fn(async () => ({ data: { success: true }, error: null })),
    post: vi.fn(async () => ({ data: { success: true }, error: null })),
  },
}));

import { api_client } from "./client";
import { encrypt_recovery_email, get_recovery_email } from "./recovery_email";

import { IdentityKeyMissingError } from "@/services/crypto/identity_key_required";

function vault_with(identity_key: unknown): EncryptedVault {
  return { identity_key } as unknown as EncryptedVault;
}

describe("encrypt_recovery_email", () => {
  it.each([undefined, null, "", "undefined", "null", "NaN", "[object Object]"])(
    "refuses an unusable identity key (%s)",
    async (identity_key) => {
      await expect(
        encrypt_recovery_email("person@example.com", vault_with(identity_key)),
      ).rejects.toBeInstanceOf(IdentityKeyMissingError);
    },
  );

  it("encrypts under a real identity key", async () => {
    const result = await encrypt_recovery_email(
      "person@example.com",
      vault_with("a-real-identity-key-value"),
    );

    expect(result.encrypted.length).toBeGreaterThan(0);
    expect(result.nonce.length).toBeGreaterThan(0);
  });
});

describe("get_recovery_email", () => {
  beforeEach(() => {
    vi.mocked(api_client.post).mockClear();
  });

  it("reads a verified address without sending it anywhere", async () => {
    const vault = vault_with("a-real-identity-key-value");
    const { encrypted, nonce } = await encrypt_recovery_email(
      "person@example.com",
      vault,
    );

    vi.mocked(api_client.get).mockResolvedValueOnce({
      data: {
        encrypted_email: encrypted,
        email_nonce: nonce,
        verified: true,
        has_server_enc: false,
      },
    });

    const { data } = await get_recovery_email(vault);

    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(data.email).toBe("person@example.com");
    expect(api_client.post).not.toHaveBeenCalled();
  });
});
