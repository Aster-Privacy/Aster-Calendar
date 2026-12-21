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
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

import {
  RecoveryCodesModal,
  type RecoveryCodesModalMode,
} from "./recovery_codes_modal";

import { api_client } from "@/services/api/client";
import {
  save_recovery_backup,
  verify_codes_step_up,
} from "@/services/api/recovery";
import { step_up_key_assertion_if_enrolled } from "@/services/api/webauthn";
import {
  get_vault_from_memory,
  store_vault_in_memory,
} from "@/services/crypto/memory_key_store";
import { read_latest_vault } from "@/services/crypto/vault_cas_write";
import {
  hash_recovery_code,
  decrypt_recovery_key_with_code,
  decrypt_vault_backup,
  read_vault_backup,
} from "@/services/crypto/recovery_key";

vi.mock("@/services/api/client", () => ({
  api_client: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("@/services/api/webauthn", () => ({
  step_up_key_assertion_if_enrolled: vi.fn(),
}));

vi.mock("@/services/api/recovery", () => ({
  save_recovery_backup: vi.fn(),
  verify_codes_step_up: vi.fn(),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_account_epoch: () => account_epoch,
  on_vault_cleared: (callback: () => void) => {
    epoch_listeners.add(callback);

    return () => epoch_listeners.delete(callback);
  },
  get_vault_from_memory: vi.fn(),
  get_vault_owner_id: () => owner_id,
  get_passphrase_from_memory: vi.fn(() => "correct horse battery staple"),
  store_vault_in_memory: vi.fn(),
}));

vi.mock("@/services/crypto/vault_cas_write", async () => {
  const store = await import("@/services/crypto/memory_key_store");

  return {
    read_latest_vault: vi.fn(async () => {
      const vault = store.get_vault_from_memory();

      return vault ? { vault, vault_sha256: "sha" } : null;
    }),
    is_vault_conflict: (response: { status?: number; code?: string }) =>
      response.status === 409 || response.code === "CONFLICT",
    MAX_VAULT_CONFLICT_RETRIES: 3,
  };
});

vi.mock("@/services/crypto/key_manager_pgp_vault", async (import_original) => ({
  ...((await import_original()) as object),
  encrypt_vault: vi.fn(async () => ({
    encrypted_vault: "encrypted-vault",
    vault_nonce: "vault-nonce",
  })),
  prepare_vault_write: vi.fn(
    async (_vault: unknown, _password: string, first: number) => ({
      write: async (
        send: (
          sealed: { encrypted_vault: string; vault_nonce: string },
          field: { vault_kdf_iterations?: number },
        ) => Promise<unknown>,
      ) => {
        const sealed = {
          encrypted_vault: "encrypted-vault",
          vault_nonce: "vault-nonce",
        };
        const field = first === 600000 ? { vault_kdf_iterations: first } : {};

        return { response: await send(sealed, field), sealed, iterations: first };
      },
    }),
  ),
}));

vi.mock("@/contexts/auth/session_passphrase", () => ({
  store_encrypted_vault: vi.fn(),
}));

vi.mock("@/services/crypto/recovery_pdf", () => ({
  generate_recovery_pdf: vi.fn(),
  download_recovery_text: vi.fn(),
  print_recovery_codes: vi.fn(),
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));

vi.mock("@/contexts/auth_context", () => ({
  use_auth: () => ({ user: { id: "user-1", email: "test@astermail.org" } }),
}));

vi.mock("@/components/toast/simple_toast", () => ({
  show_toast: vi.fn(),
}));

vi.mock("@/components/ui/modal", () => ({
  Modal: ({ is_open, children }: { is_open: boolean; children?: unknown }) =>
    is_open ? <div data-testid="modal">{children as never}</div> : null,
  ModalHeader: ({ children }: { children?: unknown }) => (
    <div>{children as never}</div>
  ),
  ModalTitle: ({ children }: { children?: unknown }) => (
    <h2>{children as never}</h2>
  ),
  ModalDescription: ({ children }: { children?: unknown }) => (
    <p>{children as never}</p>
  ),
  ModalBody: ({ children }: { children?: unknown }) => (
    <div>{children as never}</div>
  ),
  ModalFooter: ({ children }: { children?: unknown }) => (
    <div>{children as never}</div>
  ),
}));

vi.mock("@aster/ui", async (import_original) => ({
  ...(await import_original<typeof import("@aster/ui")>()),
  Button: ({
    children,
    disabled,
    onClick,
  }: {
    children?: unknown;
    disabled?: boolean;
    onClick?: () => void;
  }) => (
    <button disabled={disabled} onClick={onClick}>
      {children as never}
    </button>
  ),
}));

const mocked_get = vi.mocked(api_client.get);
const mocked_save = vi.mocked(save_recovery_backup);
const mocked_step_up = vi.mocked(verify_codes_step_up);
const mocked_key_assertion = vi.mocked(step_up_key_assertion_if_enrolled);
let owner_id = "user-1";
let account_epoch = 0;
const epoch_listeners = new Set<() => void>();

function reopen_profile() {
  account_epoch += 2;
  epoch_listeners.forEach((callback) => callback());
}

const mocked_vault = vi.mocked(get_vault_from_memory);

const vault_fixture = {
  identity_key: "identity-key-material",
  signed_prekey: "signed-prekey",
  signed_prekey_private: "signed-prekey-private",
  recovery_codes: [],
  data_kek: "data-kek-material",
  vault_format: 3,
};

let container: HTMLDivElement;
let root: Root;

function render_modal(
  props: { has_codes?: boolean; mode?: RecoveryCodesModalMode } = {},
) {
  act(() => {
    root.render(
      <RecoveryCodesModal
        is_open
        has_codes={props.has_codes ?? false}
        mode={props.mode ?? "regenerate"}
        on_close={() => {}}
        on_saved={() => {}}
      />,
    );
  });
}

async function expect_reopened_form() {
  const password = () =>
    container.querySelector<HTMLInputElement>("#codes-current-password");

  await wait_until(
    () =>
      account_epoch === 2 &&
      (password()?.value === "" ||
        !!container.querySelector('[data-testid="recovery-code"]')),
  );
  expect(password()?.value).toBe("");
}

async function wait_until(predicate: () => boolean, timeout = 15000) {
  const start = Date.now();

  while (!predicate()) {
    if (Date.now() - start > timeout) {
      throw new Error(`timed out waiting; content: ${container.textContent}`);
    }

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 25));
    });
  }
}

