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
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  account_id: "u1",
  signed_in: true,
  record_read: "ok" as "ok" | "throws" | "unreadable",
  record_write_fails: false,
  before_record_read: null as (() => Promise<void>) | null,
  store: new Map<string, unknown>(),
  current_master: new Uint8Array(32),
  earlier_master: new Uint8Array(32),
  api_get: vi.fn(),
  api_post: vi.fn(),
}));

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: h.api_get,
    post: h.api_post,
    delete: vi.fn(async () => ({ data: { success: true } })),
  },
}));

vi.mock("./memory_key_store", () => ({
  get_vault_from_memory: () => null,
  has_vault_in_memory: () => h.signed_in,
  get_derived_encryption_key: () =>
    h.signed_in ? h.current_master.slice() : null,
}));

vi.mock("./encrypted_storage", () => ({
  encrypted_get: async (key: string) => {
    if (key.startsWith("prekey_public_record_")) {
      const found = structuredClone(h.store.get(key) ?? null);

      await h.before_record_read?.();
      if (h.record_read === "throws") throw new Error("read failed");
      if (h.record_read === "unreadable") return null;

      return found;
    }

    return h.store.has(key) ? structuredClone(h.store.get(key)) : null;
  },
  encrypted_has: async (key: string) => h.store.has(key),
  encrypted_set: async (key: string, value: unknown) => {
    if (!h.signed_in) throw new Error("No encryption key available");
    if (h.record_write_fails && key.startsWith("prekey_public_record_")) {
      throw new Error("write failed");
    }

    h.store.set(key, structuredClone(value));
  },
  encrypted_delete: async (key: string) => {
    h.store.delete(key);
  },
}));

vi.mock("./ratchet_sync", () => ({
  derive_ratchet_encryption_key: async (master: Uint8Array) =>
    crypto.subtle.importKey("raw", master.slice(), "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]),
  derive_ratchet_encryption_key_from_base: async () => ({}) as CryptoKey,
}));

vi.mock("./legacy_keks", () => ({
  decrypt_with_legacy_derived_keys: async (
    _derive: unknown,
    ciphertext: BufferSource,
    iv: BufferSource,
    additional_data?: BufferSource,
  ) => {
    const key = await crypto.subtle.importKey(
      "raw",
      h.earlier_master.slice(),
      "AES-GCM",
      false,
      ["decrypt"],
    );

    try {
      return await crypto.subtle.decrypt(
        additional_data
          ? { name: "AES-GCM", iv, additionalData: additional_data }
          : { name: "AES-GCM", iv },
        key,
        ciphertext,
      );
    } catch {
      return null;
    }
  },
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => h.account_id,
}));

import { array_to_base64, base64_to_array } from "./base64";
import {
  load_ec_one_time_secret,
  reset_ec_one_time_missing_cache,
  save_ec_one_time_secret,
} from "./ec_prekey_store";
import {
  delete_pq_secret,
  load_pq_secret,
  save_pq_secrets_bulk,
} from "./pq_prekey_store";

const PQ_UPLOAD_ROUTE = "/crypto/v1/ratchet/pq-secret";

interface SealedUpload {
  key_id: number;
  encrypted_secret: string;
  secret_nonce: string;
}

let next_key_id = 7100;

function fresh_key_id(): number {
  next_key_id += 1;

  return next_key_id;
}

function fresh_pq_secret(): Uint8Array {
  return ml_kem768.keygen().secretKey;
}

async function fresh_ec_secret(): Promise<string> {
  const keypair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"],
  );
  const jwk = await crypto.subtle.exportKey("jwk", keypair.privateKey);

  return jwk.d!;
}

function ec_scalar(d: string): Uint8Array {
  return base64_to_array(`${d.replace(/-/g, "+").replace(/_/g, "/")}=`);
}

async function serve_row(
  key_id: number,
  secret: Uint8Array,
  master: Uint8Array = h.current_master,
): Promise<void> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey(
    "raw",
    master.slice(),
    "AES-GCM",
    false,
    ["encrypt"],
  );
  const sealed = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    secret,
  );

  h.api_get.mockResolvedValue({
    data: {
      key_id,
      encrypted_secret: array_to_base64(new Uint8Array(sealed)),
      secret_nonce: array_to_base64(iv),
    },
  });
}

