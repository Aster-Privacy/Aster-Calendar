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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const invoke_mock = vi.fn();
const relogin_mock = vi.fn();
const consume_pending_mock = vi.fn();
const current_account_mock = vi.fn();
const auth_state = { is_authenticated: false };

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key, language: "en" }),
}));

vi.mock("@/provider", () => ({
  use_should_reduce_motion: () => true,
}));

vi.mock("@/components/auth/auth_styles", () => ({
  Logo: () => null,
}));

vi.mock("@/components/common/full_page_loader", () => ({
  FullPageLoader: () => "boot_loader",
}));

vi.mock("@/components/ui/spinner", () => ({
  Spinner: () => null,
}));

vi.mock("@/hooks/app_events", () => ({
  emit_auth_ready: vi.fn(),
}));

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => invoke_mock(...args),
}));

vi.mock("@/contexts/auth_context", () => ({
  use_auth: () => ({ ...auth_state, login: vi.fn() }),
}));

vi.mock("@/services/account_manager", () => ({
  get_current_account: async () => current_account_mock(),
  update_account_device_id: async () => undefined,
}));

vi.mock("./desktop_code_sign_in", () => ({
  DesktopCodeSignIn: () => "pair_screen",
  resolve_device_login_session: vi.fn(),
}));

vi.mock("@/native/desktop_device_auth", () => ({
  is_tauri: () => true,
  init_desktop_device_auth: async () => undefined,
  consume_pending_device_login: () => consume_pending_mock(),
  relogin_with_retries: (...args: unknown[]) => relogin_mock(...args),
  forget_device_account: async () => undefined,
  clear_device_session: async () => undefined,
  clear_explicit_sign_out: () => undefined,
  resolve_current_account_device_id: async (
    own: string | null,
    last_paired: string | null,
  ) => own ?? last_paired,
  take_explicit_sign_out: () => false,
}));

const { DesktopPairGate } = await import("./desktop_pair_gate");

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;

async function render_gate() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(<DesktopPairGate>calendar_app</DesktopPairGate>);
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

describe("desktop pair gate while the device check is still running", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth_state.is_authenticated = false;
    invoke_mock.mockResolvedValue({ device_id: "device_1" });
    consume_pending_mock.mockReturnValue(null);
    relogin_mock.mockReturnValue(new Promise(() => {}));
    current_account_mock.mockReturnValue({
      id: "account_1",
      device_id: "device_1",
    });
  });

  afterEach(async () => {
    if (root) await act(async () => root!.unmount());
    container?.remove();
    root = null;
    container = null;
  });

  it("shows the signed in app without waiting for the device check", async () => {
    auth_state.is_authenticated = true;

    await render_gate();

    expect(relogin_mock).toHaveBeenCalled();
    expect(container!.textContent).toBe("calendar_app");
  });

  it("shows the loading screen instead of a blank window", async () => {
    await render_gate();

    expect(relogin_mock).toHaveBeenCalled();
    expect(container!.textContent).toBe("boot_loader");
  });
});
