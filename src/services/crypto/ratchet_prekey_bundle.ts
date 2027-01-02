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
import {
  is_reauth_required,
  to_reauth_proof,
  type ReauthProof,
} from "../api/step_up";
import { api_client } from "../api/client";
import { get_current_account } from "../account_manager";

import { array_to_base64 } from "./base64";
import { type EncryptedVault } from "./key_manager";
import {
  PINNED_FINGERPRINTS,
  base64_to_array as core_base64_to_array,
  compute_hash,
  pin_fingerprint,
  verify_pinned_fingerprint,
} from "./key_manager_core";
import { sign_ratchet_prekey_bundle } from "./key_manager_pgp";
import { request_bundle_step_up } from "./prekey_bundle_step_up";
import { select_published_signing_key } from "./published_signing_key";
import {
  get_passphrase_from_memory,
  get_vault_from_memory,
  on_keys_ready,
} from "./memory_key_store";
import { get_pinned_identity_fingerprint } from "./ratchet_identity_pin";
import { type PrekeyBundle } from "./x3dh";

import { HASH_ALG } from "@/services/crypto/constants";
import { load_openpgp } from "@/services/crypto/openpgp_loader";

export async function detect_identity_pin_drift(
  pin_id: string,
  kem_identity_key: string,
): Promise<void> {
  try {
    if (!pin_id || !kem_identity_key) {
      return;
    }

    const fingerprint = await compute_hash(
      core_base64_to_array(kem_identity_key),
    );

    const namespaced_pin_id = `ratchet_identity:${pin_id}`;

    if (!PINNED_FINGERPRINTS.has(namespaced_pin_id)) {
      const persisted = await get_pinned_identity_fingerprint(pin_id);

      pin_fingerprint(namespaced_pin_id, persisted ?? fingerprint, "identity");

      if (!persisted) {
        return;
      }
    }

    const matches = await verify_pinned_fingerprint(
      namespaced_pin_id,
      fingerprint,
    );

    if (!matches && import.meta.env.DEV) {
      console.warn(
        `ratchet identity pin drift detected for ${pin_id} (fp ${fingerprint.slice(0, 8)})`,
      );
    }
  } catch {
    /* best-effort detection only */
  }
}

const RATCHET_MISS_TTL_MS = 5 * 60 * 1000;
const ratchet_lookup_misses = new Map<string, number>();

function is_recent_ratchet_miss(path: string): boolean {
  const missed_at = ratchet_lookup_misses.get(path);

  if (missed_at === undefined) return false;
  if (Date.now() - missed_at < RATCHET_MISS_TTL_MS) return true;
  ratchet_lookup_misses.delete(path);

  return false;
}

function note_ratchet_lookup(path: string, status: number | undefined): void {
  if (status === 404) ratchet_lookup_misses.set(path, Date.now());
  else ratchet_lookup_misses.delete(path);
}

const failed_bundle_lookups = new Set<string>();

export function clear_ratchet_lookup_misses(): void {
  ratchet_lookup_misses.clear();
}

interface RatchetIdentity {
  user_id: string;
  kem_identity_key: string;
  signed_prekey: string;
  signed_prekey_signature: string;
  pq_kem_public_key?: string | null;
  address_scoped?: boolean | null;
}

function lookup_params(email?: string, address_scope = false): string {
  if (!email) return "";

  const scope = address_scope ? "&scope=address" : "";

  return `?email=${encodeURIComponent(email)}${scope}`;
}

export async function fetch_ratchet_identity(
  username: string,
  email?: string,
  address_scope = false,
): Promise<RatchetIdentity | null> {
  const params = lookup_params(email, address_scope);
  const path = `/crypto/v1/ratchet/identity/${encodeURIComponent(username)}${params}`;

  if (is_recent_ratchet_miss(path)) return null;

  const response = await api_client.get<RatchetIdentity>(path);

  note_ratchet_lookup(path, response.status);

  if (response.error || !response.data) {
    return null;
  }

  return response.data;
}

export function is_address_identity_absent(
  username: string,
  email: string,
): boolean {
  return is_recent_ratchet_miss(
    `/crypto/v1/ratchet/identity/${encodeURIComponent(username)}${lookup_params(email, true)}`,
  );
}

function bundle_path(
  username: string,
  email: string | undefined,
  address_scope: boolean,
): string {
  return `/crypto/v1/ratchet/prekey-bundle/${encodeURIComponent(username)}${lookup_params(email, address_scope)}`;
}

export function is_prekey_bundle_absent(
  username: string,
  email: string,
): boolean {
  return is_recent_ratchet_miss(bundle_path(username, email, true));
}

export function did_prekey_bundle_lookup_fail(
  username: string,
  email: string,
): boolean {
  return [true, false].some((address_scope) =>
    failed_bundle_lookups.has(bundle_path(username, email, address_scope)),
  );
}

export async function fetch_prekey_bundle(
  username: string,
  email?: string,
  address_scope = false,
): Promise<PrekeyBundle | null> {
  const path = bundle_path(username, email, address_scope);

  if (address_scope) {
    failed_bundle_lookups.delete(bundle_path(username, email, false));
  }

  if (is_recent_ratchet_miss(path)) return null;

  let response = await api_client.get<PrekeyBundle>(path);

  if ((response.error || !response.data) && response.code !== "NOT_FOUND") {
    response = await api_client.get<PrekeyBundle>(path);
  }

  note_ratchet_lookup(path, response.status);

  const is_missing = response.status === 404 || response.code === "NOT_FOUND";

  failed_bundle_lookups.delete(path);

  if (response.error || !response.data) {
    if (!is_missing) failed_bundle_lookups.add(path);

    return null;
  }

  return response.data;
}

