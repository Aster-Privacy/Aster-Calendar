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
import { keep_local_subscriptions } from "@/services/calendar/subscription_guard";
import type {} from "@/lib/i18n/types";
import type { UserPreferences } from "@/services/api/preferences";

import { useEffect, useCallback, useRef } from "react";

import {
  CROSS_DEVICE_REFRESH_LIVE_POLL_MS,
  CROSS_DEVICE_REFRESH_MIN_INTERVAL_MS,
  CROSS_DEVICE_REFRESH_POLL_MS,
  FONT_SIZE_DEFAULT,
  apply_color_theme_class,
  apply_pending_preferences,
  normalize_font_size_scale,
  normalize_preferences,
  reconcile_low_network_mode,
} from "./helpers";
import { use_preferences_core } from "./use_preferences_core";

import {
  get_preferences,
  sync_quiet_hours_to_server,
  cache_sidebar_state,
  cache_preferences_locally,
  get_cached_preferences,
  preferences_equal,
  DEFAULT_PREFERENCES,
  SESSION_USER_MISMATCH_CODE,
  expected_user_headers,
  report_session_user_mismatch,
} from "@/services/api/preferences";
import { api_client } from "@/services/api/client";
import {
  CLIENT_VAULT_LEVEL,
  VAULT_LEVEL_HEADER,
} from "@/services/api/client/helpers";
import { get_csrf_token_from_cookie } from "@/services/api/csrf";
import { request_cache } from "@/services/api/request_cache";
import { get_effective_base_url } from "@/services/routing/routing_provider";
import { connection_store } from "@/services/routing/connection_store";
import { PREFERENCES_CHANGED_EVENT, sync_client } from "@/services/sync_client";
import { sync_haptic_state } from "@/native/haptic_feedback";
import { write_support_theme_cookie } from "@/lib/support_theme_cookie";
import { set_toast_min_duration } from "@/components/toast/simple_toast";
import {
  set_display_date_format,
  set_display_relative_dates,
  set_display_time_format,
  set_display_time_zone,
} from "@/utils/date_format";
import {
  load_notification_preferences,
  request_notification_permission,
} from "@/services/notification_service";
import { set_low_network_mode } from "@/services/low_network_state";
import {
  set_reply_include_quoted,
  set_reply_prefix_subject,
} from "@/lib/reply_defaults";
import { take_onboarding_preferences } from "@/lib/onboarding_preferences";
import { stop_version_check } from "@/lib/version_check";
import { get_font_stack } from "@/lib/font_options";
import {
  get_primary_font_family,
  is_font_family_loaded,
} from "@/lib/loaded_fonts";
import { get_effective_theme_fields } from "@/lib/theme_sync";
import { ignore_error } from "@/lib/ignore_error";
import { set_badge_count_enabled } from "@/native/badge_preference";
import {
  get_vault_from_memory,
  on_vault_cleared,
} from "@/services/crypto/memory_key_store";

const PAGE_HIDE_BODY_LIMIT = 60 * 1024;