async function open_bound_upload(upload: SealedUpload): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    h.current_master.slice(),
    "AES-GCM",
    false,
    ["decrypt"],
  );
  const opened = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: base64_to_array(upload.secret_nonce),
      additionalData: new TextEncoder().encode(
        `aster-prekey-secret:pq:v1:${upload.key_id}`,
      ),
    },
    key,
    base64_to_array(upload.encrypted_secret),
  );

  return new Uint8Array(opened);
}

function single_uploads(): SealedUpload[] {
  return h.api_post.mock.calls
    .filter(([path]) => path === PQ_UPLOAD_ROUTE)
    .map(([, body]) => body as SealedUpload);
}

function pq_record(key_id: number): string {
  return `pq_prekey_secret_u1_${key_id}`;
}

function ec_record(key_id: number): string {
  return `ec_one_time_prekey_secret_u1_${key_id}`;
}

async function flush(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

function hold_record_read(): { reached: Promise<void>; release: () => void } {
  let release = (): void => undefined;
  let mark_reached = (): void => undefined;
  const reached = new Promise<void>((resolve) => {
    mark_reached = resolve;
  });
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  h.before_record_read = async () => {
    mark_reached();
    await released;
  };

  return { reached, release: () => release() };
}

function install_locks(request: unknown): void {
  Object.defineProperty(navigator, "locks", {
    value: { request },
    configurable: true,
  });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "locks");
});

beforeEach(() => {
  h.store.clear();
  h.account_id = "u1";
  h.signed_in = true;
  h.record_read = "ok";
  h.record_write_fails = false;
  h.before_record_read = null;
  crypto.getRandomValues(h.current_master);
  crypto.getRandomValues(h.earlier_master);
  h.api_get.mockReset();
  h.api_post.mockReset();
  h.api_post.mockResolvedValue({ data: { success: true } });
  reset_ec_one_time_missing_cache();
});

describe("pq rows sealed without a key id", () => {
  for (const source of ["current", "earlier"] as const) {
    it(`leaves a key unavailable when its ${source} key row holds another secret`, async () => {
      const wanted = fresh_key_id();
      const other = fresh_key_id();
      const other_secret = fresh_pq_secret();

      await save_pq_secrets_bulk([
        { key_id: wanted, secret: fresh_pq_secret() },
        { key_id: other, secret: other_secret },
      ]);
      h.store.delete(pq_record(wanted));
      await serve_row(
        wanted,
        other_secret,
        source === "current" ? h.current_master : h.earlier_master,
      );

      expect(await load_pq_secret(wanted)).toBeNull();
      await flush();

      expect(h.store.has(pq_record(wanted))).toBe(false);
      expect(single_uploads()).toHaveLength(0);
      expect(await load_pq_secret(other)).toEqual(other_secret);
    });
  }

  it("leaves an unrecorded key unavailable when its row holds a recorded secret", async () => {
    const wanted = fresh_key_id();
    const other = fresh_key_id();
    const other_secret = fresh_pq_secret();

    await save_pq_secrets_bulk([{ key_id: other, secret: other_secret }]);
    await serve_row(wanted, other_secret);

    expect(await load_pq_secret(wanted)).toBeNull();
    await flush();

    expect(h.store.has(pq_record(wanted))).toBe(false);
    expect(single_uploads()).toHaveLength(0);
  });

  it("opens, keeps and upgrades a row that matches the recorded key", async () => {
    const key_id = fresh_key_id();
    const secret = fresh_pq_secret();

    await save_pq_secrets_bulk([{ key_id, secret }]);
    h.store.delete(pq_record(key_id));
    await serve_row(key_id, secret);

    expect(await load_pq_secret(key_id)).toEqual(secret);
    await flush();

    expect(h.store.has(pq_record(key_id))).toBe(true);

    const uploads = single_uploads();

    expect(uploads).toHaveLength(1);
    expect(uploads[0].key_id).toBe(key_id);
    expect(await open_bound_upload(uploads[0])).toEqual(secret);
  });

  it("still opens a row when no key is recorded for it", async () => {
    const key_id = fresh_key_id();
    const secret = fresh_pq_secret();

    await save_pq_secrets_bulk([
      { key_id: fresh_key_id(), secret: fresh_pq_secret() },
    ]);
    await serve_row(key_id, secret);

    expect(await load_pq_secret(key_id)).toEqual(secret);
    await flush();
  });

  it("does not record a key from a fetched row", async () => {
    const key_id = fresh_key_id();
    const later_secret = fresh_pq_secret();

    await serve_row(key_id, fresh_pq_secret());
    await load_pq_secret(key_id);
    h.store.delete(pq_record(key_id));
    await serve_row(key_id, later_secret);

    expect(await load_pq_secret(key_id)).toEqual(later_secret);
    await flush();
  });

  it("drops the recorded key together with the secret", async () => {
    const key_id = fresh_key_id();

    await save_pq_secrets_bulk([{ key_id, secret: fresh_pq_secret() }]);
    await delete_pq_secret(key_id);

    expect(h.store.size).toBe(0);
  });
});

