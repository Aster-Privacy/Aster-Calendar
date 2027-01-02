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

import {
  decline_bundle_step_up,
  register_bundle_step_up,
} from "@/services/crypto/prekey_bundle_step_up";

const put = vi.fn();
let held_vault: unknown = null;

vi.mock("../api/client", () => ({
  api_client: { get: vi.fn(), put: (...args: unknown[]) => put(...args) },
}));

vi.mock("./key_manager_pgp", () => ({
  sign_ratchet_prekey_bundle: async () => "c2lnbmVk",
}));

vi.mock("./published_signing_key", () => ({
  select_published_signing_key: async () => "signing-key",
}));

vi.mock("@/services/crypto/openpgp_loader", () => ({
  load_openpgp: async () => undefined,
}));

vi.mock("./memory_key_store", () => ({
  get_passphrase_from_memory: () => "passphrase",
  get_vault_from_memory: () => held_vault,
  on_keys_ready: () => () => undefined,
}));

vi.mock("./ensure_ratchet_keys", () => ({
  server_vault_holds_publish_keys: async () => true,
}));

vi.mock("@/services/api/step_up", () => ({
  is_reauth_required: (code?: string) => code === "STEP_UP_REQUIRED",
  to_reauth_proof: () => ({ password_hash: "proof" }),
}));

const { upload_prekey_bundle_result } = await import("./ratchet_prekey_bundle");

type Vault = Parameters<typeof upload_prekey_bundle_result>[0];

function vault_for(identity: string): Vault {
  return {
    identity_key: "owner-key",
    ratchet_identity_public: identity,
    ratchet_signed_prekey_public: "cHJla2V5",
    ratchet_pq_identity_public: "cHE=",
  } as unknown as Vault;
}

const refused = { error: "refused", code: "STEP_UP_REQUIRED" };
const prompt = vi.fn();

describe("prekey bundle publish confirmation", () => {
  beforeEach(() => {
    put.mockReset();
    prompt.mockReset();
    register_bundle_step_up(prompt);
  });

  it("does not ask when the server accepts a first upload", async () => {
    put.mockResolvedValue({ data: {} });

    const result = await upload_prekey_bundle_result(vault_for("Zmlyc3Q="));

    expect(result.ok).toBe(true);
    expect(prompt).not.toHaveBeenCalled();
  });

  it("asks for the password and publishes again with the proof", async () => {
    held_vault = vault_for("c2Vjb25k");
    put.mockImplementation(async (_path, body) =>
      body.password_hash ? { data: {} } : refused,
    );
    prompt.mockImplementation(async (request) => {
      expect(await request.submit({ password_hash: "pw" })).toBe(true);
    });

    await upload_prekey_bundle_result(held_vault as Vault);

    await vi.waitFor(() => expect(put).toHaveBeenCalledTimes(2));
    expect(put.mock.calls[1][1].password_hash).toBe("proof");
  });

  it("does not ask twice for the same key", async () => {
    put.mockResolvedValue(refused);
    await upload_prekey_bundle_result(vault_for("dGhpcmQ="));
    await upload_prekey_bundle_result(vault_for("dGhpcmQ="));

    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it("waits a day after a canceled prompt, also after a restart", async () => {
    const identity = "Zm91cnRo";
    const start = Date.now();
    const now = vi.spyOn(Date, "now").mockReturnValue(start);

    decline_bundle_step_up(identity);

    vi.resetModules();
    const restarted = await import(
      "@/services/crypto/prekey_bundle_step_up"
    );

    restarted.register_bundle_step_up(prompt);
    now.mockReturnValue(start + 23 * 60 * 60 * 1000);
    restarted.request_bundle_step_up(identity, async () => true);
    expect(prompt).not.toHaveBeenCalled();

    now.mockReturnValue(start + 25 * 60 * 60 * 1000);
    restarted.request_bundle_step_up(identity, async () => true);
    expect(prompt).toHaveBeenCalledTimes(1);
    now.mockRestore();
  });
});
