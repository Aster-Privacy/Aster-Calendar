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
import type { CalendarEventKind } from "@/types/calendar";

interface EventKindPickerProps {
  options: { value: CalendarEventKind; label: string }[];
  aria_label: string;
  value: CalendarEventKind;
  on_change: (value: CalendarEventKind) => void;
}

export function EventKindPicker({
  options,
  aria_label,
  value,
  on_change,
}: EventKindPickerProps) {
  const midpoint = Math.ceil(options.length / 2);
  const option_rows = [options.slice(0, midpoint), options.slice(midpoint)];

  return (
    <div
      aria-label={aria_label}
      className="aster_segmented w-full !flex flex-wrap max-sm:!hidden"
      role="group"
    >
      {option_rows.map((option_row) => (
        <div
          key={option_row[0]?.value}
          className="flex max-w-full flex-auto flex-wrap gap-0.5"
        >
          {option_row.map((option) => (
            <button
              key={option.value}
              aria-pressed={value === option.value}
              className="aster_segmented_option flex-auto !px-2"
              type="button"
              onClick={() => on_change(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
