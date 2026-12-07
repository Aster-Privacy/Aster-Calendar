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
import { zone_offset_ms } from "@/services/calendar/recurrence";

interface Transition {
  onset_ms: number;
  from_ms: number;
  to_ms: number;
}

interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

const DAY_MS = 86_400_000;

const MINUTE_MS = 60_000;

const WEEKDAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

const TZID_PATTERN = /;TZID=([^:;]+)[:;]/g;

const ZONED_YEAR_PATTERN = /;TZID=[^:;]+(?:;[^:]*)?:(\d{4})\d{4}T/;

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

function wall_parts(utc_ms: number): WallParts {
  const date = new Date(utc_ms);

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
    weekday: date.getUTCDay(),
  };
}

function format_wall(parts: WallParts): string {
  return (
    `${pad(parts.year, 4)}${pad(parts.month, 2)}${pad(parts.day, 2)}` +
    `T${pad(parts.hour, 2)}${pad(parts.minute, 2)}${pad(parts.second, 2)}`
  );
}

function format_offset(offset_ms: number): string {
  const sign = offset_ms < 0 ? "-" : "+";
  const total_seconds = Math.round(Math.abs(offset_ms) / 1000);
  const hours = Math.floor(total_seconds / 3600);
  const minutes = Math.floor((total_seconds % 3600) / 60);
  const seconds = total_seconds % 60;
  const base = `${sign}${pad(hours, 2)}${pad(minutes, 2)}`;

  return seconds === 0 ? base : `${base}${pad(seconds, 2)}`;
}

function find_onset(
  time_zone: string,
  before_ms: number,
  after_ms: number,
  from_ms: number,
): number {
  let low = Math.floor(before_ms / MINUTE_MS);
  let high = Math.ceil(after_ms / MINUTE_MS);

  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);

    if (zone_offset_ms(time_zone, middle * MINUTE_MS) === from_ms) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return high * MINUTE_MS;
}

function year_transitions(
  time_zone: string,
  year: number,
): Transition[] | null {
  const start_ms = Date.UTC(year, 0, 1) - 2 * DAY_MS;
  const end_ms = Date.UTC(year + 1, 0, 1) + 2 * DAY_MS;
  const first = zone_offset_ms(time_zone, start_ms);

  if (first === null) {
    return null;
  }

  const transitions: Transition[] = [];
  let previous_ms = start_ms;
  let previous_offset = first;

  for (let at = start_ms + DAY_MS; at <= end_ms; at += DAY_MS) {
    const offset = zone_offset_ms(time_zone, at);

    if (offset === null) {
      return null;
    }

    if (offset !== previous_offset) {
      const onset_ms = find_onset(time_zone, previous_ms, at, previous_offset);

      if (wall_parts(onset_ms + previous_offset).year === year) {
        transitions.push({ onset_ms, from_ms: previous_offset, to_ms: offset });
      }
    }

    previous_ms = at;
    previous_offset = offset;
  }

  return transitions;
}

function days_in_month(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function rule_key(transition: Transition): string {
  const wall = wall_parts(transition.onset_ms + transition.from_ms);
  const ordinal =
    wall.day + 7 > days_in_month(wall.year, wall.month)
      ? -1
      : Math.ceil(wall.day / 7);

  return [
    wall.month,
    ordinal,
    wall.weekday,
    wall.hour,
    wall.minute,
    transition.from_ms,
    transition.to_ms,
  ].join("/");
}

function yearly_rule(transition: Transition): string {
  const wall = wall_parts(transition.onset_ms + transition.from_ms);
  const ordinal =
    wall.day + 7 > days_in_month(wall.year, wall.month)
      ? -1
      : Math.ceil(wall.day / 7);

  return `RRULE:FREQ=YEARLY;BYMONTH=${wall.month};BYDAY=${ordinal}${WEEKDAY_CODES[wall.weekday]}`;
}

function observance_lines(transition: Transition, repeats: boolean): string[] {
  const kind = transition.to_ms > transition.from_ms ? "DAYLIGHT" : "STANDARD";
  const lines = [
    `BEGIN:${kind}`,
    `DTSTART:${format_wall(wall_parts(transition.onset_ms + transition.from_ms))}`,
    `TZOFFSETFROM:${format_offset(transition.from_ms)}`,
    `TZOFFSETTO:${format_offset(transition.to_ms)}`,
  ];

  if (repeats) {
    lines.push(yearly_rule(transition));
  }

  lines.push(`END:${kind}`);

  return lines;
}

export function build_vtimezone_lines(
  time_zone: string,
  year: number,
): string[] | null {
  const earlier = year_transitions(time_zone, year - 1);
  const current = year_transitions(time_zone, year);

  if (earlier === null || current === null) {
    return null;
  }

  const lines = ["BEGIN:VTIMEZONE", `TZID:${time_zone}`];

  if (earlier.length === 0 && current.length === 0) {
    const offset = zone_offset_ms(time_zone, Date.UTC(year, 0, 1));

    if (offset === null) {
      return null;
    }

    lines.push(
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      `TZOFFSETFROM:${format_offset(offset)}`,
      `TZOFFSETTO:${format_offset(offset)}`,
      "END:STANDARD",
    );
  } else {
    const current_keys = new Set(current.map(rule_key));
    const next_keys = new Set(
      (year_transitions(time_zone, year + 1) ?? []).map(rule_key),
    );
    const carried = new Set<string>();

    for (const transition of earlier) {
      const key = rule_key(transition);
      const repeats = current_keys.has(key) && next_keys.has(key);

      if (repeats) {
        carried.add(key);
      }

      lines.push(...observance_lines(transition, repeats));
    }

    for (const transition of current) {
      const key = rule_key(transition);

      if (!carried.has(key)) {
        lines.push(...observance_lines(transition, next_keys.has(key)));
      }
    }
  }

  lines.push("END:VTIMEZONE");

  return lines;
}

export function vtimezones_for(vevent: string[]): string[] {
  const years = new Map<string, number>();

  for (const line of vevent) {
    for (const match of line.matchAll(TZID_PATTERN)) {
      const zone = match[1];
      const year_match = line.match(ZONED_YEAR_PATTERN);
      const year = year_match ? Number(year_match[1]) : null;

      if (
        !years.has(zone) ||
        (year !== null && year < (years.get(zone) ?? year))
      ) {
        years.set(zone, year ?? new Date().getUTCFullYear());
      }
    }
  }

  const lines: string[] = [];

  for (const [zone, year] of years) {
    const block = build_vtimezone_lines(zone, year);

    if (block) {
      lines.push(...block);
    }
  }

  return lines;
}
