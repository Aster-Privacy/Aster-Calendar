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
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  t: (key: string) => key,
  auth: {
    user: { id: "account-a", email: "me@astermail.org" },
    is_authenticated: true,
    has_keys: true,
  },
  preferences: { key_history_limit: 5 },
  sync: vi.fn(),
  rotate: vi.fn(),
  store: vi.fn(),
  session_user: "account-a",
  pending: true,
}));

vi.mock("@/contexts/auth_context", () => ({ use_auth: () => mocks.auth }));
vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({ preferences: mocks.preferences }),
}));
vi.mock("@/lib/i18n/context", () => ({ use_i18n: () => ({ t: mocks.t }) }));
vi.mock("@/services/key_rotation_service", () => ({
  check_rotation_needed: vi.fn(),
  has_pending_identity_rotation: () => mocks.pending,
  perform_key_rotation: mocks.rotate,
  verify_vault_password: async () => true,
  VAULT_CHANGED_CODE: "VAULT_CHANGED",
}));
vi.mock("@/services/api/key_rotation", () => ({
  get_identity_key_status: async () => ({
    data: { current_public_key: "server-key" },
  }),
}));
vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => ({ identity_key: "identity" }),
  get_passphrase_from_memory: () => "password",
  get_vault_owner_id: () => "account-a",
  store_vault_in_memory: mocks.store,
}));
vi.mock("@/services/account_manager", () => ({
  get_current_account_id: async () => mocks.session_user,
}));
vi.mock("@/contexts/auth/session_passphrase", () => ({
  store_encrypted_vault: vi.fn(),
}));
vi.mock("@/services/crypto/vault_write_lock", () => ({
  with_vault_write_lock: (run: () => Promise<unknown>) => run(),
}));
vi.mock("@/services/crypto/ensure_ratchet_keys", () => ({
  sync_vault_with_server: mocks.sync,
}));
vi.mock("@/components/toast/simple_toast", () => ({ show_toast: vi.fn() }));
vi.mock("@/utils/user_facing_error", () => ({
  user_facing_error: (_error: unknown, fallback: string) => fallback,
}));

import { PendingKeyRotation } from "@/components/calendar/pending_key_rotation";

describe("a waiting key rotation", () => {
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    mocks.pending = true;
    mocks.session_user = "account-a";
    mocks.sync.mockReset();
    mocks.sync.mockResolvedValue({ status: "current", vault_sha256: "first" });
    mocks.rotate.mockReset();
    mocks.rotate.mockImplementation(async () => {
      mocks.pending = false;

      return { success: true, new_vault: { identity_key: "rotated" } };
    });
    mocks.store.mockReset();
    root = createRoot(document.createElement("div"));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    vi.useRealTimers();
  });

  async function open_calendar(): Promise<void> {
    await act(async () => root.render(<PendingKeyRotation />));
    await act(async () => vi.advanceTimersByTimeAsync(0));
  }

  it("runs again after a failure and stops once it succeeds", async () => {
    mocks.rotate.mockResolvedValueOnce({ success: false, error: "offline" });
    await open_calendar();
    expect(mocks.rotate).toHaveBeenCalledTimes(1);

    await act(async () => vi.advanceTimersByTimeAsync(30_000));
    expect(mocks.rotate).toHaveBeenCalledTimes(2);
    expect(mocks.store).toHaveBeenCalledTimes(1);

    await act(async () => vi.advanceTimersByTimeAsync(600_000));
    expect(mocks.rotate).toHaveBeenCalledTimes(2);
  });

  it("waits while the server vault cannot be confirmed", async () => {
    mocks.sync.mockResolvedValueOnce({ status: "unverified" });
    await open_calendar();
    expect(mocks.rotate).not.toHaveBeenCalled();

    await act(async () => vi.advanceTimersByTimeAsync(30_000));
    expect(mocks.rotate).toHaveBeenCalledTimes(1);
    expect(mocks.rotate.mock.calls[0].slice(-2)).toEqual([
      "first",
      "account-a",
    ]);
  });

  it("does not rotate for an account that is no longer signed in", async () => {
    mocks.session_user = "account-b";
    await open_calendar();

    expect(mocks.rotate).not.toHaveBeenCalled();
    expect(mocks.store).not.toHaveBeenCalled();
  });
});
