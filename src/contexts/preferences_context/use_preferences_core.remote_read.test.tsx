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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

const auth_state = vi.hoisted(() => ({
  vault: { identity_key: "identity-a" } as { identity_key: string } | null,
}));
const live_vault = vi.hoisted(() => ({
  current: { identity_key: "identity-a" } as { identity_key: string } | null,
}));

vi.mock("@/contexts/auth_context", () => ({
  use_auth: () => ({
    vault: auth_state.vault,
    is_completing_registration: false,
  }),
}));

vi.mock("@/contexts/theme_context", () => ({
  useTheme: () => ({ theme: "light", set_theme_preference: () => {} }),
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ set_language: () => {} }),
}));

vi.mock("@/services/crypto/memory_key_store", () => ({
  get_vault_from_memory: () => live_vault.current,
  is_account_key_load_pending: () => false,
}));

vi.mock("@/services/api/client", () => ({
  api_client: { confirm_session_identity: async () => true },
}));

vi.mock("@/services/notification_service", () => ({
  load_notification_preferences: async () => undefined,
}));

vi.mock("@/services/api/preferences", async (import_original) => ({
  ...(await import_original<typeof import("@/services/api/preferences")>()),
  get_cached_preferences: () => null,
  get_cached_text_size: () => null,
  get_preferences: vi.fn(),
  save_preferences: vi.fn(),
  cache_preferences_locally: vi.fn(),
}));

const preferences_api = await import("@/services/api/preferences");
const { use_preferences_core } = await import("./use_preferences_core");

type CoreHook = ReturnType<typeof use_preferences_core>;

function Probe({ on_render }: { on_render: (hook: CoreHook) => void }) {
  on_render(use_preferences_core());

  return null;
}

describe("use_preferences_core remote reads", () => {
  let container: HTMLDivElement;
  let root: Root;
  const result: { current: CoreHook } = { current: null as unknown as CoreHook };

  const render = async () => {
    await act(async () => {
      root.render(
        <Probe
          on_render={(hook) => {
            result.current = hook;
          }}
        />,
      );
    });
  };

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    vi.mocked(preferences_api.save_preferences).mockReset();
    vi.mocked(preferences_api.get_preferences).mockReset();
    auth_state.vault = { identity_key: "identity-a" };
    live_vault.current = { identity_key: "identity-a" };
  });

  it("rejects a background read that started before a subscription save finished", async () => {
    const stale = { ...preferences_api.DEFAULT_PREFERENCES };
    const with_subscription = {
      ...stale,
      calendar_ics_subscriptions: [
        { id: "s1", url: "https://feeds.example.com/a.ics", name: "A", color: "#123456" },
      ],
    };

    vi.mocked(preferences_api.get_preferences).mockResolvedValue({
      data: stale,
      loaded_from_server: true,
    });
    vi.mocked(preferences_api.save_preferences).mockResolvedValue({
      data: { success: true },
    });

    await render();
    result.current.has_loaded_ref.current = true;
    result.current.server_base_ref.current = stale;

    const read_token = result.current.begin_remote_read();

    result.current.latest_prefs_ref.current = with_subscription;

    await act(async () => {
      await result.current.flush_save();
    });

    expect(result.current.is_remote_read_current(read_token)).toBe(false);
    expect(
      result.current.is_remote_read_current(result.current.begin_remote_read()),
    ).toBe(true);
  });

  it("rejects a background read that started before a local change was queued", async () => {
    await render();

    const read_token = result.current.begin_remote_read();

    act(() => {
      result.current.schedule_save({
        ...preferences_api.DEFAULT_PREFERENCES,
        time_format: "12h",
      });
    });

    expect(result.current.is_remote_read_current(read_token)).toBe(false);

    window.clearTimeout(result.current.debounce_timer.current ?? undefined);
  });

  it("never writes an empty subscription list over an unusable server blob", async () => {
    const sub = {
      id: "s1",
      url: "https://feeds.example.com/a.ics",
      name: "A",
      color: "#123456",
    };
    const had = {
      ...preferences_api.DEFAULT_PREFERENCES,
      calendar_ics_subscriptions: [sub],
    };
    const emptied = {
      ...preferences_api.DEFAULT_PREFERENCES,
      calendar_ics_subscriptions: [],
      time_format: "12h" as const,
    };

    vi.mocked(preferences_api.get_preferences).mockResolvedValue({
      data: preferences_api.DEFAULT_PREFERENCES,
      loaded_from_server: true,
      server_blob_unusable: true,
    });
    vi.mocked(preferences_api.save_preferences).mockResolvedValue({
      data: { success: true },
    });

    await render();
    result.current.has_loaded_ref.current = true;
    result.current.server_base_ref.current = had;
    result.current.latest_prefs_ref.current = emptied;
    result.current.pending_keys_ref.current.add("time_format");

    await act(async () => {
      await result.current.flush_save();
    });

    expect(preferences_api.save_preferences).not.toHaveBeenCalled();
  });

  it("keeps entries when a subscription write omits them", async () => {
    const sub = {
      id: "s1",
      url: "https://feeds.example.com/a.ics",
      name: "A",
      color: "#123456",
    };

    await render();
    result.current.preferences_ref.current = {
      ...preferences_api.DEFAULT_PREFERENCES,
      calendar_ics_subscriptions: [sub],
    };

    act(() => {
      result.current.update_preference("calendar_ics_subscriptions", []);
    });

    expect(
      result.current.preferences_ref.current.calendar_ics_subscriptions,
    ).toEqual([sub]);

    window.clearTimeout(result.current.debounce_timer.current ?? undefined);
  });
});
