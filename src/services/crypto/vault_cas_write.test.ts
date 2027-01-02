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
import type { EncryptedVault, RatchetKeySet } from "./key_manager_core";

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface ServerVault {
  encrypted_vault: string;
  vault_nonce: string;
  vault_sha256: string;
}

const server: {
  vault: (ServerVault & { vault_recovered_write_count?: number }) | null;
  puts: number;
  conflicts: number;
  dropped_key?: boolean;
  legacy: boolean;
  bodies: Record<string, unknown>[];
  before_put?: () => Promise<void>;
} = { vault: null, puts: 0, conflicts: 0, legacy: false, bodies: [] };

async function sha_of(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );

  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => ({
    user: { id: "11111111-2222-4333-8444-555555555555" },
  }),
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: async () => {
      if (!server.vault) return { error: "missing", code: "NOT_FOUND" };
      if (server.legacy) {
        return {
          data: {
            encrypted_vault: server.vault.encrypted_vault,
            vault_nonce: server.vault.vault_nonce,
          },
        };
      }

      return { data: { ...server.vault } };
    },
    put: async (_path: string, body: Record<string, string>) => {
      server.bodies.push(body);
      if (server.before_put) {
        const hook = server.before_put;

        server.before_put = undefined;
        await hook();
      }
      if (server.dropped_key) {
        return {
          error: "identity_continuity_required: the published key is missing",
          code: "CONFLICT",
          server_code: "IDENTITY_CONTINUITY_REQUIRED",
          status: 409,
        };
      }
      if (server.conflicts > 0) {
        server.conflicts -= 1;

        return { error: "conflict", status: 409 };
      }
      if (
        !server.legacy &&
        server.vault &&
        body.expected_vault_sha256 !== server.vault.vault_sha256
      ) {
        return { error: "conflict", status: 409 };
      }
      server.puts += 1;
      server.vault = {
        encrypted_vault: body.encrypted_vault,
        vault_nonce: body.vault_nonce,
        vault_sha256: await sha_of(body.encrypted_vault),
      };

      return { data: { success: true } };
    },
  },
}));

vi.mock("./vault_key_fingerprints", () => ({
  collect_vault_key_fingerprints: async () => [],
}));

import { base64_to_array } from "./base64";
import { decrypt_vault, encrypt_vault } from "./key_manager";
import {
  clear_vault_from_memory,
  get_vault_from_memory,
} from "./memory_key_store";
import { restore_key_history } from "./recovered_key_sets";
import { all_retired_kek_values } from "./retired_identity_keks";
import { retired_storage_kek_id } from "./retired_storage_keks";
import {
  MAX_VAULT_CONFLICT_RETRIES,
  merge_vault_for_write,
  write_vault_merged,
} from "./vault_cas_write";
import { pin_vault_generation, VAULT_ROLLED_BACK } from "./vault_generation";

const PASSWORD = "Vault-Cas-Passw0rd-23";
const USER_ID = "11111111-2222-4333-8444-555555555555";
const LONG_TEST = { timeout: 120000 };
const RANDOM_KEK = "cmFuZG9tLWRhdGEta2VrLWZvci10ZXN0cy0wMDAwMDA=";
const WEAK_KEK = "cGFzc3dvcmQtZGVyaXZlZC1rZWstZm9yLXRlc3RzMDA=";
const [RETIRED_TAGS_KEK] = all_retired_kek_values();

function base_vault(): EncryptedVault {
  return {
    identity_key: "identity",
    signed_prekey: "prekey",
    signed_prekey_private: "prekey_private",
    recovery_codes: [],
  };
}

function random_server_vault(): EncryptedVault {
  return {
    ...base_vault(),
    vault_format: 2,
    data_kek: RANDOM_KEK,
    data_kek_random: true,
    legacy_keks: [{ k: WEAK_KEK, added_at: "2026-11-01T00:00:00.000Z" }],
    storage_rekey: { state: "pending", started_at: "2026-11-01T00:00:00.000Z" },
    ...({ future_field: "kept" } as object),
  };
}

function stale_local_vault(): EncryptedVault {
  return { ...base_vault(), vault_format: 2, data_kek: WEAK_KEK };
}

async function put_server_vault(vault: EncryptedVault): Promise<void> {
  const { encrypted_vault, vault_nonce } = await encrypt_vault(vault, PASSWORD);

  server.vault = {
    encrypted_vault,
    vault_nonce,
    vault_sha256: await sha_of(encrypted_vault),
  };
}

