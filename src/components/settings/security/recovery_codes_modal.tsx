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
import { Checkbox } from "@aster/ui";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  ArrowDownTrayIcon,
  ClipboardDocumentIcon,
  PrinterIcon,
} from "@heroicons/react/24/solid";

import { login_safety_error_key } from "@/services/crypto/auth_salt_guard";
import { Button } from "@/components/ui/button";
import { copy_secret_text_or_throw } from "@/utils/copy_text";
import { apply_input_transform } from "@/utils/input_transform";
import { show_toast } from "@/components/toast/simple_toast";
import {
  Modal,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
} from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { use_i18n } from "@/lib/i18n/context";
import { use_auth } from "@/contexts/auth_context";
import { api_client } from "@/services/api/client";
import { base64_to_array } from "@/services/crypto/base64";
import {
  generate_recovery_codes,
  RECOVERY_CODE_SET_SIZE,
} from "@/services/crypto/key_manager_pgp";
import { prepare_vault_write } from "@/services/crypto/key_manager_pgp_vault";
import { vault_write_iterations } from "@/services/crypto/vault_level2";
import {
  is_vault_conflict,
  MAX_VAULT_CONFLICT_RETRIES,
  read_latest_vault,
} from "@/services/crypto/vault_cas_write";
import {
  get_vault_account_epoch,
  get_vault_from_memory,
  get_vault_owner_id,
  get_passphrase_from_memory,
  on_vault_cleared,
  store_vault_in_memory,
} from "@/services/crypto/memory_key_store";
import { store_encrypted_vault } from "@/contexts/auth/session_passphrase";
import {
  follows_interrupted_save,
  next_backup_generation,
} from "@/services/crypto/recovery_backup_generation";
import { is_rolled_back_vault } from "@/services/crypto/vault_generation";
import {
  generate_recovery_key,
  encrypt_vault_backup,
  generate_all_recovery_shares,
  clear_recovery_key,
  hash_recovery_code,
  matches_stored_code,
} from "@/services/crypto/recovery_key";
import { build_backup_vault } from "@/services/crypto/backup_unlocked_keys";
import {
  save_recovery_backup,
  verify_codes_step_up,
} from "@/services/api/recovery";
import {
  generate_recovery_pdf,
  download_recovery_text,
  print_recovery_codes,
} from "@/services/crypto/recovery_pdf";
import {
  derive_current_account_proof,
  read_kdf_version,
} from "@/services/crypto/login_proof";
import { step_up_key_assertion_if_enrolled } from "@/services/api/webauthn";
import { user_facing_error } from "@/utils/user_facing_error";
import { RecoveryCodeList } from "@/components/common/recovery_code_list";

interface SaltResponse {
  salt: string;
  totp_required: boolean;
  kdf_version?: number;
}

interface DisplayCode {
  code: string;
  used: boolean;
}

export type RecoveryCodesModalMode = "show" | "regenerate";

interface RecoveryCodesModalProps {
  has_codes: boolean;
  is_open: boolean;
  mode: RecoveryCodesModalMode;
  on_close: () => void;
  on_saved: () => void;
}

export function RecoveryCodesModal(props: RecoveryCodesModalProps) {
  const { user } = use_auth();
  const account_epoch = useSyncExternalStore(
    on_vault_cleared,
    get_vault_account_epoch,
  );

  return (
    <RecoveryCodesForm
      key={`${user?.id}:${account_epoch}:${props.is_open}:${props.mode}`}
      {...props}
      account_epoch={account_epoch}
      user={user}
    />
  );
}

