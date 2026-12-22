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
import type { EncryptedVault } from "@/services/crypto/key_manager";
import type { CustomCategoryRule } from "@/data/category_catalog";
import type { LanguageCode } from "@/lib/i18n/types";
import type { ScheduleRange } from "@/services/calendar/schedule_range";
import type { WorkingWeek } from "@/services/calendar/working_location";
import type {
  HolidayCalendar,
  HolidayRegion,
} from "@/services/calendar/holidays";

import { api_client } from "./client";
import { get_stored_field_readiness } from "./stored_key_readiness";

import { HASH_ALG } from "@/services/crypto/constants";
import {
  account_data_write_key,
  retry_after_account_key_load,
} from "@/services/crypto/account_data_writer";
import {
  decrypt_aes_gcm_with_fallback,
  get_account_data_crypto_keys,
  sealed_under_public_constant,
} from "@/services/crypto/legacy_keks";
import {
  is_usable_identity_key,
  with_identity_key,
} from "@/services/crypto/identity_key_required";
import {
  has_revision,
  open_record,
  seal_record,
} from "@/services/calendar/preference_record";
import {
  accept_preferences_snapshot,
  accepted_preferences_version,
  may_initialize_preferences,
  requires_revision,
} from "@/services/calendar/preference_checkpoint";
import { hold_calendar_floors } from "@/services/calendar/preferences_floor_hold";
import { array_to_base64, base64_to_array } from "@/services/crypto/envelope";
import {
  DEFAULT_ENABLED_CATEGORIES,
  sanitize_custom_categories,
} from "@/data/category_catalog";
import {
  DEFAULT_INBOX_PAGE_SIZE,
  clamp_inbox_page_size,
} from "@/lib/inbox_page_size";
import { ignore_error } from "@/lib/ignore_error";
import {
  DEFAULT_SCHEDULE_RANGE,
  resolve_schedule_range,
} from "@/services/calendar/schedule_range";
import { sanitize_tag_colors } from "@/services/calendar/tag_colors";
import {
  holiday_calendar_preferences,
  resolve_holiday_calendars,
} from "@/services/calendar/holidays";
import {
  EMPTY_WORKING_WEEK,
  normalize_working_week,
} from "@/services/calendar/working_location";
import { locale_date_format, locale_time_format } from "@/utils/date_format";
import {
  detect_browser_language,
  get_display_name,
} from "@/lib/i18n/languages";

export const EXPECTED_USER_HEADER = "X-Aster-Expected-User";
export const SESSION_USER_MISMATCH_CODE = "SESSION_USER_MISMATCH";

export function expected_user_headers(): Record<string, string> {
  const expected_user_id = api_client.get_expected_user_id();

  return expected_user_id ? { [EXPECTED_USER_HEADER]: expected_user_id } : {};
}

function floor_account_id(): string | null {
  try {
    return api_client.get_expected_user_id();
  } catch {
    return null;
  }
}

