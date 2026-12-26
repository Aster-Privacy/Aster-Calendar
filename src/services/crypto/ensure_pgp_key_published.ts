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
import { load_openpgp } from "@/services/crypto/openpgp_loader";
import { api_client } from "@/services/api/client";
import { republish_pgp_key } from "@/services/api/key_rotation";
import { prepare_pgp_key_data } from "@/services/crypto/key_manager";
import { is_known_bad_key } from "@/services/crypto/pgp_key_policy";
import { get_current_account } from "@/services/account_manager";
import {
  get_vault_from_memory,
  get_passphrase_from_memory,
  is_vault_owned_by,
} from "@/services/crypto/memory_key_store";
import {
  capture_publish_owner_check,
  type PublishOwnerCheck,
} from "@/services/crypto/publish_owner";

const PGP_PRIVATE_KEY_HEADER = "-----BEGIN PGP PRIVATE KEY";

const attempted_account_ids = new Set<string>();

export function reset_pgp_publish_attempt(): void {
  attempted_account_ids.clear();
}

export type PgpPublishHealResult =
  "already_published" | "healed" | "no_local_key" | "skipped" | "failed";

export async function ensure_pgp_key_published(options?: {
  force?: boolean;
}): Promise<PgpPublishHealResult> {
  const owner_is_current = await capture_publish_owner_check();
  const account = await get_current_account().catch(() => null);
  const account_id = account?.user?.id;

  if (!account_id) return "skipped";
  if (!options?.force && attempted_account_ids.has(account_id)) {
    return "skipped";
  }

  const vault = get_vault_from_memory();
  const passphrase = get_passphrase_from_memory();

  if (
    vault &&
    !vault.identity_key &&
    passphrase &&
    is_vault_owned_by(account_id)
  ) {
    return install_identity_key_when_unpublished(
      account_id,
      account?.user?.email ?? null,
      account?.user?.display_name ?? null,
    );
  }

  if (!vault?.identity_key || !passphrase) return "skipped";
  if (!vault.identity_key.trimStart().startsWith(PGP_PRIVATE_KEY_HEADER)) {
    return "no_local_key";
  }

  const existing = await api_client
    .get("/crypto/v1/encryption/pgp-key")
    .catch(() => null);

  if (!existing) return "skipped";
  if (existing.data) {
    await heal_published_key_addresses(
      existing.data,
      account?.user?.email ?? null,
      account?.user?.display_name ?? null,
    );

    return "already_published";
  }
  if (existing.code !== "NOT_FOUND") return "skipped";

  const state = await identity_key_state(vault.identity_key);

  if (state === "unreadable") return "failed";

  const healed =
    state === "publishable"
      ? await republish_identity_key(
          vault.identity_key,
          passphrase,
          owner_is_current,
        )
      : await rekey_unpublishable_identity_key(
          account?.user?.email ?? null,
          account?.user?.display_name ?? null,
        );

  if (healed) {
    attempted_account_ids.add(account_id);

    return "healed";
  }

  return "failed";
}

async function heal_published_key_addresses(
  published: unknown,
  user_email: string | null,
  user_name: string | null,
): Promise<void> {
  const armored = (published as { public_key_armored?: unknown })
    .public_key_armored;

  if (!user_email || typeof armored !== "string" || !armored) return;

  try {
    const { ensure_published_key_has_account_addresses } =
      await import("@/services/pgp_uid_service");

    await ensure_published_key_has_account_addresses(
      armored,
      user_email,
      user_name ?? "",
    );
  } catch {
    return;
  }
}

async function install_identity_key_when_unpublished(
  account_id: string,
  user_email: string | null,
  user_name: string | null,
): Promise<PgpPublishHealResult> {
  const existing = await api_client
    .get("/crypto/v1/encryption/pgp-key")
    .catch(() => null);

  if (!existing) return "skipped";
  if (existing.data) return "no_local_key";
  if (existing.code !== "NOT_FOUND") return "skipped";

  const { install_missing_identity_key } =
    await import("@/services/crypto/install_missing_identity_key");

  if (await install_missing_identity_key(user_email, user_name)) {
    attempted_account_ids.add(account_id);

    return "healed";
  }

  return "failed";
}

async function rekey_unpublishable_identity_key(
  user_email: string | null,
  user_name: string | null,
): Promise<boolean> {
  const { rekey_pgp_if_needed } = await import("@/services/pgp_rekey_service");

  return rekey_pgp_if_needed(user_email, user_name);
}

type IdentityKeyState = "publishable" | "known_bad" | "unreadable";

async function identity_key_state(
  armored_identity_key: string,
): Promise<IdentityKeyState> {
  const openpgp = await load_openpgp();

  try {
    const private_key = await openpgp.readPrivateKey({
      armoredKey: armored_identity_key,
    });

    return is_known_bad_key(private_key) ? "known_bad" : "publishable";
  } catch {
    return "unreadable";
  }
}

export async function republish_identity_key(
  armored_identity_key: string,
  passphrase: string,
  owner_is_current: PublishOwnerCheck,
): Promise<boolean> {
  const openpgp = await load_openpgp();

  try {
    const private_key = await openpgp.readPrivateKey({
      armoredKey: armored_identity_key,
    });

    if (is_known_bad_key(private_key)) return false;

    const public_key_armored = private_key.toPublic().armor();

    const pgp_key_data = await prepare_pgp_key_data(
      {
        public_key: public_key_armored,
        secret_key: armored_identity_key,
        fingerprint: private_key.getFingerprint().toUpperCase(),
      },
      passphrase,
    );

    if (!(await owner_is_current())) return false;

    const result = await republish_pgp_key(
      pgp_key_data as unknown as Record<string, unknown>,
    );

    return result.data?.success === true;
  } catch {
    return false;
  }
}
