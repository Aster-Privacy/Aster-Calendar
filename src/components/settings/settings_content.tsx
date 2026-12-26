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
import type {
  NavGroup,
  NavItem,
  Section,
  SettingsContentProps,
} from "./settings_content_helpers";
import type { DecryptedCalendarEvent } from "@/types/calendar";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  Suspense,
} from "react";
import { createPortal } from "react-dom";
import {
  XMarkIcon,
  ArrowUturnLeftIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/20/solid";
import { ArrowLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import { Button, Input } from "@aster/ui";

import { StorageSection } from "./settings_lazy_sections";
import {
  flatten_nav_items,
  request_settings_tab,
  set_persisted_section,
} from "./settings_content_helpers";
import { use_settings_content } from "./use_settings_content";
import {
  SETTINGS_COLUMN_CLASS,
  SETTINGS_MOBILE_NAV_ICON_CLASS,
  SETTINGS_NAV_ICON_CLASS,
  SETTINGS_PAGE_TITLE_CLASS,
} from "./settings_shell_parts";

import { SearchRegistryProvider } from "@/components/settings/search_context";
import { AccountSection } from "@/components/settings/account_section";
import { AppearanceGroupSection } from "@/components/settings/appearance_group_section";
import { SecurityGroupSection } from "@/components/settings/security_group_section";
import { BillingGroupSection } from "@/components/settings/billing_group_section";
import { prefetch_billing_data } from "@/components/settings/billing_section";
import { prefetch_family_data } from "@/components/settings/billing/family_section/family_cache";
import { nav_icon } from "@/lib/nav_icon_pairs";
import { use_auth } from "@/contexts/auth_context";
import { HelpGroupSection } from "@/components/settings/help_group_section";
import {
  CalendarEventsSection,
  CalendarImportExportSection,
  CalendarListSection,
  CalendarNotificationsSection,
  CalendarViewsSection,
} from "@/components/settings/calendar_settings_section";
import { ReferralTab } from "@/components/settings/referral_tab";
import { SettingsSkeleton } from "@/components/settings/settings_skeleton";
import { SettingsSaveIndicator } from "@/components/settings/settings_save_indicator";
import { SettingsCacheProvider } from "@/contexts/settings_cache_context";
import { is_onion_host } from "@/lib/onion_host";
import {
  request_open_calendar_event,
  UpNextCard,
} from "@/components/calendar/up_next_card";
import { is_desktop_runtime } from "@/services/updates/updater";
import { is_composing } from "@/utils/ime";
import { SearchField } from "@/components/ui/search_field";

export type { SettingsSection } from "./settings_content_helpers";

const BREADCRUMB_LINK_CLASS =
  "rounded-sm outline-none transition-colors hover:text-txt-primary hover:underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--accent-color)_50%,transparent)]";

function open_up_next_event(event: DecryptedCalendarEvent) {
  window.dispatchEvent(new Event("aster-calendar-home"));
  request_open_calendar_event(event);
}

export function SettingsContent(props: SettingsContentProps) {
  return (
    <SearchRegistryProvider>
      <SettingsCacheProvider>
        <SettingsContentInner {...props} />
      </SettingsCacheProvider>
    </SearchRegistryProvider>
  );
}

function SettingsContentInner(props: SettingsContentProps) {
  const { on_section_change, on_close } = props;
  const {
    is_popup,
    t,
    sidebar_width,
    section,
    set_section,
    show_mobile_nav,
    set_show_mobile_nav,
    is_suspended,
    is_family_plan,
    search_query,
    set_search_query,
    set_scroll_target,
    show_inline_totp_setup,
    set_show_inline_totp_setup,
    section_ref,
    indicator_style,
    should_animate_indicator,
    nav_container_ref,
    content_container_ref,
    nav_item_refs,
    handle_account_deleted,
    has_devices,
    nav_items,
    is_searching,
    search_results,
    registry_results,
  } = use_settings_content(props);

  const active_section_element = useMemo(() => {
    switch (section) {
      case "appearance":
        return <AppearanceGroupSection />;
      case "account":
        return <AccountSection />;
      case "security":
        return (
          <SecurityGroupSection
            has_devices={has_devices}
            on_account_deleted={handle_account_deleted}
            set_show_inline_totp_setup={set_show_inline_totp_setup}
            show_inline_totp_setup={show_inline_totp_setup}
          />
        );
      case "storage":
        return (
          <Suspense fallback={<SettingsSkeleton />}>
            <StorageSection />
          </Suspense>
        );
      case "billing":
        return <BillingGroupSection is_family_plan={is_family_plan} />;
      case "referral":
        if (is_onion_host()) {
          return null;
        }

        return <ReferralTab />;
      case "feedback":
        return <HelpGroupSection show_updates={is_desktop_runtime()} />;
      case "calendar_views":
        return <CalendarViewsSection />;
      case "calendar_events":
        return <CalendarEventsSection />;
      case "calendar_notifications":
        return <CalendarNotificationsSection />;
      case "calendar_import_export":
        return <CalendarImportExportSection />;
      case "calendar_calendars":
        return <CalendarListSection />;
      default:
        return null;
    }
  }, [
    section,
    handle_account_deleted,
    show_inline_totp_setup,
    is_family_plan,
    has_devices,
  ]);

  const handle_desktop_nav_click = useCallback(
    (item_id: Section) => {
      if (item_id === section_ref.current) {
        set_search_query("");

        return;
      }
      set_section(item_id);
      set_persisted_section(item_id);
      set_search_query("");
      on_section_change(item_id);
    },
    [on_section_change],
  );

  const render_nav_item = (item: NavItem) => {
    const is_selected = section === item.id;
    const NavGlyph = nav_icon(item.icon, is_selected);

    return (
      <button
        key={item.id}
        aria-current={is_selected ? "page" : undefined}
        ref={(el) => {
          nav_item_refs.current[item.id] = el;
        }}
        className={`w-full flex items-center gap-2.5 px-2.5 h-[34px] rounded-[10px] text-[13px] transition-colors duration-150 relative z-[1] outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_srgb,var(--accent-color)_40%,transparent)] font-medium ${is_selected ? "" : "hover:bg-[var(--aster-hover)]"}`}
        style={{
          color: is_selected ? "var(--text-primary)" : "var(--text-secondary)",
        }}
        onClick={() => handle_desktop_nav_click(item.id)}
      >
        <NavGlyph
          className={SETTINGS_NAV_ICON_CLASS}
          style={{ transform: "translateZ(0)" }}
        />
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const render_mobile_nav_item = (item: NavItem) => {
    const RowGlyph = nav_icon(item.icon, true);

    return (
      <button
        key={item.id}
        className="w-full flex items-center gap-3 px-4 py-3 text-[15px] transition-colors duration-150 text-txt-primary border-b border-b-edge-primary border border-edge-primary"
        onClick={() => {
          set_section(item.id);
          set_persisted_section(item.id);
          set_search_query("");
          set_show_mobile_nav(false);
          on_section_change(item.id);
        }}
      >
        <RowGlyph className={SETTINGS_MOBILE_NAV_ICON_CLASS} />
        <span>{item.label}</span>
      </button>
    );
  };

  const render_nav_group = (group: NavGroup, index: number) => (
    <div key={group.id} className={index === 0 ? "" : "mt-5"}>
      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] px-2.5 mb-1.5 text-txt-muted">
        {group.label}
      </div>
      <div className="space-y-0.5">{group.items.map(render_nav_item)}</div>
    </div>
  );

  const render_mobile_nav_group = (group: NavGroup, index: number) => (
    <div key={group.id}>
      <div
        className={
          "text-[12px] font-semibold px-4 py-3 text-txt-muted" +
          (index === 0 ? "" : " mt-2")
        }
      >
        {group.label}
      </div>
      {group.items.map(render_mobile_nav_item)}
    </div>
  );

  const get_current_section_label = () => {
    const item = flatten_nav_items(nav_items).find((i) => i.id === section);

    return item?.label || t("settings.title");
  };

  const get_current_group = () =>
    nav_items.find((candidate) =>
      candidate.items.some((item) => item.id === section),
    ) ?? null;

  const [search_slot, set_search_slot] = useState<HTMLElement | null>(null);
  const [active_result_index, set_active_result_index] = useState(0);
  const [results_dismissed, set_results_dismissed] = useState(false);
  const search_field_ref = useRef<HTMLDivElement>(null);

  const { user } = use_auth();
  const user_id = user?.id ?? null;

  useEffect(() => {
    prefetch_billing_data(user_id);
    if (is_family_plan) prefetch_family_data(user_id);
  }, [user_id, is_family_plan]);

  useEffect(() => {
    set_search_slot(document.getElementById("settings_search_slot"));
  }, [is_popup]);

  useEffect(() => {
    set_active_result_index(0);
    set_results_dismissed(false);
  }, [search_query]);

  const results_open = search_query.trim().length >= 2 && !results_dismissed;

  useEffect(() => {
    if (!results_open) return;

    const handle_pointer_down = (e: PointerEvent) => {
      const target = e.target as Node | null;

      if (!target) return;
      if (search_field_ref.current?.contains(target)) return;
      set_results_dismissed(true);
    };

    window.addEventListener("pointerdown", handle_pointer_down);

    return () => window.removeEventListener("pointerdown", handle_pointer_down);
  }, [results_open]);

  const open_search_result = useCallback(
    (entry: { section: Section; label: string; tab?: string }) => {
      if (entry.tab) request_settings_tab(entry.tab);
      handle_desktop_nav_click(entry.section);
      set_scroll_target(entry.label);
      set_search_query("");
    },
    [handle_desktop_nav_click],
  );

  const handle_search_keydown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (is_composing(e)) return;

    if (!registry_results.length) {
      if (e["key"] === "Escape") set_search_query("");

      return;
    }
    if (
      !results_open &&
      search_query.trim().length >= 2 &&
      (e["key"] === "Enter" ||
        e["key"] === "ArrowDown" ||
        e["key"] === "ArrowUp")
    ) {
      e.preventDefault();
      set_results_dismissed(false);

      return;
    }
    if (e["key"] === "ArrowDown") {
      e.preventDefault();
      set_active_result_index((prev) => (prev + 1) % registry_results.length);
    } else if (e["key"] === "ArrowUp") {
      e.preventDefault();
      set_active_result_index(
        (prev) =>
          (prev - 1 + registry_results.length) % registry_results.length,
      );
    } else if (e["key"] === "Enter") {
      e.preventDefault();
      const entry =
        registry_results[
          Math.min(active_result_index, registry_results.length - 1)
        ];

      if (entry) open_search_result(entry);
    } else if (e["key"] === "Escape") {
      e.preventDefault();
      set_search_query("");
      (e.currentTarget as HTMLInputElement).blur();
    }
  };

  const search_field =
    is_popup || !search_slot
      ? null
      : createPortal(
          <div ref={search_field_ref} className="relative w-full max-w-[620px]">
            <SearchField
              className="aster_search_field"
              placeholder={t("settings.search_placeholder")}
              value={search_query}
              on_value_change={set_search_query}
              onClick={() => set_results_dismissed(false)}
              onKeyDown={handle_search_keydown}
            />
            {is_searching && results_open && (
              <div className="bg-[var(--aster-floating-bg)] absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 w-full max-w-[620px] rounded-2xl z-50 p-1.5 shadow-lg">
                <div className="max-h-80 overflow-y-auto">
                  {registry_results.length === 0 ? (
                    <div
                      className="px-4 py-3 text-[13px]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {t("common.no_results")}
                    </div>
                  ) : (
                    registry_results.map((entry, idx) => {
                      const nav_item = flatten_nav_items(nav_items).find(
                        (n) => n.id === entry.section,
                      );
                      const is_active = idx === active_result_index;

                      return (
                        <button
                          key={`${entry.section}-${idx}`}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-start rounded-lg transition-colors duration-100 cursor-pointer ${is_active ? "bg-[var(--aster-floating-hover)]" : ""}`}
                          type="button"
                          onClick={() => open_search_result(entry)}
                          onMouseMove={() => set_active_result_index(idx)}
                        >
                          {nav_item && (
                            <nav_item.icon className="w-4 h-4 flex-shrink-0 text-txt-muted" />
                          )}
                          <div className="flex-1 min-w-0">
                            <span className="block truncate text-[13px] font-medium text-txt-primary">
                              {entry.label}
                            </span>
                          </div>
                          <span className="text-[11px] flex-shrink-0 ms-2 text-txt-muted">
                            {entry.breadcrumb}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
                {registry_results.length > 0 && (
                  <div className="mt-1 flex items-center justify-end gap-1.5 border-t border-edge-secondary px-3 pt-2 pb-1 text-[11px] text-txt-muted">
                    <span>{t("common.press_enter")}</span>
                    <ArrowUturnLeftIcon className="h-3 w-3 rtl:-scale-x-100" />
                  </div>
                )}
              </div>
            )}
          </div>,
          search_slot,
        );

  return (
    <div className="flex w-full h-full overflow-hidden">
      {search_field}
      <aside
        className={`hidden md:flex flex-col flex-shrink-0 h-full ${is_popup ? "" : "bg-sidebar-bg-custom"}`}
        style={
          is_popup
            ? {
                width: 208,
                minWidth: 208,
                maxWidth: 208,
                backgroundColor: "var(--sidebar-bg)",
                borderRight: "1px solid var(--border-primary)",
              }
            : {
                width: sidebar_width,
                minWidth: sidebar_width,
                maxWidth: sidebar_width,
              }
        }
      >
        {!is_popup && (
          <div className="px-2.5 pt-2 pb-3">
            <Button
              className="w-full !rounded-[14px] gap-2"
              variant="depth"
              onClick={on_close}
            >
              <ArrowLeftIcon className="w-[15px] h-[15px] flex-shrink-0 rtl:-scale-x-100" />
              <span className="truncate">{t("calendar.back_to_calendar")}</span>
            </Button>
          </div>
        )}
        <nav
          className={`min-h-0 flex-1 px-3 pb-6 overflow-y-auto [mask-image:linear-gradient(to_bottom,black_calc(100%-28px),transparent)] ${is_popup ? "pt-4" : "pt-2"}`}
        >
          <div ref={nav_container_ref} className="relative">
            <div
              className="pointer-events-none absolute start-0 w-full rounded-[10px]"
              style={{
                top: indicator_style.top,
                height: indicator_style.height,
                opacity: is_searching ? 0 : indicator_style.opacity,
                backgroundColor: "var(--aster-selected)",
                zIndex: 0,
                transition: should_animate_indicator
                  ? "top 200ms ease, height 200ms ease, opacity 200ms ease"
                  : "none",
              }}
            />
            {is_searching ? (
              <div className="space-y-0.5">
                {search_results.map(render_nav_item)}
              </div>
            ) : (
              nav_items.map(render_nav_group)
            )}
          </div>
        </nav>
        <div className="flex-shrink-0 px-3 pt-2 pb-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <UpNextCard className="px-2.5" on_open={open_up_next_event} />
        </div>
      </aside>

      <div
        className={`flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden ${is_popup ? "" : "p-1 md:p-2"}`}
      >
        <div
          className={`flex-1 w-full overflow-hidden flex flex-col min-h-0 transition-colors duration-200 bg-surf-primary ${is_popup ? "" : "rounded-lg md:rounded-xl"}`}
          {...(is_popup
            ? {}
            : { id: "main-content", role: "main", tabIndex: -1 })}
        >
          <div className="flex items-center gap-4 px-4 md:px-6 py-3.5 flex-shrink-0 border-b border-b-edge-secondary">
            <div className="flex items-center gap-3 min-w-0 flex-shrink-0">
              {!show_mobile_nav && (
                <span className="md:hidden -ms-1.5 inline-flex">
                  <Button
                    aria-label={t("common.back")}
                    size="icon"
                    variant="ghost"
                    onClick={() => set_show_mobile_nav(true)}
                  >
                    <ArrowUturnLeftIcon className="w-5 h-5 rtl:-scale-x-100" />
                  </Button>
                </span>
              )}
              <h2 className="text-[17px] font-semibold text-txt-primary flex-shrink-0 truncate">
                <span className="hidden md:inline">{t("settings.title")}</span>
                <span className="md:hidden">
                  {show_mobile_nav
                    ? t("settings.title")
                    : get_current_section_label()}
                </span>
              </h2>
              <SettingsSaveIndicator />
            </div>

            <div className="flex flex-1 items-center justify-end">
              <Button
                aria-label={t("common.close")}
                size="icon"
                variant="ghost"
                onClick={on_close}
              >
                <XMarkIcon className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {show_mobile_nav && (
            <div className="md:hidden flex-1 overflow-y-auto">
              <div className="px-4 pt-3 pb-1">
                <div className="relative">
                  <MagnifyingGlassIcon
                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <Input
                    autoComplete="off"
                    className="ps-9"
                    placeholder={t("settings.search_placeholder")}
                    size="md"
                    spellCheck={false}
                    type="search"
                    value={search_query}
                    onChange={(e) => set_search_query(e.target.value)}
                  />
                </div>
              </div>
              {is_searching ? (
                <>
                  {search_results.map(render_mobile_nav_item)}
                  {registry_results.map((entry, idx) => (
                    <button
                      key={`${entry.section}-${idx}`}
                      className="w-full flex flex-col items-start gap-0.5 px-4 py-3 text-start transition-colors duration-150 border-b border-b-edge-primary"
                      type="button"
                      onClick={() => {
                        if (entry.tab) request_settings_tab(entry.tab);
                        set_section(entry.section);
                        set_persisted_section(entry.section);
                        set_scroll_target(entry.label);
                        set_search_query("");
                        set_show_mobile_nav(false);
                        on_section_change(entry.section);
                      }}
                    >
                      <span className="text-[15px] text-txt-primary">
                        {entry.label}
                      </span>
                      <span className="text-[12px] text-txt-muted">
                        {entry.breadcrumb}
                      </span>
                    </button>
                  ))}
                  {search_results.length === 0 &&
                    registry_results.length === 0 && (
                      <div
                        className="px-4 py-3 text-[13px]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {t("common.no_results")}
                      </div>
                    )}
                </>
              ) : (
                nav_items.map(render_mobile_nav_group)
              )}
            </div>
          )}

          <div
            ref={content_container_ref}
            className={`${is_popup ? "p-4 md:p-6" : "p-4 md:px-10 md:py-8 xl:px-16 2xl:px-24"} flex-1 overflow-y-auto overflow-x-hidden relative ${show_mobile_nav ? "hidden md:flex" : "flex"} flex-col`}
            style={{ scrollbarGutter: "stable", overflowAnchor: "none" }}
          >
            {is_suspended && (
              <div
                className="absolute inset-0 z-10 flex items-start justify-center pt-8"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--bg-primary) 60%, transparent)",
                  pointerEvents: "auto",
                }}
              >
                <div
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm"
                  style={{
                    backgroundColor: "var(--bg-tertiary)",
                    border: "1px solid var(--border-secondary)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <svg
                    className="w-4 h-4 flex-shrink-0"
                    fill="currentColor"
                    style={{ color: "var(--color-error, #ef4444)" }}
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      clipRule="evenodd"
                      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
                      fillRule="evenodd"
                    />
                  </svg>
                  <span>{t("common.settings_disabled_suspended")}</span>
                </div>
              </div>
            )}
            <div
              key={section}
              data-settings-page={section}
              onMouseDownCapture={(event) => {
                if (
                  event.detail > 1 &&
                  event.target instanceof Element &&
                  event.target.closest(
                    ".aster_island_row:has(.aster_switch), .aster_switch_labeled",
                  ) &&
                  !event.target.closest(
                    "input:not([type=checkbox]), textarea, [contenteditable=true]",
                  )
                ) {
                  event.preventDefault();
                }
              }}
              onKeyDownCapture={(event) => {
                if (
                  (event.metaKey ||
                    event.ctrlKey ||
                    event.altKey ||
                    (event.shiftKey && event.key.length === 1)) &&
                  event.target instanceof Element &&
                  event.target.closest(
                    '.aster_select_trigger, [role="listbox"]',
                  )
                ) {
                  event.stopPropagation();
                }
              }}
              className={
                is_popup
                  ? "w-full py-4 md:py-6"
                  : `${SETTINGS_COLUMN_CLASS} py-4 md:py-8`
              }
              style={
                is_suspended
                  ? { opacity: 0.4, pointerEvents: "none" }
                  : undefined
              }
            >
              {!is_popup && (
                <div className="hidden md:block mb-7">
                  <nav
                    aria-label={t("settings.title")}
                    className="mb-2 flex items-center gap-1 text-[12px] text-txt-muted"
                  >
                    <button
                      className={BREADCRUMB_LINK_CLASS}
                      type="button"
                      onClick={() => {
                        const first = nav_items[0]?.items[0];

                        if (first) handle_desktop_nav_click(first.id);
                      }}
                    >
                      {t("settings.title")}
                    </button>
                    <ChevronRightIcon className="h-3 w-3 shrink-0 rtl:-scale-x-100" />
                    {get_current_group() &&
                      get_current_group()?.label !==
                        get_current_section_label() && (
                        <>
                          <button
                            className={BREADCRUMB_LINK_CLASS}
                            type="button"
                            onClick={() => {
                              const first = get_current_group()?.items[0];

                              if (first) handle_desktop_nav_click(first.id);
                            }}
                          >
                            {get_current_group()?.label}
                          </button>
                          <ChevronRightIcon className="h-3 w-3 shrink-0 rtl:-scale-x-100" />
                        </>
                      )}
                    <span aria-current="page" className="text-txt-secondary">
                      {get_current_section_label()}
                    </span>
                  </nav>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className={SETTINGS_PAGE_TITLE_CLASS}>
                      {get_current_section_label()}
                    </h1>
                    {section === "security" && (
                      <span
                        id="settings-security-score"
                        className="flex shrink-0 items-center self-center"
                      />
                    )}
                  </div>
                </div>
              )}
              {active_section_element}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