export function report_session_user_mismatch(): void {
  api_client
    .confirm_session_identity()
    .catch((caught) =>
      ignore_error(
        "services/api/preferences:report_session_user_mismatch",
        caught,
      ),
    );
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: string;
  language_explicit?: boolean;
  time_zone: string;
  date_format: string;
  time_format: "12h" | "24h";
  relative_dates: boolean;
  auto_save_drafts: boolean;
  auto_save_recent_recipients: boolean;
  density: string;
  mail_list_density: string;
  show_profile_pictures: boolean;
  show_email_preview: boolean;
  default_send_mode: string;
  undo_send_period: string;
  undo_send_enabled: boolean;
  undo_send_seconds: number;
  auto_advance: string;
  smart_reply: boolean;
  desktop_notifications: boolean;
  sound: boolean;
  badge_count: boolean;
  push_notifications: boolean;
  notify_new_email: boolean;
  notify_replies: boolean;
  notify_mentions: boolean;
  toast_position:
    | "top"
    | "bottom"
    | "top-right"
    | "bottom-right"
    | "top-left"
    | "bottom-left";
  toast_duration_ms: number;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  two_factor_auth: boolean;
  show_read_receipts: boolean;
  review_prompt_web_done: boolean;
  review_prompt_android_done: boolean;
  send_read_receipts: boolean;
  block_external_images: boolean;
  encrypt_emails: boolean;
  warn_external_recipients: boolean;
  auto_discover_keys: boolean;
  require_encryption: boolean;
  obscure_subject_when_encrypted: boolean;
  obscure_subject_user_set: boolean;
  show_encryption_indicators: boolean;
  publish_to_wkd: boolean;
  publish_to_keyservers: boolean;
  signature_mode: "disabled" | "auto" | "manual";
  signature_placement: "below" | "above";
  default_signature_id: string | null;
  profile_color: string;
  email_view_mode: "popup" | "split" | "fullpage";
  settings_view_mode: "fullpage" | "popup";
  keyboard_shortcuts_enabled: boolean;
  confirm_before_delete: boolean;
  confirm_before_archive: boolean;
  confirm_before_spam: boolean;
  confirm_before_quick_actions: boolean;
  mark_as_read_delay: "immediate" | "1_second" | "3_seconds" | "never";
  reading_pane_position: "right" | "bottom" | "hidden";
  default_reply_behavior: "reply" | "reply_all";
  reply_include_quoted: boolean;
  reply_prefix_subject: boolean;
  load_remote_images: "always" | "ask" | "never";
  block_external_content: boolean;
  external_content_blocking_mode: "trackers" | "images" | "both";
  block_remote_images: boolean;
  block_remote_fonts: boolean;
  block_remote_css: boolean;
  block_tracking_pixels: boolean;
  show_tracking_protection: boolean;
  skip_draft_delete_confirmation: boolean;
  split_pane_width: number;
  split_pane_height: number;
  contacts_pane_width: number;
  session_timeout_enabled: boolean;
  session_timeout_minutes: number;
  forward_secrecy_enabled: boolean;
  key_rotation_hours: number;
  key_history_limit: number;
  accent_color: string;
  accent_color_hover: string;
  color_theme:
    | "default"
    | "custom"
    | "purple"
    | "green"
    | "rose"
    | "orange"
    | "teal"
    | "indigo"
    | "amber"
    | "cyan"
    | "slate"
    | "aster-blue"
    | "lime"
    | "fuchsia"
    | "emerald"
    | "pink"
    | "black";
  custom_theme_seed: string;
  custom_theme_overrides: Record<string, string>;
  theme_sync_enabled_web: boolean;
  theme_web: string;
  color_theme_web: string;
  custom_theme_seed_web: string;
  theme_sync_enabled_ios?: boolean;
  theme_ios?: string;
  color_theme_ios?: string;
  custom_theme_seed_ios?: string;
  theme_sync_enabled_android?: boolean;
  theme_android?: string;
  color_theme_android?: string;
  custom_theme_seed_android?: string;
  font_choice: string;
  email_font_choice: string;
  reduce_motion: boolean;
  compact_mode: boolean;
  font_size_scale: number;
  high_contrast: boolean;
  reduce_transparency: boolean;
  link_underlines: boolean;
  hide_scrollbars: boolean;
  fill_all_icons: boolean;
  keep_empty_reading_pane: boolean;
  hide_recovery_email_reminder: boolean;
  dyslexia_font: boolean;
  text_spacing: boolean;
  color_vision_mode:
    "none" | "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";
  external_link_warning_dismissed: boolean;
  notification_banner_dismissed: boolean;
  account_security_banner_dismissed: boolean;
  special_offer_seen: boolean;
  special_offer_dismissed: boolean;
  twin_address_banner_dismissed: boolean;
  locked_data_banner_dismissed: string;
  biometric_app_lock_enabled: boolean;
  biometric_send_enabled: boolean;
  biometric_settings_enabled: boolean;
  haptic_enabled: boolean;
  compose_mode: "rich_text" | "plain_text";
  compose_font_size: "small" | "normal" | "large" | "huge";
  compose_font_color: string;
  protected_folder_lock_mode: "session" | "on_leave";
  mobile_toolbar_actions: string[];
  swipe_left_action: string;
  swipe_right_action: string;
  sidebar_more_collapsed: boolean;
  sidebar_folders_collapsed: boolean;
  sidebar_labels_collapsed: boolean;
  sidebar_aliases_collapsed: boolean;
  sidebar_minimized: boolean;
  sidebar_width: number;
  calendar_default_view:
    "month" | "week" | "day" | "agenda" | "year" | "custom";
  calendar_custom_view_days: number;
  calendar_schedule_range: ScheduleRange;
  calendar_schedule_custom_start: string;
  calendar_schedule_custom_end: string;
  calendar_week_starts_on: "sunday" | "monday" | "saturday";
  calendar_show_weekends: boolean;
  calendar_show_week_numbers: boolean;
  calendar_alternate_calendar:
    "none" | "chinese" | "hebrew" | "islamic" | "persian" | "indian";
  calendar_working_hours_start: number;
  calendar_working_hours_end: number;
  calendar_dim_non_working_hours: boolean;
  calendar_default_event_duration: number;
  calendar_default_reminder_minutes: number;
  calendar_default_all_day_reminder_minutes: number;
  calendar_default_calendar_id: string;
  calendar_show_event_location: boolean;
  calendar_secondary_timezone: string;
  calendar_timezone: string;
  calendar_show_declined_events: boolean;
  calendar_fade_past_events: boolean;
  calendar_working_week: WorkingWeek;
  calendar_density: "responsive" | "compact";
  calendar_speedy_meetings: boolean;
  calendar_auto_add_invitations: "always" | "when_responding";
  calendar_default_event_availability: "busy" | "free";
  calendar_default_event_visibility: "default" | "public" | "private";
  calendar_default_event_color: string;
  calendar_default_event_location: string;
  calendar_default_conference_url: string;
  calendar_world_clock_timezones: string[];
  calendar_short_events_full_size: boolean;
  calendar_show_current_time_indicator: boolean;
  calendar_scroll_to_first_event: boolean;
  calendar_confirm_before_delete: boolean;
  calendar_month_max_events: number;
  calendar_working_days: number[];
  calendar_default_guests_can_modify: boolean;
  calendar_default_guests_can_invite: boolean;
  calendar_default_guests_can_see_guests: boolean;
  calendar_v3_only: boolean;
  calendar_default_invite_sender: string;
  calendar_keyboard_shortcuts_enabled: boolean;
  calendar_notifications_mode: "off" | "alerts" | "desktop";
  calendar_notification_sound: boolean;
  calendar_notify_only_accepted: boolean;
  calendar_holiday_region: HolidayRegion;
  calendar_holiday_calendars: HolidayCalendar[];
  calendar_day_split_by_calendar: boolean;
  calendar_insights_include_subscriptions: boolean;
  calendar_show_birthdays: boolean;
  calendar_birthdays_hidden: boolean;
  calendar_birthdays_name: string;
  calendar_birthdays_color: string;
  calendar_birthdays_removed: boolean;
  calendar_holidays_color: string;
  calendar_event_color_overrides: Record<string, string>;
  calendar_tour_completed: boolean;
  calendar_ics_subscriptions: {
    id: string;
    url: string;
    name: string;
    color: string;
    hidden?: boolean;
  }[];
  calendar_tag_colors: Record<string, string>;
  calendar_busy_feed_calendars: string[];
  calendar_revision_floors: {
    event: Record<string, number>;
    calendar: Record<string, number>;
  };
  calendar_revision_tombstones: {
    event: Record<string, number>;
    calendar: Record<string, number>;
  };
  task_lists?: { id: string; name: string; sort: "my_order" | "date" }[];
  notification_banner_snooze_until: string;
  storage_format: "aster" | "ipfs";
  force_dark_mode_emails: boolean;
  conversation_grouping: boolean;
  conversation_order: "asc" | "desc";
  inbox_sort_order: "newest_first" | "oldest_first";
  inbox_categories_enabled: boolean;
  enabled_categories: string[];
  custom_categories: CustomCategoryRule[];
  show_message_size: boolean;
  show_alias_indicators: boolean;
  show_badges_in_signature: boolean;
  show_aster_branding: boolean;
  show_signature_separator: boolean;
  viewer_toolbar_mode: "simple" | "advanced";
  search_encrypted_content: boolean;
  migration_haptic_v1_done: boolean;
  migration_tracker_blocking_v2_done: boolean;
  migration_toast_position_v1_done: boolean;
  migration_viewer_toolbar_v1_done: boolean;
  migration_signature_placement_v1_done: boolean;
  html_rendering_mode: "html" | "plain_text";
  prefer_plain_text: boolean;
  low_network_mode: boolean;
  low_network_mode_user_set: boolean;
  show_side_panel: boolean;
  strip_exif_on_compose: boolean;
  thread_count_position: "left" | "right";
  compose_window_mode: "default" | "fullscreen" | "minimized";
  reactions_enabled: boolean;
  purge_locked_folder_on_delete: boolean;
  family_setup_wizard_dismissed: boolean;
  translate_incoming: "off" | "ask" | "always";
  translate_languages: string[];
  translate_never_languages: string[];
  muted_folder_tokens: string[];
  muted_notification_categories: string[];
  inbox_page_size: number;
  iconic_sounds_enabled: boolean;
}

const QUIET_HOURS_RETRY_DELAY_MS = 2000;

let quiet_hours_sequence = 0;
let quiet_hours_chain: Promise<unknown> = Promise.resolve();

export function sync_quiet_hours_to_server(
  enabled: boolean,
  start_time: string,
  end_time: string,
): Promise<boolean> {
  quiet_hours_sequence += 1;

  const sequence = quiet_hours_sequence;
  const run = quiet_hours_chain.then(() =>
    send_quiet_hours(sequence, enabled, start_time, end_time),
  );

  quiet_hours_chain = run.catch(() => undefined);

  return run;
}

async function send_quiet_hours(
  sequence: number,
  enabled: boolean,
  start_time: string,
  end_time: string,
): Promise<boolean> {
  if (sequence !== quiet_hours_sequence) return true;

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const attempt = async (): Promise<boolean> => {
    try {
      const response = await api_client.put(
        "/sync/v1/quiet-hours",
        {
          enabled,
          start_time,
          end_time,
          timezone,
        },
        { skip_upgrade_prompt: true },
      );

      return !response.error;
    } catch (e) {
      if (import.meta.env.DEV) console.error(e);

      return false;
    }
  };

  if (await attempt()) return true;

  await new Promise((resolve) =>
    setTimeout(resolve, QUIET_HOURS_RETRY_DELAY_MS),
  );

  if (sequence !== quiet_hours_sequence) return true;

  return attempt();
}

interface GetPreferencesApiResponse {
  encrypted_preferences: string | null;
  preferences_nonce: string | null;
  preferences_version?: number;
}

interface SavePreferencesApiResponse {
  preferences_version?: number;
  success: boolean;
}

export async function derive_preferences_key_raw(
  identity_key: string,
): Promise<Uint8Array> {
  const key_material = new TextEncoder().encode(
    identity_key + "astermail-preferences-v1",
  );
  const hash = await crypto.subtle.digest(HASH_ALG, key_material);

  return new Uint8Array(hash);
}

