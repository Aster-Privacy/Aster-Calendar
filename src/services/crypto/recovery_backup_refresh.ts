//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//

import type { EncryptedVault } from "./key_manager";

import { get_codes_status, save_recovery_backup } from "../api/recovery";

import { build_backup_vault } from "./backup_unlocked_keys";
import {
  get_vault_account_epoch,
  get_vault_from_memory,
  get_vault_owner_id,
} from "./memory_key_store";
import {
  follows_interrupted_save,
  next_backup_generation,
} from "./recovery_backup_generation";
import { read_latest_vault, write_vault_merged } from "./vault_cas_write";
import { is_rolled_back_vault } from "./vault_generation";
import {
  clear_recovery_key,
  encrypt_vault_backup,
  generate_all_recovery_shares,
  generate_recovery_key,
  type RecoveryShareOptions,
} from "./recovery_key";

import { ignore_error } from "@/lib/ignore_error";

export function recovery_codes_of(vault: EncryptedVault): string[] {
  return (vault.recovery_codes ?? []).filter(
    (code) => typeof code === "string" && code.length > 0,
  );
}

async function current_set_share_options(): Promise<RecoveryShareOptions> {
  try {
    const status = (await get_codes_status({ skip_cache: true })).data;
    const salts = status?.verifier_salts ?? [];
    const first = salts[0];

    if (typeof first === "string" && salts.every((salt) => salt === first)) {
      return {
        verifier_salt: first,
        include_code_hash: status?.code_hash_optional !== true,
      };
    }
  } catch (caught) {
    ignore_error("services/crypto/recovery_backup_refresh:status", caught);
  }

  return { include_code_hash: true };
}

export async function refresh_recovery_backup(
  vault: EncryptedVault,
  passphrase: string,
  owner = get_vault_owner_id(),
): Promise<boolean> {
  const codes = recovery_codes_of(vault);
  const epoch = get_vault_account_epoch();
  const still_current = () =>
    epoch === get_vault_account_epoch() && get_vault_owner_id() === owner;

  if (!owner || !still_current() || codes.length === 0) return false;

  let previous = vault.recovery_backup_generation ?? 0;
  let interrupted = 0;

  try {
    if (next_backup_generation(vault, get_vault_from_memory(), 0, 0) === null) {
      return false;
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      const latest = previous ? await read_latest_vault(passphrase) : null;

      if (!still_current() || (previous && !latest?.vault_sha256)) return false;
      const base = latest?.vault ?? vault;

      if (latest && is_rolled_back_vault(owner, base)) return false;
      const active_codes = recovery_codes_of(base);

      if (
        active_codes.length !== codes.length ||
        codes.some((code, index) => code !== active_codes[index])
      ) return false;

      const next = next_backup_generation(
        base,
        get_vault_from_memory(),
        previous,
        interrupted,
      );

      if (next === null) return false;
      previous = base.recovery_backup_generation ?? 0;

      const binding = next ? { user_id: owner, generation: next } : null;
      const carried = vault.escrow_format
        ? { ...base, escrow_format: vault.escrow_format }
        : base;
      const updated = binding
        ? {
            ...carried,
            recovery_backup_generation: next,
            recovery_backup_v2: true,
          }
        : carried;
      const recovery_key = generate_recovery_key();

      try {
        const prepared = await build_backup_vault(updated, passphrase);

        if (!still_current()) return false;
        const backup = await encrypt_vault_backup(
          prepared,
          recovery_key,
          binding,
        );

        if (!still_current()) return false;
        const options = await current_set_share_options();

        if (!still_current()) return false;
        const shares = await generate_all_recovery_shares(
          codes,
          recovery_key,
          options,
        );

        if (
          !still_current() ||
          next_backup_generation(base, get_vault_from_memory(), previous, interrupted) !== next
        ) return false;

        const args = [
          backup.encrypted_data,
          backup.nonce,
          backup.salt,
          shares,
        ] as const;
        const response = latest?.vault_sha256
          ? await save_recovery_backup(...args, {
              refresh_only: true,
              expected_vault_sha256: latest.vault_sha256,
            })
          : await save_recovery_backup(...args);

        if (!still_current()) return false;
        if (!interrupted && follows_interrupted_save(response, next)) {
          interrupted = next;
          continue;
        }
        if (response.error || response.data?.success !== true) return false;
        if (!latest?.vault_sha256) return true;

        const result = await write_vault_merged({
          user_id: owner,
          base,
          next: updated,
          passphrase,
          snapshot: {
            encrypted_vault: latest.encrypted_vault,
            vault_nonce: latest.vault_nonce,
            vault_sha256: latest.vault_sha256,
          },
          max_conflict_retries: 0,
          still_current,
        });

        return result.status === "written" && still_current();
      } finally {
        clear_recovery_key(recovery_key);
      }
    }
  } catch (caught) {
    ignore_error("services/crypto/recovery_backup_refresh", caught);
  }

  return false;
}
