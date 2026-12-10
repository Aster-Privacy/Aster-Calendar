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
import type { CalendarEventMenuActions } from "@/components/calendar/calendar_event_context_menu";
import type { TranslationKey } from "@/lib/i18n";
import type {
  DecryptedCalendar,
  DecryptedCalendarEvent,
} from "@/types/calendar";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { Button } from "@aster/ui";

import { CalendarEmptyState } from "@/components/calendar/calendar_empty_state";
import { EmptyScheduleIllustration } from "@/components/calendar/illustrations/calendar_illustrations";

import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { CalendarEventContextMenu } from "@/components/calendar/calendar_event_context_menu";
import { EventKindIcon } from "@/components/calendar/event_kind_icon";
import {
  add_days,
  bucket_events_by_day,
  build_day_key,
  end_of_day,
  task_title_class,
  is_same_day,
  PAST_EVENT_TEXT,
  past_event_color,
  resolve_event_color,
  start_of_day,
  event_occurrence_key,
} from "@/components/calendar/calendar_utils";
import { use_calendar_now_tick } from "@/components/calendar/use_calendar_now_tick";
import {
  use_agenda_endless_scroll,
  type AgendaEndless,
} from "@/components/calendar/use_agenda_endless_scroll";
import { format_time } from "@/utils/date_format";
import { use_i18n } from "@/lib/i18n/context";
import { TODAY_MARKER_CLASS } from "@/lib/day_marker";

const MONTH_HEADER_HEIGHT = "44px";
const RENDER_BATCH = 60;
const NOW_COLOR = "var(--calendar_now_line, var(--accent-color))";
const RELATIVE_LABEL_MAX_LENGTH = 9;
const DAY_PERIOD_PATTERN = /\s*(AM|PM|am|pm|a\.m\.|p\.m\.)$/;

export function relative_day_label(
  day: Date,
  today: Date,
  language: string,
): string {
  const weekday = new Intl.DateTimeFormat(language, {
    weekday: "short",
  }).format(day);
  const offset = Math.round(
    (start_of_day(day).getTime() - start_of_day(today).getTime()) / 86_400_000,
  );

  if (offset !== 0 && offset !== 1) {
    return weekday;
  }

  const relative = new Intl.RelativeTimeFormat(language, {
    numeric: "auto",
  }).format(offset, "day");

  if (/\d/.test(relative) || relative.length > RELATIVE_LABEL_MAX_LENGTH) {
    return weekday;
  }

  return relative.charAt(0).toLocaleUpperCase(language) + relative.slice(1);
}

export function compact_time_range(
  start_text: string,
  end_text: string,
): string {
  const start_period = start_text.match(DAY_PERIOD_PATTERN)?.[1];
  const end_period = end_text.match(DAY_PERIOD_PATTERN)?.[1];
  const start =
    start_period && start_period === end_period
      ? start_text.replace(DAY_PERIOD_PATTERN, "")
      : start_text;

  return `${start} - ${end_text}`;
}

function span_position(
  starts_at: Date,
  ends_at: Date,
  day: Date,
): { current: number; total: number } {
  const first = start_of_day(starts_at).getTime();
  const last_moment =
    ends_at.getTime() > starts_at.getTime()
      ? new Date(ends_at.getTime() - 1)
      : starts_at;
  const last = start_of_day(last_moment).getTime();
  const total = Math.max(1, Math.round((last - first) / 86_400_000) + 1);
  const offset = Math.round((start_of_day(day).getTime() - first) / 86_400_000);
  const current = Math.min(total, Math.max(1, offset + 1));

  return { current, total };
}

function now_divider_index(
  day_events: DecryptedCalendarEvent[],
  now: Date,
): number {
  const timed = day_events.some((event) => !event.is_all_day);

  if (!timed) {
    return -1;
  }

  const first_upcoming = day_events.findIndex(
    (event) =>
      !event.is_all_day && new Date(event.starts_at).getTime() >= now.getTime(),
  );

  if (first_upcoming === -1) {
    return day_events.length;
  }

  return first_upcoming;
}

interface CalendarAgendaViewProps {
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  events: DecryptedCalendarEvent[];
  calendar_by_id: Map<string, DecryptedCalendar>;
  calendars: DecryptedCalendar[];
  event_menu_actions: CalendarEventMenuActions;
  time_format: "12h" | "24h";
  selected_event_id: string | null;
  on_event_click: (event: DecryptedCalendarEvent) => void;
  on_create_click?: () => void;
  dim_past_events?: boolean;
  range_start: Date;
  range_end: Date;
  endless?: AgendaEndless;
}