async function derive_preferences_key(
  vault: EncryptedVault,
): Promise<CryptoKey> {
  const raw = await derive_preferences_key_raw(
    with_identity_key(vault).identity_key,
  );

  return crypto.subtle.importKey(
    "raw",
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function revision_writes(account: string | null): Promise<boolean> {
  return (
    import.meta.env.VITE_PREFERENCE_REVISION === "true" ||
    requires_revision(account) ||
    (!!account && (await get_stored_field_readiness()))
  );
}

async function encrypt_preferences(
  preferences: UserPreferences,
  vault: EncryptedVault,
  account: string | null,
  expected: number | undefined,
  allow_bound: boolean,
): Promise<{ encrypted: string; nonce: string }> {
  const bound = allow_bound || requires_revision(account);

  if (bound && expected === undefined)
    throw new Error("Load preferences first");
  const key =
    (await account_data_write_key("astermail-preferences-v1")) ??
    (await derive_preferences_key(vault));
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(
    JSON.stringify(hold_calendar_floors(preferences, account)),
  );

  const encrypted =
    bound && expected !== undefined
      ? await seal_record(key, nonce, data, account, expected + 1)
      : new Uint8Array(
          await crypto.subtle.encrypt(
            { name: "AES-GCM", iv: nonce },
            key,
            data,
          ),
        );

  return {
    encrypted: array_to_base64(encrypted),
    nonce: array_to_base64(nonce),
  };
}

async function decrypt_preferences(
  encrypted: string,
  nonce: string,
  vault: EncryptedVault,
  account: string | null,
  version: number | undefined,
): Promise<UserPreferences> {
  const key = is_usable_identity_key(vault.identity_key)
    ? await derive_preferences_key(vault)
    : null;
  const encrypted_data = Uint8Array.from(atob(encrypted), (c) =>
    c.charCodeAt(0),
  );
  const nonce_data = Uint8Array.from(atob(nonce), (c) => c.charCodeAt(0));

  const decrypted = await retry_after_account_key_load(() =>
    has_revision(encrypted_data)
      ? open_record(
          [
            ...(key ? [key] : []),
            ...get_account_data_crypto_keys(PREFERENCES_CONTEXT),
          ],
          nonce_data,
          encrypted_data,
          account,
          version,
        )
      : decrypt_aes_gcm_with_fallback(key, encrypted_data, nonce_data),
  );

  return JSON.parse(new TextDecoder().decode(decrypted));
}

export type PreferencesConversionResult =
  | "converted"
  | "already_converted"
  | "not_found"
  | "unavailable"
  | "conflict"
  | "failed";

const PREFERENCES_CONTEXT = "astermail-preferences-v1";

function equal_bytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;

  let diff = 0;

  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];

  return diff === 0;
}

