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

import { zoned_fields_to_view_date } from "@/services/calendar/event_zone";

export interface EventFormRangeFields {
  is_all_day: boolean;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  start_zone: string | null;
  end_zone: string | null;
  default_duration_minutes: number;
}

export interface EventFormRange {
  range_start: Date;
  range_end: Date;
  has_invalid_dates: boolean;
  has_range_error: boolean;
}

export function build_form_date(date_value: string, time_value: string): Date {
  return new Date(`${date_value}T${time_value}:00`);
}

export function resolve_event_form_range(
  fields: EventFormRangeFields,
): EventFormRange {
  const range_start = fields.is_all_day
    ? build_form_date(fields.start_date, "00:00")
    : zoned_fields_to_view_date(
        fields.start_date,
        fields.start_time,
        fields.start_zone,
      );
  const raw_range_end = fields.is_all_day
    ? build_form_date(fields.end_date, "23:59")
    : zoned_fields_to_view_date(
        fields.end_date,
        fields.end_time,
        fields.end_zone,
      );

  const has_invalid_dates =
    !fields.start_date ||
    !fields.end_date ||
    Number.isNaN(range_start.getTime()) ||
    Number.isNaN(raw_range_end.getTime());
  const has_range_error = !has_invalid_dates && raw_range_end < range_start;
  const range_end =
    !fields.is_all_day &&
    !has_invalid_dates &&
    raw_range_end.getTime() === range_start.getTime()
      ? new Date(
          range_start.getTime() +
            Math.max(fields.default_duration_minutes, 1) * 60_000,
        )
      : raw_range_end;

  return { range_start, range_end, has_invalid_dates, has_range_error };
}