function month_key(day: Date): string {
  return `${day.getFullYear()}-${day.getMonth()}`;
}

function format_month_label(day: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    month: "long",
    year: "numeric",
  }).format(day);
}

function format_weekday_label(day: Date, language: string): string {
  return new Intl.DateTimeFormat(language, { weekday: "short" }).format(day);
}

const date_column_width_cache = new Map<string, number>();

function date_column_width(language: string): number {
  const cached = date_column_width_cache.get(language);

  if (cached !== undefined) return cached;
  let longest = 0;

  for (let offset = 0; offset < 7; offset++) {
    const label = format_weekday_label(new Date(2026, 0, 4 + offset), language);

    longest = Math.max(longest, label.length);
  }
  const width = Math.max(66, 34 + longest * 8);

  date_column_width_cache.set(language, width);

  return width;
}

function format_full_day_label(day: Date, language: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(day);
}

interface AgendaDateColumnProps {
  day: Date;
  is_today: boolean;
  is_past_day: boolean;
  language: string;
  today_label: string;
  sticky_top?: string;
}

export function AgendaDateColumn({
  day,
  is_today,
  is_past_day,
  language,
  today_label,
  sticky_top,
}: AgendaDateColumnProps) {
  const number_color = is_past_day
    ? "var(--text-muted)"
    : "var(--text-primary)";
  const weekday_color = is_today
    ? "var(--calendar_accent_text, var(--accent-color))"
    : "var(--text-muted)";

  return (
    <div
      className="flex-shrink-0"
      style={{ width: date_column_width(language) }}
    >
      <div
        className={`flex h-10 items-center gap-1.5 text-[14px] leading-none ${
          sticky_top === undefined ? "" : "sticky"
        }`}
        data-testid="agenda-date-column"
        style={sticky_top === undefined ? undefined : { top: sticky_top }}
      >
        <span
          aria-hidden="true"
          className={`-ms-1 flex h-7 w-7 flex-shrink-0 items-center justify-center font-semibold tabular-nums ${
            is_today ? TODAY_MARKER_CLASS : ""
          }`}
          data-day-number=""
          data-today={is_today ? "" : undefined}
          style={is_today ? undefined : { color: number_color }}
        >
          {day.getDate()}
        </span>
        <span
          aria-hidden="true"
          className="whitespace-nowrap font-normal"
          style={{ color: weekday_color }}
        >
          {format_weekday_label(day, language)}
        </span>
        <span className="sr-only">
          {is_today
            ? `${today_label}, ${format_full_day_label(day, language)}`
            : format_full_day_label(day, language)}
        </span>
      </div>
    </div>
  );
}

function NowDivider() {
  return (
    <div aria-hidden="true" className="flex items-center py-1 ps-3">
      <span
        className="h-2 w-2 flex-shrink-0 rounded-full"
        style={{ backgroundColor: NOW_COLOR }}
      />
      <span
        className="h-[2px] flex-1 rounded-full"
        style={{ backgroundColor: NOW_COLOR }}
      />
    </div>
  );
}