function is_preferences_object(bytes: Uint8Array): boolean {
  try {
    const parsed = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );

    return !!parsed && typeof parsed === "object" && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

export async function convert_preferences_to_account_key(
  vault: EncryptedVault,
): Promise<PreferencesConversionResult> {
  const account_id = floor_account_id();
  const write_key = await account_data_write_key(PREFERENCES_CONTEXT);

  if (!write_key) return "unavailable";

  let response;

  try {
    response = await api_client.get<GetPreferencesApiResponse>(
      "/settings/v1/preferences",
      { skip_cache: true },
    );
  } catch {
    return "failed";
  }

  if (response.error || !response.data) return "failed";

  const { encrypted_preferences, preferences_nonce, preferences_version } =
    response.data;

  if (!encrypted_preferences || !preferences_nonce) return "not_found";
  if (
    typeof preferences_version !== "number" ||
    !Number.isInteger(preferences_version) ||
    preferences_version < 0
  ) {
    return "unavailable";
  }

  let ciphertext: Uint8Array;
  let stored_nonce: Uint8Array;

  try {
    ciphertext = base64_to_array(encrypted_preferences);
    stored_nonce = base64_to_array(preferences_nonce);
  } catch {
    return "failed";
  }

  const bound = has_revision(ciphertext);
  const already_converted = await (
    bound
      ? open_record(
          [write_key],
          stored_nonce,
          ciphertext,
          account_id,
          preferences_version,
        )
      : crypto.subtle.decrypt(
          { name: "AES-GCM", iv: stored_nonce },
          write_key,
          ciphertext,
        )
  ).then(
    (data) => is_preferences_object(new Uint8Array(data)),
    () => false,
  );

  if (already_converted) {
    return account_id === floor_account_id() &&
      (await accept_preferences_snapshot(
        account_id,
        preferences_version,
        encrypted_preferences,
      ))
      ? "already_converted"
      : "failed";
  }

  let plaintext: Uint8Array;

  try {
    const identity = is_usable_identity_key(vault.identity_key)
      ? await derive_preferences_key(vault)
      : null;

    plaintext = new Uint8Array(
      bound
        ? await open_record(
            [
              ...(identity ? [identity] : []),
              ...get_account_data_crypto_keys(PREFERENCES_CONTEXT),
            ],
            stored_nonce,
            ciphertext,
            account_id,
            preferences_version,
          )
        : await decrypt_aes_gcm_with_fallback(
            identity,
            ciphertext,
            stored_nonce,
          ),
    );
  } catch {
    return "failed";
  }

  try {
    if (!is_preferences_object(plaintext)) return "failed";
    if (
      !(await accept_preferences_snapshot(
        account_id,
        preferences_version,
        encrypted_preferences,
      ))
    ) {
      return "failed";
    }

    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const bind = bound || (await revision_writes(account_id));
    const next = preferences_version + 1;
    const sealed = bind
      ? await seal_record(write_key, nonce, plaintext, account_id, next)
      : new Uint8Array(
          await crypto.subtle.encrypt(
            { name: "AES-GCM", iv: nonce },
            write_key,
            plaintext,
          ),
        );
    const reopened = new Uint8Array(
      bind
        ? await open_record([write_key], nonce, sealed, account_id, next)
        : await crypto.subtle.decrypt(
            { name: "AES-GCM", iv: nonce },
            write_key,
            sealed,
          ),
    );

    if (!equal_bytes(reopened, plaintext)) return "failed";
    reopened.fill(0);

    if (account_id !== floor_account_id()) return "failed";

    const saved = await api_client.put<SavePreferencesApiResponse>(
      "/settings/v1/preferences",
      {
        encrypted_preferences: array_to_base64(sealed),
        preferences_nonce: array_to_base64(nonce),
        expected_version: preferences_version,
      },
      { headers: expected_user_headers() },
    );

    if (saved.server_code === SESSION_USER_MISMATCH_CODE) {
      report_session_user_mismatch();

      return "failed";
    }

    if (saved.server_code === "PREFERENCES_VERSION_CONFLICT") {
      return "conflict";
    }

    return !saved.error &&
      saved.data?.success === true &&
      account_id === floor_account_id() &&
      (!bind || saved.data.preferences_version === next) &&
      (await accept_preferences_snapshot(
        account_id,
        saved.data.preferences_version,
        array_to_base64(sealed),
      ))
      ? "converted"
      : "failed";
  } catch {
    return "failed";
  } finally {
    plaintext.fill(0);
  }
}

const PREFS_CACHE_KEY = "aster_preferences_cache";
const TEXT_SIZE_CACHE_KEY = "aster_text_size";
const MIGRATION_FLAGS_KEY = "aster_pref_migrations_done";

type MigrationFlag =
  | "migration_calendar_trash_v1_done"
  | "migration_haptic_v1_done"
  | "migration_tracker_blocking_v2_done"
  | "migration_toast_position_v1_done"
  | "migration_viewer_toolbar_v1_done"
  | "migration_signature_placement_v1_done";

function read_local_migration_flag(flag: MigrationFlag): boolean {
  try {
    const raw = localStorage.getItem(MIGRATION_FLAGS_KEY);

    if (!raw) return false;
    const parsed = JSON.parse(raw);

    return parsed?.[flag] === true;
  } catch {
    return false;
  }
}

function write_local_migration_flag(flag: MigrationFlag): void {
  try {
    const raw = localStorage.getItem(MIGRATION_FLAGS_KEY);
    const state = raw ? JSON.parse(raw) : {};

    state[flag] = true;
    localStorage.setItem(MIGRATION_FLAGS_KEY, JSON.stringify(state));
  } catch (caught) {
    ignore_error("services/api/preferences:write_local_migration_flag", caught);
  }
}

export const CACHEABLE_PREFERENCE_KEYS: readonly (keyof UserPreferences)[] = [
  "theme",
  "language",
  "time_zone",
  "date_format",
  "time_format",
  "relative_dates",
  "auto_save_drafts",
  "auto_save_recent_recipients",
  "density",
  "mail_list_density",
  "show_profile_pictures",
  "show_email_preview",
  "default_send_mode",
  "undo_send_period",
  "undo_send_enabled",
  "reply_include_quoted",
  "reply_prefix_subject",
  "undo_send_seconds",
  "auto_advance",
  "smart_reply",
  "desktop_notifications",
  "sound",
  "badge_count",
  "push_notifications",
  "notify_new_email",
  "notify_replies",
  "notify_mentions",
  "toast_position",
  "toast_duration_ms",
  "quiet_hours_enabled",
  "quiet_hours_start",
  "quiet_hours_end",
  "two_factor_auth",
  "show_read_receipts",
  "review_prompt_web_done",
  "review_prompt_android_done",
  "send_read_receipts",
  "block_external_images",
  "calendar_default_view",
  "calendar_custom_view_days",
  "calendar_schedule_range",
  "calendar_schedule_custom_start",
  "calendar_schedule_custom_end",
  "calendar_week_starts_on",
  "calendar_show_weekends",
  "calendar_show_week_numbers",
  "calendar_alternate_calendar",
  "calendar_working_hours_start",
  "calendar_working_hours_end",
  "calendar_dim_non_working_hours",
  "calendar_default_event_duration",
  "calendar_default_reminder_minutes",
  "calendar_default_all_day_reminder_minutes",
  "calendar_default_calendar_id",
  "calendar_show_event_location",
  "calendar_secondary_timezone",
  "calendar_show_declined_events",
  "calendar_fade_past_events",
  "calendar_working_week",
  "calendar_density",
  "calendar_speedy_meetings",
  "calendar_auto_add_invitations",
  "calendar_default_event_availability",
  "calendar_default_event_visibility",
  "calendar_default_event_color",
  "calendar_default_event_location",
  "calendar_world_clock_timezones",
  "calendar_short_events_full_size",
  "calendar_show_current_time_indicator",
  "calendar_scroll_to_first_event",
  "calendar_confirm_before_delete",
  "calendar_month_max_events",
  "calendar_working_days",
  "calendar_default_guests_can_modify",
  "calendar_default_guests_can_invite",
  "calendar_default_guests_can_see_guests",
  "calendar_keyboard_shortcuts_enabled",
  "calendar_notifications_mode",
  "calendar_notification_sound",
  "calendar_notify_only_accepted",
  "calendar_holiday_region",
  "calendar_holiday_calendars",
  "calendar_day_split_by_calendar",
  "calendar_insights_include_subscriptions",
  "calendar_show_birthdays",
  "calendar_birthdays_hidden",
  "calendar_birthdays_name",
  "calendar_birthdays_color",
  "calendar_birthdays_removed",
  "calendar_holidays_color",
  "calendar_tour_completed",
  "encrypt_emails",
  "warn_external_recipients",
  "auto_discover_keys",
  "require_encryption",
  "obscure_subject_when_encrypted",
  "obscure_subject_user_set",
  "show_encryption_indicators",
  "publish_to_wkd",
  "publish_to_keyservers",
  "signature_mode",
  "signature_placement",
  "default_signature_id",
  "profile_color",
  "email_view_mode",
  "settings_view_mode",
  "keyboard_shortcuts_enabled",
  "confirm_before_delete",
  "confirm_before_archive",
  "confirm_before_spam",
  "confirm_before_quick_actions",
  "mark_as_read_delay",
  "reading_pane_position",
  "default_reply_behavior",
  "load_remote_images",
  "block_external_content",
  "external_content_blocking_mode",
  "block_remote_images",
  "block_remote_fonts",
  "block_remote_css",
  "block_tracking_pixels",
  "show_tracking_protection",
  "skip_draft_delete_confirmation",
  "split_pane_width",
  "split_pane_height",
  "contacts_pane_width",
  "session_timeout_enabled",
  "session_timeout_minutes",
  "forward_secrecy_enabled",
  "key_rotation_hours",
  "key_history_limit",
  "accent_color",
  "accent_color_hover",
  "color_theme",
  "custom_theme_seed",
  "custom_theme_overrides",
  "theme_sync_enabled_web",
  "theme_web",
  "color_theme_web",
  "custom_theme_seed_web",
  "font_choice",
  "email_font_choice",
  "reduce_motion",
  "compact_mode",
  "font_size_scale",
  "high_contrast",
  "reduce_transparency",
  "link_underlines",
  "dyslexia_font",
  "text_spacing",
  "color_vision_mode",
  "external_link_warning_dismissed",
  "notification_banner_dismissed",
  "account_security_banner_dismissed",
  "special_offer_seen",
  "special_offer_dismissed",
  "twin_address_banner_dismissed",
  "locked_data_banner_dismissed",
  "biometric_app_lock_enabled",
  "biometric_send_enabled",
  "biometric_settings_enabled",
  "haptic_enabled",
  "compose_mode",
  "compose_font_size",
  "compose_font_color",
  "protected_folder_lock_mode",
  "mobile_toolbar_actions",
  "swipe_left_action",
  "swipe_right_action",
  "sidebar_more_collapsed",
  "sidebar_folders_collapsed",
  "sidebar_labels_collapsed",
  "sidebar_aliases_collapsed",
  "sidebar_minimized",
  "sidebar_width",
  "notification_banner_snooze_until",
  "storage_format",
  "force_dark_mode_emails",
  "conversation_grouping",
  "conversation_order",
  "inbox_sort_order",
  "inbox_categories_enabled",
  "enabled_categories",
  "custom_categories",
  "show_message_size",
  "show_alias_indicators",
  "show_badges_in_signature",
  "show_aster_branding",
  "show_signature_separator",
  "viewer_toolbar_mode",
  "search_encrypted_content",
  "migration_haptic_v1_done",
  "migration_tracker_blocking_v2_done",
  "migration_toast_position_v1_done",
  "migration_viewer_toolbar_v1_done",
  "migration_signature_placement_v1_done",
  "html_rendering_mode",
  "prefer_plain_text",
  "low_network_mode",
  "low_network_mode_user_set",
  "show_side_panel",
  "strip_exif_on_compose",
  "thread_count_position",
  "compose_window_mode",
  "reactions_enabled",
  "purge_locked_folder_on_delete",
  "family_setup_wizard_dismissed",
  "translate_incoming",
  "translate_languages",
  "translate_never_languages",
  "muted_notification_categories",
  "inbox_page_size",
  "iconic_sounds_enabled",
];

export function cacheable_preferences(
  prefs: UserPreferences,
): Partial<UserPreferences> {
  const subset: Partial<UserPreferences> = {};

  for (const key of CACHEABLE_PREFERENCE_KEYS) {
    if (key in prefs) {
      (subset as Record<string, unknown>)[key] = prefs[key];
    }
  }

  return subset;
}

export function calendar_trash_migration_done(): boolean {
  return read_local_migration_flag("migration_calendar_trash_v1_done");
}

export function mark_calendar_trash_migration_done(): void {
  write_local_migration_flag("migration_calendar_trash_v1_done");
}

let legacy_calendar_trash: unknown = null;

export function take_legacy_calendar_trash(): unknown {
  const value = legacy_calendar_trash;

  legacy_calendar_trash = null;

  return value;
}

export function cache_preferences_locally(prefs: UserPreferences): void {
  try {
    localStorage.setItem(
      PREFS_CACHE_KEY,
      JSON.stringify(cacheable_preferences(prefs)),
    );
    localStorage.setItem(
      TEXT_SIZE_CACHE_KEY,
      JSON.stringify({
        font_size_scale: prefs.font_size_scale,
        compact_mode: prefs.compact_mode === true,
      }),
    );
  } catch (caught) {
    ignore_error("services/api/preferences:cache_preferences_locally", caught);
  }
}

export function get_cached_text_size(): {
  font_size_scale?: unknown;
  compact_mode?: boolean;
} | null {
  try {
    const cached = localStorage.getItem(TEXT_SIZE_CACHE_KEY);

    if (cached) {
      const parsed = JSON.parse(cached) as Record<string, unknown>;

      return {
        font_size_scale: parsed.font_size_scale,
        compact_mode: parsed.compact_mode === true,
      };
    }
  } catch (caught) {
    ignore_error("services/api/preferences:get_cached_text_size", caught);
  }

  return null;
}

export function clear_preferences_cache(): void {
  try {
    localStorage.removeItem(PREFS_CACHE_KEY);
  } catch (caught) {
    ignore_error("services/api/preferences:clear_preferences_cache", caught);
  }
}

export function get_cached_preferences(): UserPreferences | null {
  try {
    const cached = localStorage.getItem(PREFS_CACHE_KEY);

    if (cached) {
      const parsed = JSON.parse(cached) as Record<string, unknown>;

      return build_merged_preferences(parsed, null);
    }
  } catch (caught) {
    ignore_error("services/api/preferences:get_cached_preferences", caught);
  }

  return null;
}

const SIDEBAR_CACHE_KEY = "aster_sidebar_state";

export function get_cached_sidebar_state(key: string): boolean {
  try {
    const cached = localStorage.getItem(SIDEBAR_CACHE_KEY);

    if (cached) {
      const parsed = JSON.parse(cached);

      if (typeof parsed[key] === "boolean") return parsed[key];
    }
  } catch (caught) {
    ignore_error("services/api/preferences:get_cached_sidebar_state", caught);
  }

  return false;
}

export function cache_sidebar_state(key: string, value: boolean): void {
  try {
    const cached = localStorage.getItem(SIDEBAR_CACHE_KEY);
    const state = cached ? JSON.parse(cached) : {};

    state[key] = value;
    localStorage.setItem(SIDEBAR_CACHE_KEY, JSON.stringify(state));
  } catch (caught) {
    ignore_error("services/api/preferences:cache_sidebar_state", caught);
  }
}

export function explicit_language_preference(
  code: LanguageCode,
): Pick<UserPreferences, "language" | "language_explicit"> {
  return { language: get_display_name(code), language_explicit: true };
}

function default_language_label(): string {
  if (typeof navigator === "undefined") return "English";

  try {
    return get_display_name(detect_browser_language());
  } catch {
    return "English";
  }
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "dark",
  language: default_language_label(),
  time_zone: "auto",
  date_format: locale_date_format(),
  time_format: locale_time_format(),
  relative_dates: true,
  auto_save_drafts: true,
  auto_save_recent_recipients: true,
  density: "Comfortable",
  mail_list_density: "compact",
  show_profile_pictures: true,
  show_email_preview: true,
  default_send_mode: "Send",
  undo_send_period: "10 seconds",
  undo_send_enabled: true,
  reply_include_quoted: true,
  reply_prefix_subject: true,
  undo_send_seconds: 10,
  auto_advance: "Go to next message",
  smart_reply: true,
  desktop_notifications: false,
  sound: true,
  badge_count: true,
  push_notifications: true,
  notify_new_email: true,
  notify_replies: true,
  notify_mentions: true,
  toast_position: "bottom",
  toast_duration_ms: 2000,
  quiet_hours_enabled: false,
  quiet_hours_start: "22:00",
  quiet_hours_end: "07:00",
  two_factor_auth: true,
  show_read_receipts: false,
  review_prompt_web_done: false,
  review_prompt_android_done: false,
  send_read_receipts: false,
  block_external_images: false,
  calendar_default_view: "month",
  calendar_custom_view_days: 4,
  calendar_schedule_range: DEFAULT_SCHEDULE_RANGE,
  calendar_schedule_custom_start: "",
  calendar_schedule_custom_end: "",
  calendar_week_starts_on: "sunday",
  calendar_show_weekends: true,
  calendar_show_week_numbers: false,
  calendar_alternate_calendar: "none",
  calendar_working_hours_start: 8,
  calendar_working_hours_end: 18,
  calendar_dim_non_working_hours: false,
  calendar_default_event_duration: 60,
  calendar_default_reminder_minutes: 10,
  calendar_default_all_day_reminder_minutes: 420,
  calendar_default_calendar_id: "",
  calendar_show_event_location: true,
  calendar_secondary_timezone: "",
  calendar_timezone: "",
  calendar_show_declined_events: true,
  calendar_fade_past_events: true,
  calendar_working_week: EMPTY_WORKING_WEEK,
  calendar_density: "responsive",
  calendar_speedy_meetings: false,
  calendar_auto_add_invitations: "when_responding",
  calendar_default_event_availability: "busy",
  calendar_default_event_visibility: "default",
  calendar_default_event_color: "",
  calendar_default_event_location: "",
  calendar_default_conference_url: "",
  calendar_world_clock_timezones: [],
  calendar_short_events_full_size: false,
  calendar_show_current_time_indicator: true,
  calendar_scroll_to_first_event: false,
  calendar_confirm_before_delete: true,
  calendar_month_max_events: 3,
  calendar_working_days: [1, 2, 3, 4, 5],
  calendar_default_guests_can_modify: false,
  calendar_default_guests_can_invite: true,
  calendar_default_guests_can_see_guests: true,
  calendar_v3_only: false,
  calendar_default_invite_sender: "",
  calendar_keyboard_shortcuts_enabled: true,
  calendar_notifications_mode: "alerts",
  calendar_notification_sound: false,
  calendar_notify_only_accepted: false,
  calendar_holiday_region: "none",
  calendar_holiday_calendars: [],
  calendar_day_split_by_calendar: false,
  calendar_insights_include_subscriptions: true,
  calendar_show_birthdays: false,
  calendar_birthdays_hidden: false,
  calendar_birthdays_name: "",
  calendar_birthdays_color: "",
  calendar_birthdays_removed: false,
  calendar_holidays_color: "",
  calendar_event_color_overrides: {},
  calendar_tour_completed: false,
  calendar_ics_subscriptions: [],
  calendar_tag_colors: {},
  calendar_busy_feed_calendars: [],
  calendar_revision_floors: { event: {}, calendar: {} },
  calendar_revision_tombstones: { event: {}, calendar: {} },
  encrypt_emails: false,
  warn_external_recipients: true,
  auto_discover_keys: false,
  require_encryption: false,
  obscure_subject_when_encrypted: true,
  obscure_subject_user_set: false,
  show_encryption_indicators: true,
  publish_to_wkd: false,
  publish_to_keyservers: false,
  signature_mode: "auto",
  signature_placement: "above",
  default_signature_id: null,
  profile_color: "#3b82f6",
  email_view_mode: "split",
  settings_view_mode: "fullpage",
  keyboard_shortcuts_enabled: true,
  confirm_before_delete: false,
  confirm_before_archive: false,
  confirm_before_spam: false,
  confirm_before_quick_actions: true,
  mark_as_read_delay: "immediate",
  reading_pane_position: "right",
  default_reply_behavior: "reply",
  load_remote_images: "never",
  block_external_content: true,
  external_content_blocking_mode: "both",
  block_remote_images: true,
  block_remote_fonts: true,
  block_remote_css: true,
  block_tracking_pixels: true,
  show_tracking_protection: true,
  skip_draft_delete_confirmation: false,
  split_pane_width: 0,
  split_pane_height: 0,
  contacts_pane_width: 400,
  session_timeout_enabled: false,
  session_timeout_minutes: 30,
  forward_secrecy_enabled: false,
  key_rotation_hours: 168,
  key_history_limit: 0,
  accent_color: "#3b82f6",
  accent_color_hover: "#2563eb",
  color_theme: "default",
  custom_theme_seed: "#3b82f6",
  custom_theme_overrides: {},
  theme_sync_enabled_web: true,
  theme_web: "",
  color_theme_web: "",
  custom_theme_seed_web: "",
  font_choice: "default",
  email_font_choice: "match_app",
  reduce_motion: false,
  compact_mode: false,
  font_size_scale: 15,
  high_contrast: false,
  reduce_transparency: false,
  link_underlines: false,
  hide_scrollbars: false,
  fill_all_icons: false,
  keep_empty_reading_pane: false,
  hide_recovery_email_reminder: false,
  dyslexia_font: false,
  text_spacing: false,
  color_vision_mode: "none",
  external_link_warning_dismissed: false,
  notification_banner_dismissed: false,
  account_security_banner_dismissed: false,
  special_offer_seen: false,
  special_offer_dismissed: false,
  twin_address_banner_dismissed: false,
  locked_data_banner_dismissed: "",
  biometric_app_lock_enabled: false,
  biometric_send_enabled: false,
  biometric_settings_enabled: false,
  haptic_enabled: true,
  compose_mode: "rich_text",
  compose_font_size: "normal",
  compose_font_color: "",
  protected_folder_lock_mode: "session",
  mobile_toolbar_actions: ["mark_read", "trash", "archive", "star"],
  swipe_left_action: "archive",
  swipe_right_action: "toggle_read",
  sidebar_more_collapsed: false,
  sidebar_folders_collapsed: false,
  sidebar_labels_collapsed: false,
  sidebar_aliases_collapsed: false,
  sidebar_minimized: false,
  sidebar_width: 256,
  notification_banner_snooze_until: "",
  storage_format: "aster",
  force_dark_mode_emails: false,
  conversation_grouping: true,
  conversation_order: "asc",
  inbox_sort_order: "newest_first",
  inbox_categories_enabled: true,
  enabled_categories: [...DEFAULT_ENABLED_CATEGORIES],
  custom_categories: [],
  show_message_size: false,
  show_alias_indicators: true,
  show_badges_in_signature: true,
  show_aster_branding: true,
  show_signature_separator: true,
  viewer_toolbar_mode: "advanced",
  search_encrypted_content: true,
  migration_haptic_v1_done: false,
  migration_tracker_blocking_v2_done: false,
  migration_toast_position_v1_done: false,
  migration_viewer_toolbar_v1_done: false,
  migration_signature_placement_v1_done: false,
  html_rendering_mode: "html",
  prefer_plain_text: false,
  low_network_mode: false,
  low_network_mode_user_set: false,
  show_side_panel: true,
  strip_exif_on_compose: true,
  thread_count_position: "left",
  compose_window_mode: "default",
  reactions_enabled: true,
  purge_locked_folder_on_delete: false,
  family_setup_wizard_dismissed: false,
  translate_incoming: "off",
  translate_languages: [],
  translate_never_languages: [],
  muted_folder_tokens: [],
  muted_notification_categories: [],
  inbox_page_size: DEFAULT_INBOX_PAGE_SIZE,
  iconic_sounds_enabled: false,
};

export function registration_preferences(): UserPreferences {
  return {
    ...DEFAULT_PREFERENCES,
    block_remote_images: false,
    load_remote_images: "always",
    external_content_blocking_mode: "trackers",
    migration_tracker_blocking_v2_done: true,
  };
}

type GetPreferencesViaHttpResult =
  UserPreferences | "not_found" | "decrypt_failed" | "awaiting_rewrap" | null;

async function get_preferences_via_http(
  vault: EncryptedVault,
  skip_cache = false,
): Promise<GetPreferencesViaHttpResult> {
  const account_id = floor_account_id();
  let response;

  try {
    response = await api_client.get<GetPreferencesApiResponse>(
      "/settings/v1/preferences",
      skip_cache ? { skip_cache: true } : undefined,
    );
  } catch {
    return null;
  }

  if (response.error || !response.data) {
    return null;
  }

  const { encrypted_preferences, preferences_nonce, preferences_version } =
    response.data;

  if (account_id !== floor_account_id()) return null;

  if (!encrypted_preferences || !preferences_nonce) {
    return may_initialize_preferences(account_id) ? "not_found" : null;
  }

  let preferences: UserPreferences;

  try {
    preferences = await decrypt_preferences(
      encrypted_preferences,
      preferences_nonce,
      vault,
      account_id,
      preferences_version,
    );
  } catch {
    if (!may_initialize_preferences(account_id)) return null;

    return (await preferences_await_mail_rewrap(
      encrypted_preferences,
      preferences_nonce,
    ))
      ? "awaiting_rewrap"
      : "decrypt_failed";
  }

  if (
    !preferences ||
    typeof preferences !== "object" ||
    Array.isArray(preferences)
  )
    return null;

  if (
    !(await accept_preferences_snapshot(
      account_id,
      preferences_version,
      encrypted_preferences,
    ))
  ) {
    return null;
  }

  return account_id === floor_account_id() ? preferences : null;
}

async function preferences_await_mail_rewrap(
  encrypted_preferences: string,
  preferences_nonce: string,
): Promise<boolean> {
  try {
    return await sealed_under_public_constant(
      base64_to_array(encrypted_preferences),
      base64_to_array(preferences_nonce),
    );
  } catch {
    return false;
  }
}

type SavePreferencesOutcome = "saved" | "failed" | "session_user_mismatch";

async function save_preferences_via_http(
  preferences: UserPreferences,
  vault: EncryptedVault,
  mode: "save" | "register" = "save",
): Promise<SavePreferencesOutcome> {
  const account_id = floor_account_id();
  const bound = await revision_writes(account_id);
  const expected_version =
    mode === "register"
      ? 0
      : (accepted_preferences_version(account_id) ??
        (bound && may_initialize_preferences(account_id)
          ? 0
          : undefined));
  const { encrypted, nonce } = await encrypt_preferences(
    preferences,
    vault,
    account_id,
    expected_version,
    bound,
  );

  if (account_id !== floor_account_id()) return "session_user_mismatch";

  const response = await api_client.put<SavePreferencesApiResponse>(
    "/settings/v1/preferences",
    {
      encrypted_preferences: encrypted,
      preferences_nonce: nonce,
      ...(expected_version !== undefined && { expected_version }),
    },
    { headers: expected_user_headers() },
  );

  if (response.server_code === SESSION_USER_MISMATCH_CODE) {
    report_session_user_mismatch();

    return "session_user_mismatch";
  }

  return !response.error &&
    response.data?.success === true &&
    account_id === floor_account_id() &&
    (!has_revision(base64_to_array(encrypted)) ||
      response.data.preferences_version === (expected_version ?? 0) + 1) &&
    (await accept_preferences_snapshot(
      account_id,
      response.data.preferences_version,
      encrypted,
    ))
    ? "saved"
    : "failed";
}

const LEGACY_OLDEST_FIRST = "oldest";
const SUPPORTED_DATE_FORMATS = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"];
const SWIPE_ACTION_IDS = [
  "archive",
  "delete",
  "toggle_read",
  "snooze",
  "star",
  "spam",
  "none",
];
const LEGACY_SWIPE_ACTIONS: Record<string, string> = {
  trash: "delete",
  mark_read: "toggle_read",
  mark_unread: "toggle_read",
  read: "toggle_read",
  unread: "toggle_read",
};

function normalize_swipe_action(raw: unknown, fallback: string): string {
  const id = typeof raw === "string" ? raw.trim().toLowerCase() : "";

  if (id === "") return fallback;
  if (LEGACY_SWIPE_ACTIONS[id]) return LEGACY_SWIPE_ACTIONS[id];

  return SWIPE_ACTION_IDS.includes(id) ? id : fallback;
}

const NULLABLE_PREFERENCE_KEYS = new Set<string>(["default_signature_id"]);
const MAX_BUSY_FEED_CALENDARS = 500;
const MAX_CALENDAR_ID_LENGTH = 128;

export function sanitize_busy_feed_calendars(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const ids = new Set<string>();

  for (const id of value) {
    if (
      typeof id === "string" &&
      id.length > 0 &&
      id.length <= MAX_CALENDAR_ID_LENGTH
    ) {
      ids.add(id);
    }

    if (ids.size >= MAX_BUSY_FEED_CALENDARS) break;
  }

  return Array.from(ids);
}

export function build_merged_preferences(
  server: Record<string, unknown>,
  cached: UserPreferences | null,
): UserPreferences {
  if (
    Array.isArray(server.calendar_trash) &&
    server.calendar_trash.length > 0
  ) {
    legacy_calendar_trash = server.calendar_trash;
  }

  const cleaned = Object.fromEntries(
    Object.entries(server).filter(
      ([key, value]) =>
        key !== "calendar_trash" &&
        value !== undefined &&
        (value !== null || NULLABLE_PREFERENCE_KEYS.has(key)),
    ),
  );
  const merged = {
    ...DEFAULT_PREFERENCES,
    ...(cached ?? {}),
    ...cleaned,
  } as UserPreferences;

  if (
    merged.theme !== "light" &&
    merged.theme !== "dark" &&
    merged.theme !== "system"
  ) {
    merged.theme = "dark";
  }

  if (server.block_external_content === undefined) {
    if (
      server.load_remote_images !== undefined &&
      merged.load_remote_images === "always" &&
      server.block_tracking_pixels === undefined
    ) {
      merged.block_external_content = false;
    } else {
      merged.block_external_content = true;
    }
  }

  if (server.external_content_blocking_mode === undefined) {
    if (!merged.block_external_content) {
      merged.external_content_blocking_mode = "trackers";
    } else if (merged.block_remote_images && merged.block_tracking_pixels) {
      merged.external_content_blocking_mode = "both";
    } else if (merged.block_remote_images) {
      merged.external_content_blocking_mode = "images";
    } else {
      merged.external_content_blocking_mode = "trackers";
    }
  }

  if (typeof merged.calendar_schedule_custom_start !== "string") {
    merged.calendar_schedule_custom_start = "";
  }

  if (typeof merged.calendar_schedule_custom_end !== "string") {
    merged.calendar_schedule_custom_end = "";
  }

  merged.calendar_working_week = normalize_working_week(
    merged.calendar_working_week,
  );

  merged.calendar_schedule_range = resolve_schedule_range(
    merged.calendar_schedule_range,
    merged.calendar_schedule_custom_start,
    merged.calendar_schedule_custom_end,
  );

  merged.calendar_tag_colors = sanitize_tag_colors(merged.calendar_tag_colors);
  Object.assign(
    merged,
    holiday_calendar_preferences(resolve_holiday_calendars(merged)),
  );
  merged.calendar_busy_feed_calendars = sanitize_busy_feed_calendars(
    merged.calendar_busy_feed_calendars,
  );

  merged.custom_categories = sanitize_custom_categories(
    merged.custom_categories,
  );
  merged.hide_scrollbars = merged.hide_scrollbars === true;
  merged.fill_all_icons = merged.fill_all_icons === true;
  merged.keep_empty_reading_pane = merged.keep_empty_reading_pane === true;
  merged.hide_recovery_email_reminder =
    merged.hide_recovery_email_reminder === true;
  merged.enabled_categories = Array.isArray(merged.enabled_categories)
    ? merged.enabled_categories.filter((c) => typeof c === "string")
    : [...DEFAULT_ENABLED_CATEGORIES];

  if (
    merged.translate_incoming !== "off" &&
    merged.translate_incoming !== "ask" &&
    merged.translate_incoming !== "always"
  ) {
    merged.translate_incoming = "off";
  }
  merged.translate_languages = Array.isArray(merged.translate_languages)
    ? merged.translate_languages.filter((c) => typeof c === "string")
    : [];
  merged.translate_never_languages = Array.isArray(
    merged.translate_never_languages,
  )
    ? merged.translate_never_languages.filter((c) => typeof c === "string")
    : [];
  merged.muted_folder_tokens = Array.isArray(merged.muted_folder_tokens)
    ? merged.muted_folder_tokens.filter((c) => typeof c === "string")
    : [];
  merged.muted_notification_categories = Array.isArray(
    merged.muted_notification_categories,
  )
    ? merged.muted_notification_categories.filter(
        (c) => typeof c === "string" && c !== "primary",
      )
    : [];
  merged.mobile_toolbar_actions = Array.isArray(merged.mobile_toolbar_actions)
    ? merged.mobile_toolbar_actions.filter((c) => typeof c === "string")
    : [...DEFAULT_PREFERENCES.mobile_toolbar_actions];
  merged.inbox_page_size = clamp_inbox_page_size(merged.inbox_page_size);
  merged.iconic_sounds_enabled = merged.iconic_sounds_enabled === true;

  if (
    merged.inbox_sort_order !== "newest_first" &&
    merged.inbox_sort_order !== "oldest_first"
  ) {
    merged.inbox_sort_order =
      (merged.conversation_order as string) === LEGACY_OLDEST_FIRST
        ? "oldest_first"
        : DEFAULT_PREFERENCES.inbox_sort_order;
  }

  if (
    merged.conversation_order !== "asc" &&
    merged.conversation_order !== "desc"
  ) {
    merged.conversation_order = DEFAULT_PREFERENCES.conversation_order;
  }

  if (!SUPPORTED_DATE_FORMATS.includes(merged.date_format)) {
    merged.date_format = DEFAULT_PREFERENCES.date_format;
  }

  if (merged.time_format !== "12h" && merged.time_format !== "24h") {
    merged.time_format = DEFAULT_PREFERENCES.time_format;
  }

  merged.relative_dates = merged.relative_dates !== false;

  merged.swipe_left_action = normalize_swipe_action(
    merged.swipe_left_action,
    DEFAULT_PREFERENCES.swipe_left_action,
  );
  merged.swipe_right_action = normalize_swipe_action(
    merged.swipe_right_action,
    DEFAULT_PREFERENCES.swipe_right_action,
  );

  if (merged.obscure_subject_user_set !== true) {
    merged.obscure_subject_when_encrypted = true;
  }

  return merged;
}

export async function get_preferences(
  vault: EncryptedVault | null,
  skip_cache = false,
): Promise<{
  data: UserPreferences;
  loaded_from_server: boolean;
  server_blob_unusable?: boolean;
  server_blob_undecryptable?: boolean;
}> {
  if (!vault) {
    return { data: DEFAULT_PREFERENCES, loaded_from_server: false };
  }

  try {
    let result = await get_preferences_via_http(vault, skip_cache);

    if (result === "not_found") {
      const confirmation = await get_preferences_via_http(vault, true);

      if (confirmation === null) {
        return { data: DEFAULT_PREFERENCES, loaded_from_server: false };
      }

      result = confirmation;
    }

    if (result === "not_found") {
      const initial: UserPreferences = {
        ...DEFAULT_PREFERENCES,
        ...(get_cached_preferences() ?? {}),
        migration_haptic_v1_done: true,
        migration_tracker_blocking_v2_done: true,
        migration_toast_position_v1_done: true,
        migration_viewer_toolbar_v1_done: true,
        migration_signature_placement_v1_done: true,
      };

      write_local_migration_flag("migration_haptic_v1_done");
      write_local_migration_flag("migration_tracker_blocking_v2_done");
      write_local_migration_flag("migration_toast_position_v1_done");
      write_local_migration_flag("migration_viewer_toolbar_v1_done");
      write_local_migration_flag("migration_signature_placement_v1_done");

      return {
        data: initial,
        loaded_from_server: true,
        server_blob_unusable: true,
      };
    }

    if (result === "awaiting_rewrap") {
      const cached = get_cached_preferences();

      return {
        data: cached
          ? { ...DEFAULT_PREFERENCES, ...cached }
          : DEFAULT_PREFERENCES,
        loaded_from_server: false,
      };
    }

    if (result === "decrypt_failed") {
      const cached = get_cached_preferences();

      if (cached) {
        const recovered: UserPreferences = {
          ...DEFAULT_PREFERENCES,
          ...cached,
          migration_haptic_v1_done: true,
          migration_tracker_blocking_v2_done: true,
          migration_toast_position_v1_done: true,
          migration_viewer_toolbar_v1_done: true,
          migration_signature_placement_v1_done: true,
        };

        return {
          data: recovered,
          loaded_from_server: true,
          server_blob_unusable: true,
          server_blob_undecryptable: true,
        };
      }

      return { data: DEFAULT_PREFERENCES, loaded_from_server: false };
    }

    if (!result) {
      return { data: DEFAULT_PREFERENCES, loaded_from_server: false };
    }

    const preferences = result;

    let merged = hold_calendar_floors(
      build_merged_preferences(
        preferences as unknown as Record<string, unknown>,
        get_cached_preferences(),
      ),
      floor_account_id(),
    );

    let needs_migration_save = false;

    if (
      !merged.migration_haptic_v1_done &&
      !read_local_migration_flag("migration_haptic_v1_done")
    ) {
      merged.haptic_enabled = true;
      merged.migration_haptic_v1_done = true;
      write_local_migration_flag("migration_haptic_v1_done");
      needs_migration_save = true;
    } else if (!merged.migration_haptic_v1_done) {
      merged.migration_haptic_v1_done = true;
      needs_migration_save = true;
    }

    if (
      !merged.migration_tracker_blocking_v2_done &&
      !read_local_migration_flag("migration_tracker_blocking_v2_done")
    ) {
      merged.block_external_content = true;
      merged.external_content_blocking_mode = "both";
      merged.block_remote_images = true;
      merged.block_tracking_pixels = true;
      merged.block_remote_fonts = true;
      merged.block_remote_css = true;
      merged.load_remote_images = "never";
      merged.migration_tracker_blocking_v2_done = true;
      write_local_migration_flag("migration_tracker_blocking_v2_done");
      needs_migration_save = true;
    } else if (!merged.migration_tracker_blocking_v2_done) {
      merged.migration_tracker_blocking_v2_done = true;
      needs_migration_save = true;
    }

    if (
      !merged.migration_toast_position_v1_done &&
      !read_local_migration_flag("migration_toast_position_v1_done")
    ) {
      if (merged.toast_position === "bottom-right") {
        merged.toast_position = "bottom";
      }
      merged.migration_toast_position_v1_done = true;
      write_local_migration_flag("migration_toast_position_v1_done");
      needs_migration_save = true;
    } else if (!merged.migration_toast_position_v1_done) {
      merged.migration_toast_position_v1_done = true;
      needs_migration_save = true;
    }

    if (
      !merged.migration_viewer_toolbar_v1_done &&
      !read_local_migration_flag("migration_viewer_toolbar_v1_done")
    ) {
      merged.viewer_toolbar_mode = "advanced";
      merged.migration_viewer_toolbar_v1_done = true;
      write_local_migration_flag("migration_viewer_toolbar_v1_done");
      needs_migration_save = true;
    } else if (!merged.migration_viewer_toolbar_v1_done) {
      merged.migration_viewer_toolbar_v1_done = true;
      needs_migration_save = true;
    }

    if (
      !merged.migration_signature_placement_v1_done &&
      !read_local_migration_flag("migration_signature_placement_v1_done")
    ) {
      if (merged.signature_placement === "below") {
        merged.signature_placement = "above";
      }
      merged.migration_signature_placement_v1_done = true;
      write_local_migration_flag("migration_signature_placement_v1_done");
      needs_migration_save = true;
    } else if (!merged.migration_signature_placement_v1_done) {
      merged.migration_signature_placement_v1_done = true;
      needs_migration_save = true;
    }

    if (needs_migration_save) {
      const ok = await save_preferences_via_http(merged, vault).catch(
        () => false,
      );

      if (!ok) {
        save_preferences_via_http(merged, vault).catch((caught) =>
          ignore_error("services/api/preferences:get_preferences", caught),
        );
      }
    }

    return { data: merged, loaded_from_server: true };
  } catch {
    return { data: DEFAULT_PREFERENCES, loaded_from_server: false };
  }
}

export async function save_preferences(
  preferences: UserPreferences,
  vault: EncryptedVault,
  mode: "save" | "register" = "save",
): Promise<{ data: { success: boolean; session_user_mismatch?: boolean } }> {
  try {
    const outcome = await save_preferences_via_http(preferences, vault, mode);

    if (outcome === "session_user_mismatch") {
      return { data: { success: false, session_user_mismatch: true } };
    }

    return { data: { success: outcome === "saved" } };
  } catch {
    return { data: { success: false } };
  }
}

function preference_values_equal(left: unknown, right: unknown): boolean {
  if (left === right) return true;

  if (left === null || right === null) return false;

  if (typeof left !== "object" || typeof right !== "object") return false;

  try {
    return JSON.stringify(left) === JSON.stringify(right);
  } catch {
    return false;
  }
}

export function preferences_equal(
  left: UserPreferences,
  right: UserPreferences,
): boolean {
  if (left === right) return true;

  const left_keys = Object.keys(left) as (keyof UserPreferences)[];

  if (left_keys.length !== Object.keys(right).length) return false;

  return left_keys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(right, key) &&
      preference_values_equal(left[key], right[key]),
  );
}