interface RatchetIdentityHistoryEntry {
  kem_identity_key: string;
  first_published_at: string;
  last_published_at: string;
}

interface RatchetIdentityHistoryResponse {
  user_id: string;
  entries: RatchetIdentityHistoryEntry[];
  history_complete: boolean;
  address_scoped?: boolean | null;
}

export interface PublishedIdentityHistory {
  identity_keys: string[];
  history_complete: boolean;
  address_scoped?: boolean;
}

export async function fetch_published_identity_history(
  username: string,
  email?: string,
  address_scope = false,
): Promise<PublishedIdentityHistory | null> {
  const params = lookup_params(email, address_scope);
  const path = `/crypto/v1/ratchet/prekey-bundle/${encodeURIComponent(username)}/history${params}`;

  if (is_recent_ratchet_miss(path)) return null;

  const response = await api_client.get<RatchetIdentityHistoryResponse>(path);

  note_ratchet_lookup(path, response.status);

  if (response.error || !response.data) {
    return null;
  }

  const entries = Array.isArray(response.data.entries)
    ? response.data.entries
    : [];

  return {
    identity_keys: entries
      .map((entry) => entry?.kem_identity_key)
      .filter(
        (key): key is string => typeof key === "string" && key.length > 0,
      ),
    history_complete: response.data.history_complete === true,
    ...(response.data.address_scoped === true ? { address_scoped: true } : {}),
  };
}

async function legacy_prekey_signature(
  identity_public: string,
  signed_prekey_public: string,
): Promise<string> {
  const signature_input = new TextEncoder().encode(
    identity_public + signed_prekey_public,
  );
  const signature_hash = await crypto.subtle.digest(HASH_ALG, signature_input);

  return array_to_base64(new Uint8Array(signature_hash));
}

export async function select_bundle_signing_key(
  vault: EncryptedVault,
): Promise<string> {
  return (await select_published_signing_key(vault)) ?? vault.identity_key;
}

export interface UploadPrekeyBundleResult {
  ok: boolean;
  code?: string;
  error_message?: string;
}

export async function upload_prekey_bundle(
  vault: EncryptedVault,
): Promise<boolean> {
  return (await upload_prekey_bundle_result(vault)).ok;
}

let deferred_publish_unsubscribe: (() => void) | null = null;

function schedule_deferred_publish(): void {
  if (deferred_publish_unsubscribe) return;

  let armed = false;

  const unsubscribe = on_keys_ready(() => {
    if (!armed || !get_passphrase_from_memory()) return;

    deferred_publish_unsubscribe?.();
    deferred_publish_unsubscribe = null;

    const vault = get_vault_from_memory();

    if (!vault) return;

    void import("./ensure_ratchet_keys")
      .then(({ server_vault_holds_publish_keys }) =>
        server_vault_holds_publish_keys(vault),
      )
      .then((held) => (held ? upload_prekey_bundle_result(vault) : undefined))
      .catch(() => undefined);
  });

  deferred_publish_unsubscribe = unsubscribe;
  armed = true;
}

export async function upload_prekey_bundle_result(
  vault: EncryptedVault,
  proof?: ReauthProof,
  owner_user_id?: string,
): Promise<UploadPrekeyBundleResult> {
  if (!vault.ratchet_identity_public || !vault.ratchet_signed_prekey_public) {
    return { ok: false };
  }

  const passphrase = get_passphrase_from_memory();
  let signature: string;

  if (vault.identity_key && !passphrase) {
    schedule_deferred_publish();

    return { ok: false, code: "deferred" };
  }

  if (vault.identity_key && passphrase) {
    await load_openpgp();

    try {
      signature = await sign_ratchet_prekey_bundle(
        await select_bundle_signing_key(vault),
        passphrase,
        vault.ratchet_identity_public,
        vault.ratchet_signed_prekey_public,
        vault.ratchet_pq_identity_public ?? null,
      );
    } catch {
      signature = await legacy_prekey_signature(
        vault.ratchet_identity_public,
        vault.ratchet_signed_prekey_public,
      );
    }
  } else {
    signature = await legacy_prekey_signature(
      vault.ratchet_identity_public,
      vault.ratchet_signed_prekey_public,
    );
  }

  if (
    owner_user_id &&
    (await get_current_account())?.user?.id !== owner_user_id
  ) {
    return { ok: false, code: "account_changed" };
  }

  const response = await api_client.put("/crypto/v1/ratchet/prekey-bundle", {
    kem_identity_key: vault.ratchet_identity_public,
    signed_prekey: vault.ratchet_signed_prekey_public,
    signed_prekey_signature: signature,
    one_time_prekeys: [],
    pq_kem_public_key: vault.ratchet_pq_identity_public ?? null,
    ...proof,
  });

  const refused = is_reauth_required(response.server_code ?? response.code);

  if (refused && !proof) {
    const identity_key = vault.ratchet_identity_public;

    request_bundle_step_up(identity_key, async (credentials) => {
      const current = get_vault_from_memory();

      if (current?.ratchet_identity_public !== identity_key) return false;

      const { server_vault_holds_publish_keys } =
        await import("./ensure_ratchet_keys");

      if (!(await server_vault_holds_publish_keys(current))) return false;

      const result = await upload_prekey_bundle_result(
        current,
        to_reauth_proof(credentials),
        owner_user_id,
      );

      return result.ok;
    });
  }

  return {
    ok: !response.error,
    code: refused ? "STEP_UP_REQUIRED" : response.code,
    error_message: response.error,
  };
}