export const CalendarAgendaView = memo(function CalendarAgendaView({
  t,
  events,
  calendar_by_id,
  calendars,
  event_menu_actions,
  time_format,
  selected_event_id,
  on_event_click,
  on_create_click,
  dim_past_events = true,
  range_start,
  range_end,
  endless,
}: CalendarAgendaViewProps) {
  const { language } = use_i18n();
  const today = use_calendar_now_tick();
  const scroll_ref = useRef<HTMLDivElement>(null);
  const sentinel_ref = useRef<HTMLDivElement>(null);
  const top_sentinel_ref = useRef<HTMLDivElement>(null);
  const is_bounded = !endless;
  const first_ms = start_of_day(range_start).getTime();
  const last_ms = start_of_day(range_end).getTime();
  const today_key = build_day_key(today);
  const day_groups = useMemo(() => {
    const first = new Date(first_ms);
    const last = new Date(last_ms);
    const buckets = bucket_events_by_day(events, first, last);
    const groups: { day: Date; day_events: DecryptedCalendarEvent[] }[] = [];

    for (
      let day = first;
      day.getTime() <= last.getTime();
      day = add_days(day, 1)
    ) {
      const key = build_day_key(day);
      const day_events = buckets.get(key);

      if (day_events || key === today_key) {
        groups.push({ day, day_events: day_events ?? [] });
      }
    }

    return groups;
  }, [events, first_ms, last_ms, today_key]);
  const has_any_event = day_groups.some((group) => group.day_events.length > 0);
  const today_index = day_groups.findIndex((group) =>
    is_same_day(group.day, today),
  );
  const range_key = `${first_ms}:${last_ms}`;
  const [render_window, set_render_window] = useState({
    key: "",
    count: 0,
  });
  const initial_count = Math.max(0, today_index) + RENDER_BATCH;
  const render_count = is_bounded
    ? render_window.key === range_key
      ? Math.max(render_window.count, initial_count)
      : initial_count
    : day_groups.length;
  const visible_groups =
    render_count >= day_groups.length
      ? day_groups
      : day_groups.slice(0, render_count);
  const has_hidden_groups = visible_groups.length < day_groups.length;
  const can_load_more = is_bounded && has_hidden_groups;
  const scrolled_key_ref = useRef("");

  use_agenda_endless_scroll({
    root_ref: scroll_ref,
    top_ref: top_sentinel_ref,
    bottom_ref: sentinel_ref,
    endless,
    header_height: parseInt(MONTH_HEADER_HEIGHT, 10),
  });

  useLayoutEffect(() => {
    const root = scroll_ref.current;

    if (!root || !is_bounded || scrolled_key_ref.current === range_key) {
      return;
    }

    scrolled_key_ref.current = range_key;

    const target =
      today_index > 0
        ? root.querySelector<HTMLElement>('[aria-current="date"]')
        : null;
    const top = target
      ? target.getBoundingClientRect().top -
        root.getBoundingClientRect().top +
        root.scrollTop -
        parseInt(MONTH_HEADER_HEIGHT, 10)
      : 0;

    root.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }, [is_bounded, range_key, today_index]);

  const show_more = () => {
    set_render_window({
      key: range_key,
      count: render_count + RENDER_BATCH,
    });
  };
  const show_more_ref = useRef(show_more);

  show_more_ref.current = show_more;

  useEffect(() => {
    const root = scroll_ref.current;
    const sentinel = sentinel_ref.current;

    if (!can_load_more || !root || !sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show_more_ref.current();
        }
      },
      { root, rootMargin: "0px 0px 600px 0px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [can_load_more, render_count]);

  const render_time_column = (event: DecryptedCalendarEvent, day: Date) => {
    const starts_at = new Date(event.starts_at);
    const ends_at = new Date(event.ends_at);
    const starts_before = starts_at.getTime() < start_of_day(day).getTime();
    const ends_after = ends_at.getTime() > end_of_day(day).getTime();
    const spans_whole_day = starts_before && ends_after;
    const column_class =
      "flex w-[128px] flex-shrink-0 items-center gap-1 text-[12px] tabular-nums text-txt-muted";

    if (event.is_all_day || spans_whole_day) {
      const { current, total } = span_position(starts_at, ends_at, day);

      return (
        <span className={column_class}>
          <span className="truncate">{t("calendar.all_day")}</span>
          {total > 1 && (
            <span className="truncate">
              {t("calendar.day_of_span", { current, total })}
            </span>
          )}
        </span>
      );
    }

    const format_options = {
      date_format: "MM/DD/YYYY" as const,
      time_format,
    };
    const segment_start = starts_before ? start_of_day(day) : starts_at;
    const segment_end = ends_after ? end_of_day(day) : ends_at;
    const continuation_icon_class =
      "h-3 w-3 flex-shrink-0 text-txt-muted rtl:-scale-x-100";

    return (
      <span className={column_class}>
        {starts_before && (
          <ChevronLeftIcon
            aria-label={t("calendar.continues_from_previous_day")}
            className={continuation_icon_class}
            role="img"
            strokeWidth={2.25}
          />
        )}
        <span className="truncate" dir="ltr">
          {compact_time_range(
            format_time(segment_start, format_options),
            format_time(segment_end, format_options),
          )}
        </span>
        {ends_after && (
          <ChevronRightIcon
            aria-label={t("calendar.continues_to_next_day")}
            className={continuation_icon_class}
            role="img"
            strokeWidth={2.25}
          />
        )}
      </span>
    );
  };

  if (!has_any_event && is_bounded) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center">
        <div aria-hidden="true" className="min-h-6 flex-[38]" />
        <CalendarEmptyState
          action={
            on_create_click && (
              <Button
                className="gap-2"
                size="sm"
                variant="depth"
                onClick={on_create_click}
              >
                <PlusIcon aria-hidden="true" className="h-4 w-4" />
                <span>{t("calendar.create_event")}</span>
              </Button>
            )
          }
          body={t("calendar.no_upcoming_events_hint")}
          className="py-0"
          data-testid="calendar-agenda-empty"
          illustration={<EmptyScheduleIllustration />}
          title={t("calendar.no_upcoming_events")}
        />
        <div aria-hidden="true" className="flex-[62]" />
      </div>
    );
  }

  let rendered_month = "";

  return (
    <div
      ref={scroll_ref}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth pb-6"
    >
      {endless && (
        <div
          ref={top_sentinel_ref}
          aria-hidden="true"
          className="h-px w-full"
        />
      )}
      {visible_groups.map(({ day, day_events }) => {
        const is_today = is_same_day(day, today);
        const is_past_day = day.getTime() < start_of_day(today).getTime();
        const current_month = month_key(day);
        const show_month_header = current_month !== rendered_month;

        rendered_month = current_month;

        return (
          <div key={day.toISOString()}>
            {show_month_header && (
              <div
                className="sticky top-0 z-20 flex items-end px-2 pb-2 text-[14px] font-semibold text-txt-primary sm:px-3"
                style={{
                  height: MONTH_HEADER_HEIGHT,
                  backgroundColor: "var(--bg-primary)",
                }}
              >
                {format_month_label(day, language)}
              </div>
            )}

            <div
              aria-current={is_today ? "date" : undefined}
              className="flex gap-2 px-2 py-2 sm:px-3"
              data-day-key={build_day_key(day)}
            >
              <AgendaDateColumn
                day={day}
                is_past_day={is_past_day}
                is_today={is_today}
                language={language}
                sticky_top={MONTH_HEADER_HEIGHT}
                today_label={t("calendar.today")}
              />

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {day_events.length === 0 && (
                  <div className="flex h-10 items-center px-3 text-[13px] text-txt-muted">
                    <span className="truncate">
                      {t("calendar.no_upcoming_events")}
                    </span>
                  </div>
                )}

                {day_events.map((event, event_index) => {
                  const show_now_before =
                    is_today &&
                    event_index === now_divider_index(day_events, today);
                  const calendar = calendar_by_id.get(event.calendar_id);
                  const color = resolve_event_color(event, calendar?.color);
                  const is_active =
                    event_occurrence_key(event) === selected_event_id;
                  const is_past =
                    dim_past_events &&
                    !is_active &&
                    new Date(event.ends_at).getTime() < today.getTime();

                  return (
                    <Fragment key={event.id}>
                      {show_now_before && <NowDivider />}
                      <CalendarEventContextMenu
                        actions={event_menu_actions}
                        calendars={calendars}
                        event={event}
                        t={t}
                      >
                        <button
                          aria-pressed={is_active}
                          className={`flex h-10 w-full items-center gap-3 rounded-[var(--aster-radius-item)] px-3 text-start transition-colors duration-150 ease-out focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                            is_active
                              ? "bg-[var(--aster-selected)]"
                              : "hover:bg-[var(--aster-hover)]"
                          }`}
                          data-event-id={event.id}
                          style={{
                            outlineColor: "var(--accent-color)",
                          }}
                          title={event.title}
                          type="button"
                          onClick={() => on_event_click(event)}
                          onDoubleClick={(dbl) => {
                            dbl.stopPropagation();
                            event_menu_actions.on_edit(event);
                          }}
                        >
                          {render_time_column(event, day)}

                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                            style={
                              is_past
                                ? ({
                                    "--cal_color": past_event_color(color),
                                    backgroundColor: "var(--cal_color)",
                                  } as CSSProperties)
                                : { backgroundColor: color }
                            }
                          />

                          <span className="flex min-w-0 flex-1 items-center gap-2">
                            <span
                              className="flex min-w-0 items-center gap-1.5 text-[14px] font-medium text-txt-primary"
                              style={
                                is_past ? { color: PAST_EVENT_TEXT } : undefined
                              }
                            >
                              <EventKindIcon kind={event.event_kind} />
                              <span
                                className={`truncate${task_title_class(event)}`}
                              >
                                {event.title || t("calendar.untitled_event")}
                              </span>
                            </span>
                            {event.location && (
                              <span className="hidden min-w-0 items-center gap-1 text-[12px] text-txt-muted sm:flex">
                                <MapPinIcon
                                  aria-hidden="true"
                                  className="h-3 w-3 flex-shrink-0"
                                />
                                <span className="truncate">
                                  {event.location}
                                </span>
                              </span>
                            )}
                          </span>
                        </button>
                      </CalendarEventContextMenu>
                    </Fragment>
                  );
                })}
                {is_today &&
                  day_events.length > 0 &&
                  now_divider_index(day_events, today) ===
                    day_events.length && <NowDivider />}
              </div>
            </div>
          </div>
        );
      })}
      {(can_load_more || endless) && (
        <div ref={sentinel_ref} aria-hidden="true" className="h-px w-full" />
      )}
    </div>
  );
});