async function read_server_vault(): Promise<EncryptedVault> {
  if (!server.vault) throw new Error("no vault");

  return decrypt_vault(
    server.vault.encrypted_vault,
    server.vault.vault_nonce,
    PASSWORD,
  );
}

describe("merge_vault_for_write", () => {
  it("never replaces a random server key with a local copy without one", () => {
    const local = stale_local_vault();
    const merged = merge_vault_for_write(
      random_server_vault(),
      local,
      { ...local, identity_key: "identity-2" },
      false,
    );

    expect(merged.data_kek).toBe(RANDOM_KEK);
    expect(merged.data_kek_random).toBe(true);
    expect(merged.storage_rekey?.state).toBe("pending");
    expect(merged.identity_key).toBe("identity-2");
  });

  it("keeps the random server key even for a storage-key owner", () => {
    const local = stale_local_vault();
    const merged = merge_vault_for_write(
      random_server_vault(),
      null,
      { ...local, data_kek: "b3RoZXIta2V5", data_kek_random: undefined },
      true,
    );

    expect(merged.data_kek).toBe(RANDOM_KEK);
    expect(merged.data_kek_random).toBe(true);
  });

  it("keeps legacy keks, unknown fields and the highest vault format", () => {
    const server_copy = random_server_vault();
    const local = stale_local_vault();
    const merged = merge_vault_for_write(
      server_copy,
      local,
      {
        ...local,
        vault_format: 1,
        legacy_keks: [{ k: "bmV3LWtlaw==", added_at: "2026-11-02" }],
      },
    );
    const record = merged as unknown as Record<string, unknown>;

    expect(record.future_field).toBe("kept");
    expect(merged.vault_format).toBe(2);
    expect(merged.legacy_keks?.map((entry) => entry.k)).toEqual([
      WEAK_KEK,
      "bmV3LWtlaw==",
    ]);
  });

  it("keeps the stored ratchet keys that a write replaces", () => {
    const set = (name: string) => ({
      ratchet_identity_key: `${name}-identity`,
      ratchet_identity_public: `${name}-identity-public`,
      ratchet_signed_prekey: `${name}-prekey`,
      ratchet_signed_prekey_public: `${name}-prekey-public`,
      ratchet_pq_identity_key: `${name}-pq-secret`,
      ratchet_pq_identity_public: `${name}-pq-public`,
    });
    const local = stale_local_vault();
    const complete = set("stored");
    const incomplete = {
      ...complete,
      ratchet_signed_prekey: undefined,
      ratchet_signed_prekey_public: undefined,
    };

    for (const stored of [complete, incomplete]) {
      const merged = merge_vault_for_write(
        { ...random_server_vault(), ...stored },
        local,
        { ...local, ...set("written") },
      );

      expect(merged.ratchet_identity_key).toBe("written-identity");
      expect(merged.ratchet_previous_keys).toEqual([
        expect.objectContaining({
          ratchet_identity_key: "stored-identity",
          ratchet_identity_public: "stored-identity-public",
          ratchet_pq_identity_key: "stored-pq-secret",
        }),
      ]);
    }

    const unchanged = { ...random_server_vault(), ...complete };

    expect(
      merge_vault_for_write(unchanged, unchanged, {
        ...unchanged,
        recovery_codes: ["a"],
      }).ratchet_previous_keys,
    ).toBeUndefined();
  });

  describe("when two sessions change the key history", () => {
    const set = (name: string) => ({
      ratchet_identity_key: `${name}-identity`,
      ratchet_identity_public: `${name}-identity-public`,
      ratchet_signed_prekey: `${name}-prekey`,
      ratchet_signed_prekey_public: `${name}-prekey-public`,
      ratchet_pq_identity_key: `${name}-pq-secret`,
      ratchet_pq_identity_public: `${name}-pq-public`,
    });
    const names = (vault: EncryptedVault) =>
      (vault.ratchet_previous_keys ?? [])
        .map((entry) => entry.ratchet_identity_key)
        .sort();

    it("keeps the ratchet keys each of them added", () => {
      const base: EncryptedVault = {
        ...base_vault(),
        ...set("current"),
        ratchet_previous_keys: [set("first")],
      };
      const merged = merge_vault_for_write(
        { ...base, ratchet_previous_keys: [set("theirs"), set("first")] },
        base,
        { ...base, ratchet_previous_keys: [set("mine"), set("first")] },
      );

      expect(names(merged)).toEqual([
        "first-identity",
        "mine-identity",
        "theirs-identity",
      ]);
    });

    it("keeps the ratchet keys the other session replaced", () => {
      const base: EncryptedVault = { ...base_vault(), ...set("current") };
      const merged = merge_vault_for_write(
        {
          ...base,
          ...set("rotated"),
          ratchet_previous_keys: [set("current")],
        },
        base,
        { ...base, ratchet_previous_keys: [set("mine")] },
      );

      expect(merged.ratchet_identity_key).toBe("rotated-identity");
      expect(names(merged)).toEqual(["current-identity", "mine-identity"]);
      expect(merged.ratchet_previous_keys).toContainEqual(set("current"));
    });

    it("keeps the account keys each of them added", () => {
      const base: EncryptedVault = {
        ...base_vault(),
        previous_keys: ["first"],
        legacy_identity_keys: ["old"],
      };
      const merged = merge_vault_for_write(
        {
          ...base,
          previous_keys: ["theirs", "first"],
          legacy_identity_keys: ["old", "theirs"],
        },
        base,
        {
          ...base,
          previous_keys: ["mine", "first"],
          legacy_identity_keys: ["old", "mine"],
        },
      );

      expect(merged.previous_keys).toEqual(["theirs", "mine", "first"]);
      expect(merged.legacy_identity_keys).toEqual(["old", "mine", "theirs"]);
    });

    it("still removes an entry only this session removed", () => {
      const base: EncryptedVault = {
        ...base_vault(),
        ...set("current"),
        previous_keys: ["first", "second"],
        ratchet_previous_keys: [set("first"), set("second")],
      };
      const merged = merge_vault_for_write(base, base, {
        ...base,
        previous_keys: ["first"],
        ratchet_previous_keys: [set("first")],
      });

      expect(merged.previous_keys).toEqual(["first"]);
      expect(names(merged)).toEqual(["first-identity"]);
    });
  });

  it("keeps the stored prekey seal and backup format markers", () => {
    const local = stale_local_vault();
    const merged = merge_vault_for_write(
      {
        ...local,
        prekey_seal_key: "stored-seal",
        prekey_seal_migrated: true,
        recovery_backup_v2: true,
      },
      { ...local, prekey_seal_key: "older-seal", recovery_backup_v2: true },
      { ...local, prekey_seal_key: "other-seal", prekey_seal_migrated: false },
    );

    expect(merged.prekey_seal_key).toBe("stored-seal");
    expect(merged.prekey_seal_migrated).toBe(true);
    expect(merged.recovery_backup_v2).toBe(true);
  });

  it("only applies fields the caller changed", () => {
    const local = stale_local_vault();
    const server_copy = {
      ...random_server_vault(),
      ratchet_identity_public: "server-ratchet",
    };
    const merged = merge_vault_for_write(server_copy, local, {
      ...local,
      recovery_codes: ["a", "b"],
    });

    expect(merged.ratchet_identity_public).toBe("server-ratchet");
    expect(merged.recovery_codes).toEqual(["a", "b"]);
  });

  it("does not bring back a retired kek another writer removed", () => {
    const stale_kek = { k: RETIRED_TAGS_KEK, added_at: "2026-09-27" };
    const local = { ...stale_local_vault(), legacy_keks: [stale_kek] };
    const merged = merge_vault_for_write(random_server_vault(), local, {
      ...local,
      recovery_codes: ["a"],
    });

    expect(merged.recovery_codes).toEqual(["a"]);
    expect(merged.legacy_keks?.map((entry) => entry.k)).toEqual([WEAK_KEK]);
  });

  it("leaves no kek list when the only stale entry is a removed retired kek", () => {
    const stale_kek = { k: RETIRED_TAGS_KEK, added_at: "2026-09-27" };
    const local = { ...stale_local_vault(), legacy_keks: [stale_kek] };
    const server_copy = random_server_vault();

    delete server_copy.legacy_keks;

    const merged = merge_vault_for_write(server_copy, local, { ...local });

    expect(merged.legacy_keks).toBeUndefined();
  });

  it("adds a retired kek the caller introduced in this write", () => {
    const local = stale_local_vault();
    const merged = merge_vault_for_write(random_server_vault(), local, {
      ...local,
      legacy_keks: [{ k: RETIRED_TAGS_KEK, added_at: "2026-11-02" }],
    });

    expect(merged.legacy_keks?.map((entry) => entry.k)).toEqual([
      WEAK_KEK,
      RETIRED_TAGS_KEK,
    ]);
  });

  it("still restores a real kek the server copy is missing", () => {
    const real_kek = { k: "cmVhbC1rZWs=", added_at: "2026-09-27" };
    const local = { ...stale_local_vault(), legacy_keks: [real_kek] };
    const merged = merge_vault_for_write(random_server_vault(), local, {
      ...local,
    });

    expect(merged.legacy_keks?.map((entry) => entry.k)).toEqual([
      WEAK_KEK,
      "cmVhbC1rZWs=",
    ]);
  });

  it("keeps every kek of a writer that has no base copy", () => {
    const stale_kek = { k: RETIRED_TAGS_KEK, added_at: "2026-09-27" };
    const local = { ...stale_local_vault(), legacy_keks: [stale_kek] };
    const merged = merge_vault_for_write(random_server_vault(), null, local);

    expect(merged.legacy_keks?.map((entry) => entry.k)).toEqual([
      WEAK_KEK,
      RETIRED_TAGS_KEK,
    ]);
  });

  it("does not write back a storage key retired on the server", () => {
    const retired_ids = [retired_storage_kek_id(base64_to_array(WEAK_KEK))];
    const real_kek = { k: "cmVhbC1rZWs=", added_at: "2026-09-27" };
    const server_copy: EncryptedVault = {
      ...random_server_vault(),
      legacy_keks: [real_kek],
      retired_storage_kek_ids: retired_ids,
    };
    const local: EncryptedVault = {
      ...stale_local_vault(),
      legacy_keks: [{ k: WEAK_KEK, added_at: "2026-09-27" }],
    };
    const merged = merge_vault_for_write(server_copy, local, {
      ...local,
      recovery_codes: ["a"],
    });

    expect(merged.recovery_codes).toEqual(["a"]);
    expect(merged.legacy_keks).toEqual([real_kek]);
    expect(merged.retired_storage_kek_ids).toEqual(retired_ids);
  });

  it("keeps retired storage key ids only the local copy still has", () => {
    const retired_ids = [retired_storage_kek_id(base64_to_array(WEAK_KEK))];
    const local: EncryptedVault = {
      ...stale_local_vault(),
      retired_storage_kek_ids: retired_ids,
    };
    const merged = merge_vault_for_write(random_server_vault(), local, {
      ...local,
    });

    expect(merged.legacy_keks).toEqual([]);
    expect(merged.retired_storage_kek_ids).toEqual(retired_ids);
  });
});