function RecoveryCodesForm({
  account_epoch,
  has_codes,
  is_open,
  mode,
  on_close,
  on_saved,
  user,
}: RecoveryCodesModalProps & {
  account_epoch: number;
  user: ReturnType<typeof use_auth>["user"];
}) {
  const { t } = use_i18n();
  const is_regenerate = mode === "regenerate";
  const [step, set_step] = useState<"confirm" | "verify" | "codes">(
    is_regenerate && has_codes ? "confirm" : "verify",
  );
  const [password, set_password] = useState("");
  const [totp_code, set_totp_code] = useState("");
  const [totp_required, set_totp_required] = useState(false);
  const [error, set_error] = useState("");
  const [is_working, set_is_working] = useState(false);
  const [codes, set_codes] = useState<DisplayCode[]>([]);
  const [codes_unavailable, set_codes_unavailable] = useState(false);
  const [saved_checkbox, set_saved_checkbox] = useState(false);
  const working_ref = useRef(false);
  const input_ref = useRef<HTMLInputElement>(null);

  const require_current_profile = () => {
    if (
      !user?.id ||
      get_vault_owner_id() !== user.id ||
      get_vault_account_epoch() !== account_epoch
    ) {
      throw new Error("Account changed while saving recovery codes");
    }
  };

  useEffect(() => {
    if (!is_open || step !== "verify") return;

    const timer = setTimeout(() => input_ref.current?.focus(), 100);

    return () => clearTimeout(timer);
  }, [is_open, step]);

  const plain_codes = codes.map((entry) => entry.code);

  const run_step_up = async (): Promise<{
    token: string;
    used_hashes: Set<string>;
  } | null> => {
    require_current_profile();
    const salt_response = await api_client.get<SaltResponse>(
      "/crypto/v1/encryption/salt",
      { skip_cache: true },
    );

    require_current_profile();
    if (salt_response.error || !salt_response.data?.salt) {
      set_error(t("settings.failed_retrieve_auth"));

      return null;
    }

    if (salt_response.data.totp_required && !totp_required) {
      set_totp_required(true);
      set_totp_code("");

      return null;
    }

    const salt = base64_to_array(salt_response.data.salt);
    const hash = await derive_current_account_proof(
      password,
      salt,
      read_kdf_version(salt_response.data.kdf_version),
    );

    require_current_profile();
    let hardware_key_assertion;

    try {
      hardware_key_assertion = await step_up_key_assertion_if_enrolled(
        salt_response.data.totp_required,
      );
    } catch (caught) {
      set_error(user_facing_error(caught, t("common.step_up_error")));

      return null;
    }

    require_current_profile();
    const step_up = await verify_codes_step_up(
      hash,
      totp_required && totp_code.trim() ? totp_code.trim() : undefined,
      hardware_key_assertion,
    );

    if (step_up.error || !step_up.data?.step_up_token) {
      set_error(step_up.error || t("settings.incorrect_password_error"));

      return null;
    }

    const used_hashes = new Set(
      step_up.data.codes
        .filter((entry) => entry.status === "used")
        .map((entry) => entry.code_hash),
    );

    return { token: step_up.data.step_up_token, used_hashes };
  };

  const show_existing_codes = async (used_hashes: Set<string>) => {
    const vault = get_vault_from_memory();
    const stored = vault?.recovery_codes ?? [];

    if (stored.length === 0) {
      set_codes([]);
      set_codes_unavailable(true);
      set_step("codes");

      return;
    }

    const entries: DisplayCode[] = [];

    for (const code of stored) {
      const code_hash = await hash_recovery_code(code);

      entries.push({
        code,
        used: await matches_stored_code(code_hash, used_hashes),
      });
    }

    require_current_profile();
    set_codes(entries);
    set_codes_unavailable(false);
    set_step("codes");
  };

  const save_codes_with_vault = async (
    step_up_token: string,
    passphrase: string,
    new_codes: string[],
    recovery_key: Uint8Array,
  ) => {
    const owner = user?.id;
    const failed = { failed: t("settings.recovery_codes_save_failed") };

    if (!owner || get_vault_owner_id() !== owner) return failed;

    let previous = 0;
    let interrupted = 0;

    for (let attempt = 0; attempt <= MAX_VAULT_CONFLICT_RETRIES; attempt++) {
      const latest = await read_latest_vault(passphrase);

      require_current_profile();
      if (!latest) return { failed: t("settings.failed_verify_password") };

      if (user?.id && is_rolled_back_vault(user.id, latest.vault)) {
        return { failed: t("errors.vault_rolled_back") };
      }

      const next = next_backup_generation(
        latest.vault,
        get_vault_from_memory(),
        previous,
        interrupted,
      );

      if (next === null) return failed;
      previous = latest.vault.recovery_backup_generation ?? 0;

      const binding = next ? { user_id: owner, generation: next } : null;
      const updated_vault = {
        ...latest.vault,
        recovery_codes: new_codes,
        ...(binding
          ? {
              recovery_backup_generation: binding.generation,
              recovery_backup_v2: true,
            }
          : {}),
      };
      const new_backup = await encrypt_vault_backup(
        await build_backup_vault(updated_vault, passphrase),
        recovery_key,
        binding,
      );
      const new_shares = await generate_all_recovery_shares(
        new_codes,
        recovery_key,
      );

      require_current_profile();
      const vault_write = await prepare_vault_write(
        updated_vault,
        passphrase,
        vault_write_iterations(latest.encrypted_vault),
      );

      require_current_profile();
      const {
        response: save_response,
        sealed: { encrypted_vault, vault_nonce },
      } = await vault_write.write((sealed, kdf_field) => {
        require_current_profile();

        return save_recovery_backup(
          new_backup.encrypted_data,
          new_backup.nonce,
          new_backup.salt,
          new_shares,
          {
            step_up_token,
            encrypted_vault: sealed.encrypted_vault,
            vault_nonce: sealed.vault_nonce,
            vault_format: updated_vault.vault_format,
            ...(latest.vault_sha256
              ? { expected_vault_sha256: latest.vault_sha256 }
              : {}),
            ...kdf_field,
          },
        );
      });

      require_current_profile();
      if (save_response.server_code === "RECOVERY_BACKUP_OUTDATED") {
        if (interrupted || !follows_interrupted_save(save_response, next))
          return failed;
        interrupted = next;
        continue;
      }
      if (is_vault_conflict(save_response)) continue;

      if (save_response.error || !save_response.data?.success) {
        return {
          failed:
            save_response.error || t("settings.recovery_codes_save_failed"),
        };
      }

      return { updated_vault, encrypted_vault, vault_nonce };
    }

    return { failed: t("settings.recovery_codes_save_failed") };
  };

  const replace_codes = async (step_up_token: string) => {
    const passphrase = get_passphrase_from_memory();

    if (!passphrase) {
      set_error(t("settings.failed_verify_password"));

      return;
    }

    const new_codes = generate_recovery_codes(RECOVERY_CODE_SET_SIZE);
    const recovery_key = generate_recovery_key();

    try {
      const saved = await save_codes_with_vault(
        step_up_token,
        passphrase,
        new_codes,
        recovery_key,
      );

      require_current_profile();
      if ("failed" in saved) {
        set_error(saved.failed ?? t("settings.recovery_codes_save_failed"));

        return;
      }

      const { updated_vault, encrypted_vault, vault_nonce } = saved;

      await store_vault_in_memory(updated_vault, passphrase, user?.id);

      require_current_profile();
      if (user?.id) {
        store_encrypted_vault(user.id, encrypted_vault, vault_nonce);
      }

      set_codes(new_codes.map((code) => ({ code, used: false })));
      set_codes_unavailable(false);
      set_step("codes");
      on_saved();
    } finally {
      clear_recovery_key(recovery_key);
    }
  };

  const handle_continue = async () => {
    if (working_ref.current) return;

    if (!password.trim()) {
      set_error(t("settings.please_enter_password"));

      return;
    }

    if (totp_required && !totp_code.trim()) {
      set_error(t("settings.please_enter_2fa_code"));

      return;
    }

    working_ref.current = true;
    set_is_working(true);
    set_error("");

    try {
      const verified = await run_step_up();

      require_current_profile();
      if (!verified) return;

      if (is_regenerate) {
        await replace_codes(verified.token);
      } else {
        await show_existing_codes(verified.used_hashes);
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      set_error(
        t(login_safety_error_key(err) ?? "settings.recovery_codes_save_failed"),
      );
    } finally {
      working_ref.current = false;
      set_is_working(false);
    }
  };

  const handle_copy = async () => {
    try {
      await copy_secret_text_or_throw(plain_codes.join("\n"));
      show_toast(t("auth.codes_copied"), "success");
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      show_toast(t("common.failed_to_copy"), "error");
    }
  };

  const handle_download_pdf = async () => {
    try {
      await generate_recovery_pdf(user?.email ?? "", plain_codes, t);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      show_toast(t("common.download_failed"), "error");
    }
  };

  const handle_download_text = async () => {
    try {
      await download_recovery_text(user?.email ?? "", plain_codes, t);
    } catch (err) {
      if (import.meta.env.DEV) console.error(err);
      show_toast(t("common.download_failed"), "error");
    }
  };

  const handle_print = () => {
    print_recovery_codes(user?.email ?? "", plain_codes, t);
  };

  const handle_modal_close = useCallback(() => {
    if (working_ref.current) return;
    on_close();
  }, [on_close]);

  const primary_label = is_regenerate
    ? t("settings.recovery_codes_regenerate")
    : t("settings.recovery_codes_show");

  return (
    <Modal
      close_on_escape={step !== "codes"}
      close_on_overlay={false}
      is_open={is_open}
      on_close={handle_modal_close}
      show_close_button={step !== "codes"}
      size="md"
    >
      {step === "confirm" && (
        <>
          <ModalHeader>
            <ModalTitle>
              {t("settings.recovery_codes_get_new_title")}
            </ModalTitle>
            <ModalDescription>
              {t("settings.recovery_codes_regenerate_warning")}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button variant="outline" onClick={handle_modal_close}>
              {t("common.cancel")}
            </Button>
            <Button variant="depth" onClick={() => set_step("verify")}>
              {t("settings.recovery_codes_regenerate")}
            </Button>
          </ModalFooter>
        </>
      )}
      {step === "verify" && (
        <>
          <ModalHeader>
            <ModalTitle>
              {t("settings.recovery_codes_confirm_title")}
            </ModalTitle>
            <ModalDescription>
              {t("settings.recovery_codes_confirm_desc")}
            </ModalDescription>
          </ModalHeader>
          <ModalBody>
            <div className="space-y-4">
              <div>
                <label
                  className="text-sm font-medium block mb-2 text-txt-primary"
                  htmlFor="codes-current-password"
                >
                  {t("settings.password_label")}
                </label>
                <Input
                  ref={input_ref}
                  autoComplete="current-password"
                  disabled={is_working}
                  id="codes-current-password"
                  name="password"
                  status={error ? "error" : "default"}
                  type="password"
                  value={password}
                  onChange={(e) => {
                    set_password(e.target.value);
                    if (error) set_error("");
                  }}
                  onKeyDown={(e) => e["key"] === "Enter" && handle_continue()}
                />
              </div>
              {totp_required && (
                <div>
                  <label
                    className="text-sm font-medium block mb-2 text-txt-primary"
                    htmlFor="codes-totp-code"
                  >
                    {t("settings.authenticator_code")}
                  </label>
                  <Input
                    autoComplete="one-time-code"
                    className="text-center text-2xl font-semibold tracking-[0.5em]"
                    disabled={is_working}
                    id="codes-totp-code"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    status={error ? "error" : "default"}
                    type="text"
                    value={totp_code}
                    onChange={(e) => {
                      set_totp_code(
                        apply_input_transform(e.target, (v) =>
                          v.replace(/\D/g, "").slice(0, 6),
                        ),
                      );
                      if (error) set_error("");
                    }}
                    onKeyDown={(e) => e["key"] === "Enter" && handle_continue()}
                  />
                </div>
              )}
              {error && (
                <p className="text-sm text-center text-red-500">{error}</p>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              disabled={is_working}
              variant="outline"
              onClick={handle_modal_close}
            >
              {t("common.cancel")}
            </Button>
            <Button
              disabled={!password.trim() || is_working}
              is_loading={is_working}
              variant="depth"
              onClick={handle_continue}
            >
              {primary_label}
            </Button>
          </ModalFooter>
        </>
      )}
      {step === "codes" && (
        <>
          <ModalHeader>
            <ModalTitle>{t("settings.recovery_codes_title")}</ModalTitle>
            <ModalDescription>{t("auth.store_codes_safely")}</ModalDescription>
          </ModalHeader>
          <ModalBody>
            {codes_unavailable ? (
              <p className="text-sm text-txt-secondary">
                {t("settings.recovery_codes_unavailable")}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-1">
                    <button
                      aria-label={t("auth.copy_codes")}
                      className="p-1.5 rounded transition-colors hover:opacity-80 text-txt-muted"
                      type="button"
                      onClick={handle_copy}
                    >
                      <ClipboardDocumentIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <RecoveryCodeList codes={codes} />
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="secondary" onClick={handle_download_pdf}>
                    <ArrowDownTrayIcon className="w-4 h-4 me-2" />
                    {t("settings.download_pdf")}
                  </Button>
                  <Button variant="secondary" onClick={handle_download_text}>
                    <ArrowDownTrayIcon className="w-4 h-4 me-2" />
                    {t("auth.download_as_text")}
                  </Button>
                  <Button variant="secondary" onClick={handle_print}>
                    <PrinterIcon className="w-4 h-4 me-2" />
                    {t("auth.print_codes")}
                  </Button>
                </div>
                {is_regenerate && (
                  <label className="w-full flex items-start gap-2 cursor-pointer text-txt-tertiary">
                    <Checkbox
                      checked={saved_checkbox}
                      className="mt-0.5 shrink-0"
                      onChange={(e) => set_saved_checkbox(e.target.checked)}
                    />
                    <span className="text-sm leading-relaxed">
                      {t("auth.i_saved_these_codes")}
                    </span>
                  </label>
                )}
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              disabled={is_regenerate && !codes_unavailable && !saved_checkbox}
              variant="depth"
              onClick={on_close}
            >
              {t("common.done")}
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