function set_input(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;

  act(() => {
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function find_button(label: string): HTMLButtonElement {
  const match = Array.from(container.querySelectorAll("button")).find(
    (button) => button.textContent?.includes(label),
  );

  if (!match) throw new Error(`button not found: ${label}`);

  return match;
}

async function submit_password(label: string, value = "correct horse") {
  const password_input = container.querySelector(
    "#codes-current-password",
  ) as HTMLInputElement;

  expect(password_input).toBeTruthy();
  set_input(password_input, value);

  await act(async () => {
    find_button(label).click();
  });
}

describe("RecoveryCodesModal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    mocked_get.mockReset();
    mocked_save.mockReset();
    vi.mocked(read_latest_vault).mockClear();
    mocked_step_up.mockReset();
    mocked_key_assertion.mockReset().mockResolvedValue(undefined);
    owner_id = "user-1";
    account_epoch = 0;
    vi.mocked(store_vault_in_memory).mockClear();
    mocked_vault.mockReset();
    mocked_vault.mockReturnValue(vault_fixture as never);
    mocked_get.mockResolvedValue({
      data: { salt: btoa("0123456789abcdef0123456789abcdef"), totp_required: false },
    } as never);
    mocked_step_up.mockResolvedValue({
      data: {
        step_up_token: "step-up-token",
        expires_at: new Date().toISOString(),
        codes: [],
      },
    } as never);
    mocked_save.mockResolvedValue({ data: { success: true } } as never);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
  });

  it("asks to confirm before replacing an existing set", () => {
    render_modal({ has_codes: true, mode: "regenerate" });
    expect(container.textContent).toContain(
      "settings.recovery_codes_regenerate_warning",
    );
  });

  it("goes straight to the step-up when no codes exist", () => {
    render_modal({ has_codes: false, mode: "regenerate" });
    expect(container.textContent).toContain(
      "settings.recovery_codes_confirm_title",
    );
    expect(container.textContent).not.toContain(
      "settings.recovery_codes_regenerate_warning",
    );
  });

  it("generates codes whose shares and backup restore the vault", async () => {
    vi.useRealTimers();
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() => mocked_save.mock.calls.length === 1);
    await wait_until(
      () => container.querySelectorAll('[data-testid="recovery-code"]').length === 10,
    );

    expect(mocked_step_up).toHaveBeenCalledWith(
      expect.any(String),
      undefined,
      undefined,
    );

    const [encrypted_backup, backup_nonce, backup_salt, shares, options] =
      mocked_save.mock.calls[0];

    expect(shares).toHaveLength(10);
    expect(options).toMatchObject({
      step_up_token: "step-up-token",
      encrypted_vault: "encrypted-vault",
      vault_nonce: "vault-nonce",
      expected_vault_sha256: "sha",
    });
    expect(api_client.put).not.toHaveBeenCalled();

    const shown_codes = Array.from(
      container.querySelectorAll('[data-testid="recovery-code"]'),
    ).map((el) => el.textContent?.trim() ?? "");

    for (const code of shown_codes) {
      expect(code).toMatch(/^ASTER-/);
    }

    const first_code = shown_codes[0];
    const first_hash = await hash_recovery_code(first_code);
    const matching_share = shares.find(
      (share) => share.code_hash === first_hash,
    );

    expect(matching_share).toBeTruthy();

    const recovery_key = await decrypt_recovery_key_with_code(
      {
        encrypted_key: matching_share!.encrypted_recovery_key,
        nonce: matching_share!.recovery_key_nonce,
        salt: matching_share!.code_salt,
      },
      first_code,
    );

    const restored_vault = await decrypt_vault_backup(
      {
        encrypted_data: encrypted_backup,
        nonce: backup_nonce,
        salt: backup_salt,
      },
      recovery_key,
    );

    expect(restored_vault).toMatchObject({
      ...vault_fixture,
      recovery_codes: shown_codes,
    });

    render_modal({ has_codes: true });
    expect(
      container.querySelectorAll('[data-testid="recovery-code"]'),
    ).toHaveLength(10);
    act(reopen_profile);
    expect(
      container.querySelectorAll('[data-testid="recovery-code"]'),
    ).toHaveLength(0);
  });

  it.each([false, true])("keeps the current backup format after an interrupted save (%s)", async (interrupted) => {
    vi.useRealTimers();
    mocked_vault.mockReturnValue({
      ...vault_fixture,
      recovery_backup_generation: 8,
    } as never);
    if (interrupted) {
      mocked_save.mockResolvedValueOnce({
        status: 409,
        server_code: "RECOVERY_BACKUP_OUTDATED",
        details: { backup_generation: 9 },
      });
    }
    render_modal();
    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(
      () => container.querySelectorAll('[data-testid="recovery-code"]').length === 10,
    );

    const [encrypted_data, nonce, salt, shares] = mocked_save.mock.calls[interrupted ? 1 : 0];
    const code = container.querySelector('[data-testid="recovery-code"]')!.textContent!.trim();
    const hash = await hash_recovery_code(code);
    const share = shares.find((item) => item.code_hash === hash)!;
    const key = await decrypt_recovery_key_with_code(
      {
        encrypted_key: share.encrypted_recovery_key,
        nonce: share.recovery_key_nonce,
        salt: share.code_salt,
      },
      code,
    );
    const opened = await read_vault_backup({ encrypted_data, nonce, salt }, key);

    expect(opened.user_id).toBe("user-1");
    expect(opened.generation).toBe(interrupted ? 10 : 9);
    expect(opened.vault.recovery_codes).toContain(code);
  });

  it.each([-1, 1.5, Number.MAX_SAFE_INTEGER])(
    "keeps the existing set when generation %i cannot advance",
    async (generation) => {
      vi.useRealTimers();
      mocked_vault.mockReturnValue({
        ...vault_fixture,
        recovery_backup_generation: generation,
      } as never);
      render_modal();
      await submit_password("settings.recovery_codes_regenerate");
      await wait_until(() =>
        Boolean(container.textContent?.includes("settings.recovery_codes_save_failed")),
      );
      expect(mocked_save).not.toHaveBeenCalled();
    },
  );

  it("keeps the existing set when a retry returns an older backup", async () => {
    vi.useRealTimers();
    vi.mocked(read_latest_vault).mockResolvedValueOnce({
      vault: { ...vault_fixture, recovery_backup_generation: 4 },
      vault_sha256: "sha",
    } as never);
    mocked_save.mockResolvedValueOnce({
      error: "conflict",
      status: 409,
      code: "CONFLICT",
    } as never);
    render_modal();
    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() =>
      Boolean(container.textContent?.includes("settings.recovery_codes_save_failed")),
    );
    expect(mocked_save).toHaveBeenCalledTimes(1);
    expect(vi.mocked(read_latest_vault)).toHaveBeenCalledTimes(2);
  });

  it("does not replace codes after the account changes", async () => {
    vi.useRealTimers();
    mocked_vault.mockReturnValue({
      ...vault_fixture,
      recovery_backup_generation: 8,
    } as never);
    render_modal();
    owner_id = "user-2";
    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() => mocked_save.mock.calls.length > 0 ||
      Boolean(container.textContent?.includes("settings.recovery_codes_save_failed")));

    expect(mocked_save).not.toHaveBeenCalled();
  });

  it("stops when the same profile reopens during confirmation", async () => {
    vi.useRealTimers();
    mocked_step_up.mockImplementationOnce(async () => {
      reopen_profile();

      return { data: { step_up_token: "token", codes: [] } } as never;
    });
    render_modal();
    await submit_password("settings.recovery_codes_regenerate");
    await expect_reopened_form();

    expect(mocked_save).not.toHaveBeenCalled();
    expect(read_latest_vault).not.toHaveBeenCalled();
  });

  it("ignores a late save response after signing back in", async () => {
    vi.useRealTimers();
    mocked_save.mockImplementationOnce(async () => {
      reopen_profile();

      return { data: { success: true } } as never;
    });
    render_modal();
    await submit_password("settings.recovery_codes_regenerate");
    await expect_reopened_form();

    expect(mocked_save).toHaveBeenCalledTimes(1);
    expect(store_vault_in_memory).not.toHaveBeenCalled();
  });

  it("rebuilds the backup and vault from the server after a conflict", async () => {
    vi.useRealTimers();
    mocked_save
      .mockResolvedValueOnce({
        error: "conflict",
        status: 409,
        code: "CONFLICT",
      } as never)
      .mockResolvedValueOnce({ data: { success: true } } as never);
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(
      () => container.querySelectorAll('[data-testid="recovery-code"]').length === 10,
    );

    expect(mocked_save).toHaveBeenCalledTimes(2);
    expect(vi.mocked(read_latest_vault)).toHaveBeenCalledTimes(2);

    const first_shares = mocked_save.mock.calls[0][3];
    const second_shares = mocked_save.mock.calls[1][3];

    expect(second_shares.map((share) => share.code_hash)).toEqual(
      first_shares.map((share) => share.code_hash),
    );
    expect(mocked_save.mock.calls[1][4]).toMatchObject({
      encrypted_vault: "encrypted-vault",
      expected_vault_sha256: "sha",
    });
  });

  it("stops after repeated conflicts and shows nothing as saved", async () => {
    vi.useRealTimers();
    mocked_save.mockResolvedValue({
      error: "conflict",
      status: 409,
    } as never);
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() =>
      (container.textContent ?? "").includes(
        "settings.recovery_codes_save_failed",
      ),
    );

    expect(mocked_save).toHaveBeenCalledTimes(4);
    expect(container.querySelectorAll('[data-testid="recovery-code"]')).toHaveLength(0);
  });

  it("does not save when the step-up fails", async () => {
    vi.useRealTimers();
    mocked_step_up.mockResolvedValue({
      error: "settings.incorrect_password_error",
    } as never);
    render_modal();

    await submit_password("settings.recovery_codes_regenerate", "wrong");
    await wait_until(() =>
      (container.textContent ?? "").includes(
        "settings.incorrect_password_error",
      ),
    );

    expect(mocked_save).not.toHaveBeenCalled();
  });

  it("asks for a 2FA code when the account requires it", async () => {
    vi.useRealTimers();
    mocked_get.mockResolvedValue({
      data: { salt: btoa("0123456789abcdef0123456789abcdef"), totp_required: true },
    } as never);
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(
      () => container.querySelector("#codes-totp-code") !== null,
    );

    expect(mocked_step_up).not.toHaveBeenCalled();

    const totp_input = container.querySelector(
      "#codes-totp-code",
    ) as HTMLInputElement;

    set_input(totp_input, "123456");

    await act(async () => {
      find_button("settings.recovery_codes_regenerate").click();
    });
    await wait_until(() => mocked_save.mock.calls.length === 1);

    expect(mocked_step_up).toHaveBeenCalledWith(
      expect.any(String),
      "123456",
      undefined,
    );
    expect(mocked_key_assertion).toHaveBeenCalledWith(true);
  });

  it("confirms with the security key when the account has no authenticator app", async () => {
    vi.useRealTimers();
    const assertion = {
      raw_id: "key-id",
      response: {
        authenticator_data: "auth-data",
        client_data_json: "client-data",
        signature: "signature",
      },
      challenge_token: "challenge",
    };

    mocked_key_assertion.mockResolvedValue(assertion);
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() => mocked_save.mock.calls.length === 1);

    expect(mocked_key_assertion).toHaveBeenCalledWith(false);
    expect(mocked_step_up).toHaveBeenCalledWith(
      expect.any(String),
      undefined,
      assertion,
    );
  });

  it("stops before the step-up when the security key check fails", async () => {
    vi.useRealTimers();
    mocked_key_assertion.mockRejectedValue(new Error("cancelled"));
    render_modal();

    await submit_password("settings.recovery_codes_regenerate");
    await wait_until(() => mocked_key_assertion.mock.calls.length === 1);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(mocked_step_up).not.toHaveBeenCalled();
    expect(mocked_save).not.toHaveBeenCalled();
  });

  it("shows stored codes with used ones struck through", async () => {
    vi.useRealTimers();

    const stored = ["ASTER-AAAA-BBBB-CCCC-DDDD", "ASTER-EEEE-FFFF-GGGG-HHHH"];

    mocked_vault.mockReturnValue({
      ...vault_fixture,
      recovery_codes: stored,
    } as never);
    mocked_step_up.mockResolvedValue({
      data: {
        step_up_token: "step-up-token",
        expires_at: new Date().toISOString(),
        codes: [
          {
            code_hash: await hash_recovery_code(stored[1]),
            status: "used",
            used_at: new Date().toISOString(),
          },
        ],
      },
    } as never);
    render_modal({ has_codes: true, mode: "show" });

    await submit_password("settings.recovery_codes_show");
    await wait_until(
      () => container.querySelectorAll('[data-testid="recovery-code"]').length === 2,
    );

    const rendered = Array.from(container.querySelectorAll('[data-testid="recovery-code"]'));

    expect(mocked_save).not.toHaveBeenCalled();
    expect(rendered[0].className).not.toContain("line-through");
    expect(rendered[1].className).toContain("line-through");
  });

  it("reports when stored codes are not on this device", async () => {
    vi.useRealTimers();
    render_modal({ has_codes: true, mode: "show" });

    await submit_password("settings.recovery_codes_show");
    await wait_until(() =>
      (container.textContent ?? "").includes(
        "settings.recovery_codes_unavailable",
      ),
    );

    expect(mocked_save).not.toHaveBeenCalled();
  });
});