describe("write_vault_merged", () => {
  beforeEach(() => {
    localStorage.clear();
    server.vault = null;
    server.puts = 0;
    server.conflicts = 0;
    server.legacy = false;
    server.bodies = [];
    server.before_put = undefined;
    clear_vault_from_memory();
  });

  afterEach(() => {
    clear_vault_from_memory();
  });

  it("merges onto the server copy and sends the expected hash", LONG_TEST, async () => {
    await put_server_vault(random_server_vault());

    const sha_before = server.vault?.vault_sha256;
    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c1"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });
    const stored = await read_server_vault();

    expect(result.status).toBe("written");
    expect(server.bodies[0].expected_vault_sha256).toBe(sha_before);
    expect(stored.data_kek).toBe(RANDOM_KEK);
    expect(stored.data_kek_random).toBe(true);
    expect(stored.recovery_codes).toEqual(["c1"]);
    expect((stored as unknown as Record<string, unknown>).future_field).toBe(
      "kept",
    );
    expect(get_vault_from_memory()?.data_kek).toBe(RANDOM_KEK);
  });

  it("checks the active viewer before and after saving a snapshot", LONG_TEST, async () => {
    const local = random_server_vault();
    await put_server_vault(local);
    let active = false;
    const request = {
      next: local,
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
      still_current: () => active,
    };

    expect((await write_vault_merged(request)).status).toBe("failed");
    expect(server.bodies).toHaveLength(0);
    active = true;
    server.before_put = async () => { active = false; };
    expect((await write_vault_merged(request)).status).toBe("failed");
    expect(server.puts).toBe(1);
    expect(get_vault_from_memory()).toBeNull();
  });

  it("re-reads and retries after a conflict", LONG_TEST, async () => {
    await put_server_vault(stale_local_vault());

    const local = stale_local_vault();

    server.before_put = async () => {
      await put_server_vault({
        ...random_server_vault(),
        ratchet_identity_public: "other-device",
      });
    };

    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c2"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });
    const stored = await read_server_vault();

    expect(result.status).toBe("written");
    expect(server.bodies.length).toBe(2);
    expect(stored.ratchet_identity_public).toBe("other-device");
    expect(stored.data_kek).toBe(RANDOM_KEK);
    expect(stored.recovery_codes).toEqual(["c2"]);
  });

  it("gives up after a bounded number of conflicts", LONG_TEST, async () => {
    await put_server_vault(stale_local_vault());
    server.conflicts = 100;

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c3"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result.status).toBe("conflict");
    expect(server.bodies.length).toBe(MAX_VAULT_CONFLICT_RETRIES + 1);
    expect(server.puts).toBe(0);
  });

  it("writes without a hash to a server that sends none", LONG_TEST, async () => {
    await put_server_vault(stale_local_vault());
    server.legacy = true;

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c4"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result.status).toBe("written");
    expect("expected_vault_sha256" in server.bodies[0]).toBe(false);
  });

  it("writes onto an older server copy another app left without generation fields", LONG_TEST, async () => {
    pin_vault_generation(USER_ID, {
      ...stale_local_vault(),
      vault_generation: 9,
    });
    await put_server_vault(stale_local_vault());

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c5"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result.status).toBe("written");
    expect(server.puts).toBe(1);

    const written = await read_server_vault();

    expect(written.recovery_codes).toEqual(["c5"]);
    expect(written.vault_generation).toBe(10);
  });

  it("refuses to write onto an older server copy of the same account", LONG_TEST, async () => {
    pin_vault_generation(USER_ID, {
      ...stale_local_vault(),
      vault_generation: 9,
    });
    await put_server_vault({ ...stale_local_vault(), vault_generation: 2 });

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c6"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result).toEqual({ status: "failed", error: VAULT_ROLLED_BACK });
    expect(server.puts).toBe(0);
  });

  it("writes onto a lower generation when the server reports a recovery", LONG_TEST, async () => {
    pin_vault_generation(USER_ID, {
      ...stale_local_vault(),
      vault_generation: 9,
    });
    await put_server_vault({ ...stale_local_vault(), vault_generation: 1 });
    server.vault = { ...server.vault!, vault_recovered_write_count: 11 };

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, recovery_codes: ["c6"] },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result.status).toBe("written");
    expect((await read_server_vault()).vault_generation).toBe(10);
  });

  it("refuses a server copy holding keys the account replaced", LONG_TEST, async () => {
    pin_vault_generation(USER_ID, {
      ...stale_local_vault(),
      vault_generation: 9,
    });
    pin_vault_generation(USER_ID, {
      ...stale_local_vault(),
      identity_key: "identity-replacement",
    });
    await put_server_vault({ ...stale_local_vault(), vault_generation: 20 });

    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: { ...local, identity_key: "identity-replacement" },
      base: local,
      passphrase: PASSWORD,
      user_id: USER_ID,
    });

    expect(result).toEqual({ status: "failed", error: VAULT_ROLLED_BACK });
    expect(server.puts).toBe(0);
  });

  it("refuses a different account", async () => {
    const local = stale_local_vault();
    const result = await write_vault_merged({
      next: local,
      base: local,
      passphrase: PASSWORD,
      user_id: "99999999-2222-4333-8444-555555555555",
    });

    expect(result).toEqual({ status: "failed", error: "account_changed" });
    expect(server.bodies.length).toBe(0);
  });
});