export function use_preferences_provider() {
  const {
    vault,
    is_completing_registration,
    theme,
    preferences,
    set_preferences,
    is_loading,
    set_is_loading,
    has_loaded_from_server,
    set_has_loaded_from_server,
    save_status,
    vault_ref,
    set_theme_ref,
    preferences_ref,
    pending_keys_ref,
    has_loaded_ref,
    is_load_pending_ref,
    fallback_base_ref,
    server_base_ref,
    debounce_timer,
    saved_indicator_timer,
    save_retry_timer,
    latest_prefs_ref,
    is_saving_ref,
    beacon_payload_ref,
    server_blob_unusable_ref,
    begin_remote_read,
    is_remote_read_current,
    do_save,
    flush_save,
    schedule_save,
    update_preference,
    update_preferences,
    reset_to_defaults,
    reset_section,
    apply_visual_preferences,
  } = use_preferences_core();

  const reload_preferences = useCallback(
    async (background = false) => {
      const v = vault_ref.current;

      if (!v) return;

      const read_token = begin_remote_read();
      let response = await get_preferences(v, background);
      let attempt = 0;

      if (background && !response.loaded_from_server) return;

      if (background && !is_remote_read_current(read_token)) return;

      while (!response.loaded_from_server && attempt < 6) {
        attempt += 1;
        const delay_ms = Math.min(500 * 2 ** (attempt - 1), 8000);

        await new Promise((resolve) => setTimeout(resolve, delay_ms));
        response = await get_preferences(v);
      }

      if (response.loaded_from_server && response.data) {
        fallback_base_ref.current = null;
        server_blob_unusable_ref.current = response.server_blob_unusable === true;
        let merged = normalize_preferences({
          ...DEFAULT_PREFERENCES,
          ...response.data,
        });

        const reconciled = reconcile_low_network_mode(merged);

        if (reconciled !== merged) {
          merged = reconciled;
          cache_preferences_locally(merged);
          do_save(merged).catch((caught) =>
            ignore_error(
              "contexts/preferences_context/use_preferences_provider:use_preferences_provider",
              caught,
            ),
          );
        }

        const url_low_bandwidth = new URLSearchParams(
          window.location.search,
        ).get("low_bandwidth");
        const is_same_origin_nav =
          !document.referrer ||
          new URL(document.referrer).origin === window.location.origin;

        if (url_low_bandwidth !== null && is_same_origin_nav) {
          const want_enabled =
            url_low_bandwidth === "1" || url_low_bandwidth === "true";
          const want_disabled =
            url_low_bandwidth === "0" || url_low_bandwidth === "false";

          if (want_enabled || want_disabled) {
            merged = {
              ...merged,
              low_network_mode: want_enabled,
              low_network_mode_user_set: true,
            };
            cache_preferences_locally(merged);
            do_save(merged).catch((caught) =>
              ignore_error(
                "contexts/preferences_context/use_preferences_provider:use_preferences_provider",
                caught,
              ),
            );
          }
        }

        has_loaded_ref.current = true;
        server_base_ref.current = merged;

        const reconciled_read = apply_pending_preferences(
          merged,
          preferences_ref.current,
          pending_keys_ref.current,
        );
        const applied = response.server_blob_unusable
          ? keep_local_subscriptions(reconciled_read, preferences_ref.current)
          : reconciled_read;

        cache_preferences_locally(applied);

        if (latest_prefs_ref.current) latest_prefs_ref.current = applied;

        if (!preferences_equal(applied, preferences_ref.current)) {
          preferences_ref.current = applied;
          set_preferences(applied);
        }

        set_low_network_mode(applied.low_network_mode);
        apply_visual_preferences(applied);
      } else {
        const cached = get_cached_preferences();

        if (cached) {
          const applied = apply_pending_preferences(
            cached,
            preferences_ref.current,
            pending_keys_ref.current,
          );

          preferences_ref.current = applied;
          set_preferences(applied);
          set_low_network_mode(applied.low_network_mode);
          apply_visual_preferences(applied);
          has_loaded_ref.current = true;
          fallback_base_ref.current = applied;
        }
      }

      set_has_loaded_from_server(response.loaded_from_server);
    },
    [apply_visual_preferences],
  );

  const save_now = useCallback(async () => {
    if (!vault_ref.current) return;

    if (debounce_timer.current) {
      clearTimeout(debounce_timer.current);
      debounce_timer.current = null;
    }

    if (save_retry_timer.current) {
      clearTimeout(save_retry_timer.current);
      save_retry_timer.current = null;
    }

    if (!has_loaded_ref.current && !is_load_pending_ref.current) {
      await reload_preferences(true);
    }

    await flush_save();
  }, [
    flush_save,
    reload_preferences,
    vault_ref,
    has_loaded_ref,
    is_load_pending_ref,
    debounce_timer,
    save_retry_timer,
  ]);

  const vault_identity = vault?.identity_key ?? null;
  const loaded_identity_ref = useRef<string | null>(null);

  useEffect(() => {
    if (!vault_identity || is_completing_registration) {
      is_load_pending_ref.current = false;
      set_has_loaded_from_server(false);
      set_is_loading(false);

      return;
    }

    const v = vault_ref.current;

    if (!v) {
      set_is_loading(false);

      return;
    }

    let cancelled = false;

    if (debounce_timer.current) {
      clearTimeout(debounce_timer.current);
      debounce_timer.current = null;
    }
    if (save_retry_timer.current) {
      clearTimeout(save_retry_timer.current);
      save_retry_timer.current = null;
    }
    latest_prefs_ref.current = null;
    pending_keys_ref.current.clear();
    has_loaded_ref.current = false;
    is_load_pending_ref.current = true;
    fallback_base_ref.current = null;
    server_base_ref.current = null;
    server_blob_unusable_ref.current = false;
    beacon_payload_ref.current = null;

    if (
      loaded_identity_ref.current !== null &&
      loaded_identity_ref.current !== vault_identity
    ) {
      preferences_ref.current = DEFAULT_PREFERENCES;
      set_preferences(DEFAULT_PREFERENCES);
    }
    loaded_identity_ref.current = vault_identity;

    (async () => {
      try {
        let attempt = 0;
        let cached_applied = false;

        const apply_cached_fallback = () => {
          if (cached_applied) return;

          const cached = get_cached_preferences();

          if (!cached) return;

          const applied = apply_pending_preferences(
            cached,
            preferences_ref.current,
            pending_keys_ref.current,
          );

          preferences_ref.current = applied;
          set_preferences(applied);
          apply_visual_preferences(applied);
          has_loaded_ref.current = true;
          fallback_base_ref.current = applied;
          cached_applied = true;
          set_is_loading(false);
        };

        apply_cached_fallback();

        let response = await get_preferences(v);

        while (!response.loaded_from_server && attempt < 6) {
          if (cancelled) return;
          attempt += 1;
          const delay_ms = Math.min(500 * 2 ** (attempt - 1), 8000);

          await new Promise((resolve) => setTimeout(resolve, delay_ms));
          response = await get_preferences(v);
        }

        if (cancelled) return;

        if (!response.loaded_from_server) {
          apply_cached_fallback();

          if (cached_applied) {
            response = {
              data: preferences_ref.current,
              loaded_from_server: false,
            };
          }
        }

        if (response.loaded_from_server && response.data) {
          has_loaded_ref.current = true;
          fallback_base_ref.current = null;
          server_blob_unusable_ref.current =
            response.server_blob_unusable === true;

          const normalized = normalize_preferences({
            ...DEFAULT_PREFERENCES,
            ...response.data,
          });
          const merged = reconcile_low_network_mode(normalized);

          server_base_ref.current = merged;

          const queued = take_onboarding_preferences();

          for (const key of Object.keys(queued) as (keyof UserPreferences)[]) {
            preferences_ref.current = {
              ...preferences_ref.current,
              [key]: queued[key],
            };
            pending_keys_ref.current.add(key);
          }

          const applied = apply_pending_preferences(
            merged,
            preferences_ref.current,
            pending_keys_ref.current,
          );

          cache_preferences_locally(applied);
          preferences_ref.current = applied;
          set_preferences(applied);
          set_is_loading(false);

          if (
            merged !== normalized ||
            latest_prefs_ref.current ||
            pending_keys_ref.current.size > 0
          ) {
            schedule_save(applied);
          }

          cache_sidebar_state(
            "sidebar_more_collapsed",
            applied.sidebar_more_collapsed,
          );
          cache_sidebar_state(
            "sidebar_folders_collapsed",
            applied.sidebar_folders_collapsed,
          );
          cache_sidebar_state(
            "sidebar_labels_collapsed",
            applied.sidebar_labels_collapsed,
          );
          cache_sidebar_state(
            "sidebar_aliases_collapsed",
            applied.sidebar_aliases_collapsed,
          );
          apply_visual_preferences(applied);

          await load_notification_preferences(v);

          if (applied.desktop_notifications && "Notification" in window) {
            if (Notification.permission === "default") {
              request_notification_permission();
            }
          }

          if (applied.quiet_hours_enabled) {
            sync_quiet_hours_to_server(
              applied.quiet_hours_enabled,
              applied.quiet_hours_start,
              applied.quiet_hours_end,
            );
          }
        }

        set_has_loaded_from_server(response.loaded_from_server);
      } finally {
        set_is_loading(false);

        if (!cancelled) {
          is_load_pending_ref.current = false;

          if (latest_prefs_ref.current && debounce_timer.current === null) {
            latest_prefs_ref.current = preferences_ref.current;
            void flush_save();
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [vault_identity, is_completing_registration]);

  useEffect(() => {
    set_display_time_zone(preferences.time_zone);
  }, [preferences.time_zone]);

  useEffect(() => {
    set_badge_count_enabled(preferences.badge_count !== false);
  }, [preferences.badge_count]);

  useEffect(() => {
    set_reply_include_quoted(preferences.reply_include_quoted);
  }, [preferences.reply_include_quoted]);

  useEffect(() => {
    set_reply_prefix_subject(preferences.reply_prefix_subject);
  }, [preferences.reply_prefix_subject]);

  useEffect(() => {
    set_display_time_format(preferences.time_format);
    try {
      if (preferences.time_format)
        localStorage.setItem("astermail_time_format", preferences.time_format);
    } catch {
      return;
    }
  }, [preferences.time_format]);

  useEffect(() => {
    set_display_date_format(preferences.date_format);
    try {
      if (preferences.date_format)
        localStorage.setItem("astermail_date_format", preferences.date_format);
    } catch {
      return;
    }
  }, [preferences.date_format]);

  useEffect(() => {
    const enabled = preferences.relative_dates !== false;

    set_display_relative_dates(enabled);
    try {
      localStorage.setItem("astermail_relative_dates", String(enabled));
    } catch {
      return;
    }
  }, [preferences.relative_dates]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "reduce-motion",
      preferences.reduce_motion,
    );
  }, [preferences.reduce_motion]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "compact-mode",
      preferences.compact_mode,
    );
  }, [preferences.compact_mode]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-scale",
      String(
        normalize_font_size_scale(preferences.font_size_scale) /
          FONT_SIZE_DEFAULT,
      ),
    );
  }, [preferences.font_size_scale]);

  const effective_theme_fields = get_effective_theme_fields(preferences);

  useEffect(() => {
    apply_color_theme_class(
      effective_theme_fields.color_theme,
      preferences.accent_color,
      preferences.accent_color_hover,
      effective_theme_fields.custom_theme_seed,
      theme === "dark",
      preferences.custom_theme_overrides,
    );
  }, [
    effective_theme_fields.color_theme,
    preferences.accent_color,
    preferences.accent_color_hover,
    effective_theme_fields.custom_theme_seed,
    preferences.custom_theme_overrides,
    theme,
  ]);

  useEffect(() => {
    if (is_loading) return;
    if (!has_loaded_ref.current) return;

    set_theme_ref.current(effective_theme_fields.theme);
  }, [effective_theme_fields.theme, is_loading]);

  useEffect(() => {
    if (is_loading) return;
    if (!has_loaded_ref.current) return;

    write_support_theme_cookie(
      effective_theme_fields.theme,
      effective_theme_fields.color_theme,
      preferences.accent_color,
      effective_theme_fields.custom_theme_seed,
    );
  }, [
    is_loading,
    effective_theme_fields.theme,
    effective_theme_fields.color_theme,
    preferences.accent_color,
    effective_theme_fields.custom_theme_seed,
  ]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-sans",
      get_font_stack(preferences.font_choice),
    );
  }, [preferences.font_choice]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "high-contrast",
      preferences.high_contrast,
    );
  }, [preferences.high_contrast]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "reduce-transparency",
      preferences.reduce_transparency,
    );
  }, [preferences.reduce_transparency]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "link-underlines",
      preferences.link_underlines,
    );
  }, [preferences.link_underlines]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dyslexia-font",
      preferences.dyslexia_font,
    );
  }, [preferences.dyslexia_font]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "text-spacing",
      preferences.text_spacing,
    );
  }, [preferences.text_spacing]);

  useEffect(() => {
    sync_haptic_state(preferences.haptic_enabled);
  }, [preferences.haptic_enabled]);

  useEffect(() => {
    set_toast_min_duration(preferences.toast_duration_ms);
  }, [preferences.toast_duration_ms]);

  useEffect(() => {
    const style_id = "aster-low-network-fonts";

    const sync_low_network_style = () => {
      const existing = document.getElementById(style_id);

      if (!preferences.low_network_mode) {
        existing?.remove();

        return;
      }

      const rules = [
        "@media all { .animate-pulse, [class*='animate-'] { animation: none !important; transition: none !important; } }",
      ];
      const family = get_primary_font_family(
        get_font_stack(preferences.font_choice),
      );

      if (family && !is_font_family_loaded(family)) {
        rules.unshift(
          "*, *::before, *::after { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important; }",
        );
      }

      const style = existing ?? document.createElement("style");

      style.id = style_id;
      style.textContent = rules.join("\n");

      if (!existing) document.head.appendChild(style);
    };

    if (preferences.low_network_mode) {
      stop_version_check();
    }

    sync_low_network_style();
    set_low_network_mode(preferences.low_network_mode);

    if (!preferences.low_network_mode || typeof document === "undefined") {
      return;
    }

    const fonts = document.fonts;

    if (!fonts?.addEventListener) return;

    fonts.addEventListener("loadingdone", sync_low_network_style);

    return () => {
      fonts.removeEventListener("loadingdone", sync_low_network_style);
    };
  }, [preferences.low_network_mode, preferences.font_choice]);

  useEffect(() => {
    const nav_conn = (
      navigator as unknown as {
        connection?: {
          saveData?: boolean;
          effectiveType?: string;
          addEventListener: (e: string, h: () => void) => void;
          removeEventListener: (e: string, h: () => void) => void;
        };
      }
    ).connection;

    if (!nav_conn || typeof nav_conn.addEventListener !== "function") return;
    if (preferences.low_network_mode_user_set) return;
    if (preferences.low_network_mode) return;

    const handle_connection_change = () => {
      if (nav_conn.saveData !== true) return;

      update_preferences({ low_network_mode: true }, true);
    };

    nav_conn.addEventListener("change", handle_connection_change);

    return () =>
      nav_conn.removeEventListener("change", handle_connection_change);
  }, [
    preferences.low_network_mode,
    preferences.low_network_mode_user_set,
    update_preferences,
  ]);

  useEffect(() => {
    if (!vault_identity || is_completing_registration) return;

    let cancelled = false;
    let in_flight = false;
    let refresh_queued = false;
    let last_refresh_ms = 0;

    const refresh_from_other_devices = () => {
      if (cancelled || in_flight) return;
      if (document.visibilityState !== "visible") return;
      if (is_saving_ref.current) return;
      if (latest_prefs_ref.current) return;
      if (!has_loaded_ref.current) return;

      const now = Date.now();

      if (now - last_refresh_ms < CROSS_DEVICE_REFRESH_MIN_INTERVAL_MS) return;
      last_refresh_ms = now;
      in_flight = true;

      reload_preferences(true)
        .catch((caught) =>
          ignore_error(
            "contexts/preferences_context/use_preferences_provider:refresh_from_other_devices",
            caught,
          ),
        )
        .finally(() => {
          in_flight = false;

          if (refresh_queued) {
            refresh_queued = false;
            last_refresh_ms = 0;
            refresh_from_other_devices();
          }
        });
    };

    const refresh_from_push = () => {
      if (in_flight) {
        refresh_queued = true;

        return;
      }
      last_refresh_ms = 0;
      refresh_from_other_devices();
    };

    const poll_from_other_devices = () => {
      if (
        sync_client.is_connected() &&
        Date.now() - last_refresh_ms < CROSS_DEVICE_REFRESH_LIVE_POLL_MS
      ) {
        return;
      }

      refresh_from_other_devices();
    };

    const poll_id = window.setInterval(
      poll_from_other_devices,
      CROSS_DEVICE_REFRESH_POLL_MS,
    );

    window.addEventListener("focus", refresh_from_other_devices);
    window.addEventListener(PREFERENCES_CHANGED_EVENT, refresh_from_push);
    document.addEventListener("visibilitychange", refresh_from_other_devices);

    return () => {
      cancelled = true;
      window.clearInterval(poll_id);
      window.removeEventListener("focus", refresh_from_other_devices);
      window.removeEventListener(PREFERENCES_CHANGED_EVENT, refresh_from_push);
      document.removeEventListener(
        "visibilitychange",
        refresh_from_other_devices,
      );
    };
  }, [vault_identity, is_completing_registration, reload_preferences]);

  useEffect(() => {
    const flush_via_beacon = () => {
      if (!latest_prefs_ref.current || !beacon_payload_ref.current) return;

      if (!has_loaded_ref.current) {
        beacon_payload_ref.current = null;
        latest_prefs_ref.current = null;

        return;
      }

      const live_vault = get_vault_from_memory();

      if (
        !live_vault ||
        live_vault.identity_key !== beacon_payload_ref.current.identity ||
        api_client.get_identity_mismatch_user_id()
      ) {
        beacon_payload_ref.current = null;
        latest_prefs_ref.current = null;

        return;
      }

      cache_preferences_locally(latest_prefs_ref.current);

      if (
        fallback_base_ref.current ||
        server_blob_unusable_ref.current ||
        pending_keys_ref.current.has("calendar_ics_subscriptions")
      ) {
        beacon_payload_ref.current = null;

        return;
      }

      const method = connection_store.get_method();

      if (method === "tor" || method === "tor_snowflake") {
        beacon_payload_ref.current = null;
        latest_prefs_ref.current = null;

        return;
      }

      let url: string;

      try {
        const api_base = import.meta.env.VITE_API_URL || "/api";

        url = `${get_effective_base_url(api_base)}/settings/v1/preferences`;
      } catch {
        beacon_payload_ref.current = null;
        latest_prefs_ref.current = null;

        return;
      }

      const body = JSON.stringify({
        encrypted_preferences: beacon_payload_ref.current.encrypted,
        preferences_nonce: beacon_payload_ref.current.nonce,
        expected_version: beacon_payload_ref.current.expected_version,
      });

      if (body.length > PAGE_HIDE_BODY_LIMIT) return;

      const csrf = get_csrf_token_from_cookie();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        [VAULT_LEVEL_HEADER]: CLIENT_VAULT_LEVEL,
        ...expected_user_headers(),
      };

      if (csrf) {
        headers["X-CSRF-Token"] = csrf;
      }

      request_cache.invalidate("/settings/v1/preferences");
      fetch(url, {
        method: "PUT",
        headers,
        credentials: "include",
        keepalive: true,
        body,
      })
        .then(async (response) => {
          if (response.status !== 409) return;
          const body = (await response.json().catch(() => null)) as {
            code?: string;
          } | null;

          if (body?.code === SESSION_USER_MISMATCH_CODE) {
            report_session_user_mismatch();
          }
        })
        .catch((caught) =>
        ignore_error(
          "contexts/preferences_context/use_preferences_provider:flush_via_beacon",
          caught,
        ),
      );

      beacon_payload_ref.current = null;
      latest_prefs_ref.current = null;
    };

    const flush_on_hide = () => {
      if (document.visibilityState !== "hidden") return;

      flush_via_beacon();
    };

    const drop_beacon_on_vault_clear = on_vault_cleared(() => {
      beacon_payload_ref.current = null;
      latest_prefs_ref.current = null;
    });

    window.addEventListener("beforeunload", flush_via_beacon);
    window.addEventListener("pagehide", flush_via_beacon);
    document.addEventListener("visibilitychange", flush_on_hide);

    return () => {
      drop_beacon_on_vault_clear();
      window.removeEventListener("beforeunload", flush_via_beacon);
      window.removeEventListener("pagehide", flush_via_beacon);
      document.removeEventListener("visibilitychange", flush_on_hide);

      if (latest_prefs_ref.current) {
        do_save(latest_prefs_ref.current);
      }

      if (debounce_timer.current) {
        clearTimeout(debounce_timer.current);
      }

      if (saved_indicator_timer.current) {
        clearTimeout(saved_indicator_timer.current);
      }

      if (save_retry_timer.current) {
        clearTimeout(save_retry_timer.current);
        save_retry_timer.current = null;
      }
    };
  }, [do_save]);

  const has_unsaved_changes =
    save_status === "pending" || save_status === "saving";

  return {
    preferences,
    is_loading,
    has_loaded_from_server,
    save_status,
    update_preference,
    update_preferences,
    reset_to_defaults,
    reset_section,
    reload_preferences,
    save_now,
    has_unsaved_changes,
  };
}