export function reconcile_preferences(
  base: UserPreferences,
  current: UserPreferences,
  server: UserPreferences,
): UserPreferences {
  const reconciled = { ...server } as UserPreferences;

  for (const key of Object.keys(current) as (keyof UserPreferences)[]) {
    if (!preference_values_equal(current[key], base[key])) {
      (reconciled as unknown as Record<string, unknown>)[key] = current[
        key
      ] as unknown;
    }
  }

  return reconciled;
}

export async function prepare_preferences_payload(
  preferences: UserPreferences,
  vault: EncryptedVault,
): Promise<{
  encrypted: string;
  nonce: string;
  expected_version?: number;
} | null> {
  try {
    const account = floor_account_id();
    const bound = await revision_writes(account);
    const expected_version = accepted_preferences_version(account);
    const { encrypted, nonce } = await encrypt_preferences(
      preferences,
      vault,
      account,
      expected_version,
      bound,
    );

    return account === floor_account_id()
      ? { encrypted, nonce, expected_version }
      : null;
  } catch {
    return null;
  }
}

export {
  derive_dev_mode_key_raw,
  get_dev_mode,
  save_dev_mode,
  get_spam_settings,
  save_spam_settings,
} from "./preferences_dev_mode";
export type { SpamSettings } from "./preferences_dev_mode";