describe("one-time rows sealed without a key id", () => {
  it("leaves a key unavailable when its row holds another secret", async () => {
    const wanted = fresh_key_id();
    const other = fresh_key_id();
    const other_secret = await fresh_ec_secret();

    await save_ec_one_time_secret(wanted, await fresh_ec_secret());
    await save_ec_one_time_secret(other, other_secret);
    h.store.delete(ec_record(wanted));
    await serve_row(wanted, ec_scalar(other_secret));

    expect(await load_ec_one_time_secret(wanted)).toBeNull();
    expect(h.store.has(ec_record(wanted))).toBe(false);
    expect((await load_ec_one_time_secret(other))?.d).toBe(other_secret);
  });

  it("leaves an unrecorded key unavailable when its row holds a recorded secret", async () => {
    const wanted = fresh_key_id();
    const other_secret = await fresh_ec_secret();

    await save_ec_one_time_secret(fresh_key_id(), other_secret);
    await serve_row(wanted, ec_scalar(other_secret));

    expect(await load_ec_one_time_secret(wanted)).toBeNull();
    expect(h.store.has(ec_record(wanted))).toBe(false);
  });

  it("opens and keeps a row that matches the recorded key", async () => {
    const key_id = fresh_key_id();
    const secret = await fresh_ec_secret();

    await save_ec_one_time_secret(key_id, secret);
    h.store.delete(ec_record(key_id));
    await serve_row(key_id, ec_scalar(secret));

    expect((await load_ec_one_time_secret(key_id))?.d).toBe(secret);
    expect(h.store.has(ec_record(key_id))).toBe(true);
  });

  it("still opens a row when no key is recorded for it", async () => {
    const key_id = fresh_key_id();
    const secret = await fresh_ec_secret();

    await save_ec_one_time_secret(fresh_key_id(), await fresh_ec_secret());
    await serve_row(key_id, ec_scalar(secret));

    expect((await load_ec_one_time_secret(key_id))?.d).toBe(secret);
  });

  it("records every key saved at the same time", async () => {
    const secrets = await Promise.all([1, 2, 3].map(() => fresh_ec_secret()));
    const ids = secrets.map(() => fresh_key_id());

    const held = hold_record_read();
    const saves: Promise<void>[] = [];

    for (const [i, key_id] of ids.entries()) {
      saves.push(save_ec_one_time_secret(key_id, secrets[i]));
      await vi.waitFor(() => expect(h.store.has(ec_record(key_id))).toBe(true));
    }

    await held.reached;
    await flush();
    expect(h.store.has("prekey_public_record_ec_u1")).toBe(false);
    held.release();
    await Promise.all(saves);

    for (const secret of secrets) {
      const wanted = fresh_key_id();

      await serve_row(wanted, ec_scalar(secret));
      expect(await load_ec_one_time_secret(wanted)).toBeNull();
    }
  });
});