const SRC_ROOT = join(process.cwd(), "src");
const HELPER_FILE = join("services", "crypto", "vault_cas_write.ts");
const VAULT_WRITE_PATTERNS = [
  /\.(put|post|patch)\s*(<[^>]*>)?\s*\(\s*["'`][^"'`]*\/keys\/vault["'`]/,
  /\.(put|post|patch)\s*(<[^>]*>)?\s*\(\s*VAULT_PATH\b/,
  /fetch\s*\([^)]*\/keys\/vault["'`][\s\S]{0,200}method\s*:\s*["'`](PUT|POST|PATCH)/i,
];

function source_files(dir: string): string[] {
  const found: string[] = [];

  for (const name of readdirSync(dir)) {
    const full = join(dir, name);

    if (statSync(full).isDirectory()) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      found.push(...source_files(full));
    } else if (
      /\.(ts|tsx)$/.test(name) &&
      !/\.test\.(ts|tsx)$/.test(name) &&
      !name.endsWith(".d.ts")
    ) {
      found.push(full);
    }
  }

  return found;
}

describe("vault write routing", () => {
  it("sends every vault write through the merge helper", () => {
    const offenders = source_files(SRC_ROOT)
      .map((file) => relative(SRC_ROOT, file))
      .filter((file) => file !== HELPER_FILE)
      .filter((file) => {
        const text = readFileSync(join(SRC_ROOT, file), "utf8");

        return VAULT_WRITE_PATTERNS.some((pattern) => pattern.test(text));
      })
      .map((file) => file.split(sep).join("/"));

    expect(offenders).toEqual([]);
  });

  it("finds the helper's own write", () => {
    const text = readFileSync(join(SRC_ROOT, HELPER_FILE), "utf8");

    expect(VAULT_WRITE_PATTERNS.some((pattern) => pattern.test(text))).toBe(
      true,
    );
  });
});

describe("vault writes from two writers", () => {
  const key_set = (name: string) => ({
    ratchet_identity_key: `${name}-key`,
    ratchet_identity_public: `${name}-public`,
    ratchet_signed_prekey: `${name}-prekey`,
    ratchet_signed_prekey_public: `${name}-prekey-public`,
  });

  it("keeps the first replacement when both writers replace the identity key", () => {
    const base = { ...base_vault(), previous_keys: ["older"] };
    const merged = merge_vault_for_write(
      {
        ...base,
        identity_key: "first",
        previous_keys: ["identity", "older"],
      },
      base,
      {
        ...base,
        identity_key: "second",
        previous_keys: ["identity", "older"],
      },
    );

    expect(merged.identity_key).toBe("second");
    expect([...(merged.previous_keys ?? [])].sort()).toEqual([
      "first",
      "identity",
      "older",
    ]);
  });

  it("adds no history when one writer replaces the identity key", () => {
    const base = base_vault();
    const changed = { ...base, identity_key: "second" };

    expect(
      merge_vault_for_write(base, base, changed).previous_keys ?? [],
    ).toEqual([]);
    expect(
      merge_vault_for_write(changed, base, {
        ...base,
        recovery_codes: ["c9"],
      }).previous_keys ?? [],
    ).toEqual([]);
  });

  it("keeps the server history and replay records for a copy without a base", () => {
    const server_copy = {
      ...base_vault(),
      identity_key: "newer",
      previous_keys: ["identity", "older"],
      legacy_identity_keys: ["legacy-one"],
      ratchet_previous_keys: [key_set("one"), key_set("two")],
      lane_replay: "v1;server",
    } as unknown as EncryptedVault;
    const merged = merge_vault_for_write(server_copy, null, {
      ...base_vault(),
      previous_keys: ["older"],
      legacy_identity_keys: [],
      ratchet_previous_keys: [key_set("two")],
      lane_replay: "v1;stale",
    } as unknown as EncryptedVault);

    expect(merged.identity_key).toBe("newer");
    expect([...(merged.previous_keys ?? [])].sort()).toEqual([
      "identity",
      "older",
    ]);
    expect(merged.legacy_identity_keys).toEqual(["legacy-one"]);
    expect(
      merged.ratchet_previous_keys
        ?.map((set) => set.ratchet_identity_public)
        .sort(),
    ).toEqual(["one-public", "two-public"]);
    expect((merged as unknown as Record<string, unknown>).lane_replay).toBe(
      "v1;server",
    );
  });

  const large_sets = (name: string, count: number) =>
    Array.from({ length: count }, (_, i) => ({
      ...key_set(`${name}-${i}`),
      ratchet_identity_key: `${name}-${i}-key`.padEnd(5500, "."),
    }));
  const publics = (vault: EncryptedVault) =>
    (vault.ratchet_previous_keys ?? [])
      .map((set) => set.ratchet_identity_public)
      .sort();

  it("keeps every key set of both writers in a large history", () => {
    const base = {
      ...base_vault(),
      ratchet_previous_keys: large_sets("held", 87),
    } as unknown as EncryptedVault;
    const with_added = (name: string) =>
      ({
        ...base,
        ratchet_previous_keys: [
          ...large_sets(name, 3),
          ...(base.ratchet_previous_keys ?? []),
        ],
      }) as unknown as EncryptedVault;
    const merged = merge_vault_for_write(
      with_added("server"),
      base,
      with_added("device"),
    );

    expect(publics(merged)).toEqual(
      [
        ...large_sets("held", 87),
        ...large_sets("server", 3),
        ...large_sets("device", 3),
      ]
        .map((set) => set.ratchet_identity_public)
        .sort(),
    );
  });

  it("keeps the overwritten key set next to a large history", () => {
    const base = {
      ...base_vault(),
      ...key_set("current"),
      ratchet_previous_keys: large_sets("held", 87),
    } as unknown as EncryptedVault;
    const merged = merge_vault_for_write(base, base, {
      ...base,
      ...key_set("next"),
    } as unknown as EncryptedVault);

    expect(merged.ratchet_identity_public).toBe("next-public");
    expect(merged.ratchet_previous_keys).toHaveLength(88);
    expect(publics(merged)).toContain("current-public");
  });

  it("keeps the current keys of the server for a copy without a base", () => {
    const server_copy = {
      ...base_vault(),
      ...key_set("current"),
      identity_key: "newer",
      previous_keys: ["older"],
    } as unknown as EncryptedVault;
    const merged = merge_vault_for_write(server_copy, null, {
      ...base_vault(),
      ...key_set("stale"),
      identity_key: "stale",
    } as unknown as EncryptedVault);

    expect(merged.identity_key).toBe("newer");
    expect(merged.ratchet_identity_public).toBe("current-public");
    expect(merged.ratchet_identity_key).toBe("current-key");
    expect(merged.previous_keys).toEqual(["stale", "older"]);
    expect(publics(merged)).toEqual(["stale-public"]);
  });

  it("takes the keys of a copy without a base when the server has none", () => {
    const merged = merge_vault_for_write(base_vault(), null, {
      ...base_vault(),
      ...key_set("device"),
    } as unknown as EncryptedVault);

    expect(merged.ratchet_identity_public).toBe("device-public");
  });

  it(
    "keeps restored key sets when another device saves later",
    LONG_TEST,
    async () => {
      const base = {
        ...base_vault(),
        ratchet_previous_keys: large_sets("held", 84),
      } as unknown as EncryptedVault;
      const restored = {
        ...base,
        ratchet_previous_keys: restore_key_history(base, [
          large_sets("archived", 10) as unknown as RatchetKeySet[],
        ]).kept,
      } as EncryptedVault;

      await put_server_vault(base);
      expect(
        (
          await write_vault_merged({
            next: restored,
            base,
            passphrase: PASSWORD,
          })
        ).status,
      ).toBe("written");

      const later = await write_vault_merged({
        next: { ...base, recovery_codes: ["c9"] },
        base,
        passphrase: PASSWORD,
      });

      expect(later.status).toBe("written");
      expect(later.status === "written" && publics(later.vault)).toEqual(
        publics(restored),
      );
      expect(publics(restored)).toContain("archived-0-public");
    },
  );

  it(
    "goes past the full history only by the set a save replaces",
    LONG_TEST,
    async () => {
      const current = (name: string) => ({
        ...key_set(name),
        ratchet_identity_key: `${name}-key`.padEnd(5500, "."),
        ratchet_signed_prekey: `${name}-prekey`,
      });
      const base = {
        ...base_vault(),
        ...current("current"),
        ratchet_previous_keys: large_sets("held", 87),
      } as unknown as EncryptedVault;
      const replaced = (...added: unknown[]) =>
        ({
          ...base,
          ...current("renewed"),
          ratchet_previous_keys: [
            current("current"),
            ...added,
            ...(base.ratchet_previous_keys ?? []),
          ],
        }) as unknown as EncryptedVault;

      await put_server_vault(base);
      server.bodies = [];

      expect(
        await write_vault_merged({
          next: replaced(current("unrelated")),
          base,
          passphrase: PASSWORD,
        }),
      ).toEqual({ status: "failed", error: "key_history_full" });
      expect(server.bodies).toHaveLength(0);

      const written = await write_vault_merged({
        next: replaced(),
        base,
        passphrase: PASSWORD,
      });

      expect(written.status).toBe("written");
      expect(
        written.status === "written" &&
          written.vault.ratchet_previous_keys?.length,
      ).toBe(88);

      const huge = {
        ...base,
        ratchet_previous_keys: large_sets("held", 135),
      } as unknown as EncryptedVault;

      await put_server_vault(huge);

      expect(
        await write_vault_merged({
          next: {
            ...huge,
            ...current("renewed"),
            ratchet_previous_keys: [
              current("current"),
              ...(huge.ratchet_previous_keys ?? []),
            ],
          } as unknown as EncryptedVault,
          base: huge,
          passphrase: PASSWORD,
        }),
      ).toEqual({ status: "failed", error: "key_history_full" });
    },
  );

  it(
    "refuses a merge that outgrows the history and still saves the rest",
    LONG_TEST,
    async () => {
      const base = {
        ...base_vault(),
        ratchet_previous_keys: large_sets("held", 85),
      } as unknown as EncryptedVault;
      const server_copy = {
        ...base,
        ratchet_previous_keys: [
          ...large_sets("server", 2),
          ...large_sets("held", 85),
        ],
      } as unknown as EncryptedVault;
      const with_added = {
        ...base,
        ratchet_previous_keys: [
          ...large_sets("device", 2),
          ...(base.ratchet_previous_keys ?? []),
        ],
      } as unknown as EncryptedVault;

      await put_server_vault(server_copy);
      const before = server.vault;

      server.bodies = [];

      expect(
        await write_vault_merged({
          next: with_added,
          base,
          passphrase: PASSWORD,
        }),
      ).toEqual({ status: "failed", error: "key_history_full" });
      expect(server.bodies).toHaveLength(0);
      expect(server.vault).toBe(before);

      const unrelated = await write_vault_merged({
        next: { ...base, recovery_codes: ["c9"] },
        base,
        passphrase: PASSWORD,
      });

      expect(unrelated.status).toBe("written");
      expect(
        unrelated.status === "written" && publics(unrelated.vault),
      ).toEqual(publics(server_copy));

      const over_limit = {
        ...base,
        ratchet_previous_keys: large_sets("server", 95),
      } as unknown as EncryptedVault;

      await put_server_vault(over_limit);

      const unchanged = await write_vault_merged({
        next: { ...over_limit, recovery_codes: ["c10"] },
        base: over_limit,
        passphrase: PASSWORD,
      });

      expect(unchanged.status).toBe("written");
    },
  );

  it.each(["next to", "instead of"])(
    "saves without a copy that differs on this device when a long history holds it %s the stored one",
    async (place) => {
      const held = large_sets("held", 95);
      const device_prekey = "another-prekey-on-this-device";
      const copy = { ...held[0], ratchet_signed_prekey: device_prekey };
      const base = {
        ...base_vault(),
        ratchet_previous_keys: held,
      } as unknown as EncryptedVault;
      const device_sets =
        place === "next to" ? [copy, ...held] : [copy, ...held.slice(1)];

      await put_server_vault(base);

      const written = await write_vault_merged({
        next: {
          ...base,
          recovery_codes: ["c9"],
          ratchet_previous_keys: device_sets,
        } as unknown as EncryptedVault,
        base,
        passphrase: PASSWORD,
      });
      const prekeys = (vault: EncryptedVault | null) =>
        (vault?.ratchet_previous_keys ?? [])
          .map((set) => set.ratchet_signed_prekey)
          .sort();

      expect(written.status).toBe("written");

      const saved = await read_server_vault();

      expect(saved.recovery_codes).toEqual(["c9"]);
      expect(prekeys(saved)).toEqual(prekeys(base));
      expect(written.status === "written" && prekeys(written.vault)).toEqual(
        prekeys(base),
      );
      expect(prekeys(get_vault_from_memory())).toContain(device_prekey);

      const on_device = get_vault_from_memory()!;
      const later = await write_vault_merged({
        next: { ...on_device, recovery_codes: ["c10"] },
        base: on_device,
        passphrase: PASSWORD,
      });

      expect(later.status).toBe("written");
      expect(prekeys(await read_server_vault())).toEqual(prekeys(base));
      expect(prekeys(get_vault_from_memory())).toContain(device_prekey);
    },
    LONG_TEST.timeout,
  );

  it(
    "sends a write once when it would drop a published key",
    LONG_TEST,
    async () => {
      const local = stale_local_vault();

      await put_server_vault(local);
      server.bodies = [];
      server.dropped_key = true;

      try {
        const result = await write_vault_merged({
          next: { ...local, recovery_codes: ["c4"] },
          base: local,
          passphrase: PASSWORD,
          user_id: USER_ID,
        });

        expect(result.status).toBe("failed");
        expect(server.bodies).toHaveLength(1);
      } finally {
        server.dropped_key = false;
      }
    },
  );
});
