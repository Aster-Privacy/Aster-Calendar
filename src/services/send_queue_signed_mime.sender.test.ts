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

const sign_detached = vi.fn(async () => ({
  signature: "signature",
  micalg: "pgp-sha256",
}));
const settings_get = vi.fn(async () => ({
  data: { alias_pgp_enabled: false },
}));

vi.mock("./crypto/key_manager", () => ({ sign_detached }));
vi.mock("./crypto/memory_key_store", () => ({
  get_vault_from_memory: () => ({ identity_key: "key" }),
  get_passphrase_from_memory: () => "passphrase",
}));
vi.mock("./crypto/published_signing_key", () => ({
  select_published_signing_key: async () => "armored",
}));
vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => ({ user: { email: "me@astermail.org" } }),
}));
vi.mock("@/services/api/client", () => ({
  api_client: { get: settings_get },
}));

const { build_signed_mime_payload } = await import("./send_queue_signed_mime");

function payload_for(from: string) {
  return build_signed_mime_payload({
    subject: "subject",
    body: "body",
    from,
    to: ["friend@example.com"],
    cc: [],
    attachments: [],
    is_plain_text: true,
  });
}

describe("signing by sender address", () => {
  beforeEach(() => sign_detached.mockClear());

  it("signs mail from the main address", async () => {
    expect(await payload_for("me@astermail.org")).toBeDefined();
    expect(sign_detached).toHaveBeenCalledTimes(1);
  });

  it("does not sign mail from an alias with the account key", async () => {
    expect(await payload_for("shop@astermail.org")).toBeUndefined();
    expect(sign_detached).not.toHaveBeenCalled();
  });

  it("does not sign a tagged main address when alias signing is off", async () => {
    expect(await payload_for("me+shop@astermail.org")).toBeUndefined();
    expect(sign_detached).not.toHaveBeenCalled();
  });
});