describe("record storage", () => {
  for (const outcome of ["throws", "unreadable"] as const) {
    it(`keeps earlier entries when a read during a save ${outcome === "throws" ? "fails" : "returns nothing for a stored record"}`, async () => {
      const earlier_secret = await fresh_ec_secret();
      const key_id = fresh_key_id();
      const secret = await fresh_ec_secret();
      const wanted = fresh_key_id();

      await save_ec_one_time_secret(fresh_key_id(), earlier_secret);
      h.record_read = outcome;
      await save_ec_one_time_secret(key_id, secret);
      h.record_read = "ok";

      expect((await load_ec_one_time_secret(key_id))?.d).toBe(secret);
      await serve_row(wanted, ec_scalar(earlier_secret));
      expect(await load_ec_one_time_secret(wanted)).toBeNull();
    });

    it(`still opens rows when the record read ${outcome === "throws" ? "fails" : "returns nothing"}`, async () => {
      const ec_id = fresh_key_id();
      const ec_secret = await fresh_ec_secret();
      const pq_id = fresh_key_id();
      const pq_secret = fresh_pq_secret();

      await save_ec_one_time_secret(ec_id, ec_secret);
      await save_pq_secrets_bulk([{ key_id: pq_id, secret: pq_secret }]);
      h.store.delete(ec_record(ec_id));
      h.store.delete(pq_record(pq_id));
      h.record_read = outcome;

      await serve_row(ec_id, ec_scalar(ec_secret));
      expect((await load_ec_one_time_secret(ec_id))?.d).toBe(ec_secret);
      await serve_row(pq_id, pq_secret);
      expect(await load_pq_secret(pq_id)).toEqual(pq_secret);
      await flush();
    });
  }

  it("still saves, uploads and opens keys when the record cannot be written", async () => {
    const ec_id = fresh_key_id();
    const ec_secret = await fresh_ec_secret();
    const pq_id = fresh_key_id();
    const pq_secret = fresh_pq_secret();

    h.record_write_fails = true;
    await save_ec_one_time_secret(ec_id, ec_secret);
    await save_pq_secrets_bulk([{ key_id: pq_id, secret: pq_secret }]);

    expect(h.api_post).toHaveBeenCalled();
    h.store.delete(ec_record(ec_id));
    h.store.delete(pq_record(pq_id));
    await serve_row(ec_id, ec_scalar(ec_secret));
    expect((await load_ec_one_time_secret(ec_id))?.d).toBe(ec_secret);
    await serve_row(pq_id, pq_secret);
    expect(await load_pq_secret(pq_id)).toEqual(pq_secret);
    await flush();
  });

  for (const change of ["account", "storage key"] as const) {
    it(`leaves the record as it was when the ${change} changes during a save`, async () => {
      await save_ec_one_time_secret(fresh_key_id(), await fresh_ec_secret());

      const before = structuredClone(h.store.get("prekey_public_record_ec_u1"));
      const held = hold_record_read();
      const saving = save_ec_one_time_secret(
        fresh_key_id(),
        await fresh_ec_secret(),
      );

      await held.reached;
      if (change === "account") h.account_id = "u2";
      else crypto.getRandomValues(h.current_master);
      held.release();
      await saving;

      expect(before).toBeDefined();
      expect(h.store.get("prekey_public_record_ec_u1")).toEqual(before);
      expect(h.store.has("prekey_public_record_ec_u2")).toBe(false);
    });
  }

  it("leaves nothing behind when sign-out happens during a save", async () => {
    const held = hold_record_read();
    const saving = save_ec_one_time_secret(
      fresh_key_id(),
      await fresh_ec_secret(),
    );

    await held.reached;
    h.signed_in = false;
    h.store.clear();
    held.release();
    await saving;

    expect(h.store.size).toBe(0);
  });

  it("keeps the entries two tabs save at the same time", async () => {
    let tail: Promise<unknown> = Promise.resolve();

    install_locks(
      (_name: string, _options: LockOptions, run: () => Promise<void>) => {
        const next = tail.then(run);

        tail = next.catch(() => undefined);

        return next;
      },
    );
    h.before_record_read = () =>
      new Promise((resolve) => setTimeout(resolve, 50));

    const secrets = await Promise.all([1, 2].map(() => fresh_ec_secret()));

    vi.resetModules();
    const first_tab = await import("./ec_prekey_store");

    vi.resetModules();
    const second_tab = await import("./ec_prekey_store");

    await Promise.all([
      first_tab.save_ec_one_time_secret(fresh_key_id(), secrets[0]),
      second_tab.save_ec_one_time_secret(fresh_key_id(), secrets[1]),
    ]);

    for (const secret of secrets) {
      const wanted = fresh_key_id();

      await serve_row(wanted, ec_scalar(secret));
      expect(await load_ec_one_time_secret(wanted)).toBeNull();
    }
  });

  it("still saves a key when another tab holds the record", async () => {
    const key_id = fresh_key_id();
    const secret = await fresh_ec_secret();

    install_locks(
      (_name: string, options: LockOptions) =>
        new Promise((_resolve, reject) => {
          options.signal?.addEventListener("abort", () =>
            reject(new Error("lock wait ended")),
          );
        }),
    );
    await save_ec_one_time_secret(key_id, secret);

    expect((await load_ec_one_time_secret(key_id))?.d).toBe(secret);
  });
});
