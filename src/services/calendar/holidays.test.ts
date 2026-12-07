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
import { describe, expect, it } from "vitest";

import {
  HOLIDAY_CALENDAR_ID,
  HOLIDAY_COUNTRIES,
  MAX_HOLIDAY_CALENDARS,
  holiday_calendar_id,
  holiday_calendar_label,
  holiday_calendar_preferences,
  holiday_region_from_calendar_id,
  holiday_region_from_event_id,
  holidays_in_range,
  is_holiday_calendar_id,
  is_holiday_country,
  resolve_holiday_calendars,
  sanitize_holiday_calendars,
  shown_holiday_calendars,
} from "@/services/calendar/holidays";

function find(
  region: Parameters<typeof holidays_in_range>[0],
  year: number,
  title: string,
) {
  return holidays_in_range(
    region,
    new Date(year, 0, 1),
    new Date(year, 11, 31),
  ).find((holiday) => holiday.title === title);
}

describe("holidays_in_range", () => {
  it("returns nothing for the none region", () => {
    expect(
      holidays_in_range("none", new Date(2026, 0, 1), new Date(2026, 11, 31)),
    ).toHaveLength(0);
  });

  it("computes US floating holidays for 2026", () => {
    expect(find("us", 2026, "Thanksgiving")?.date.getDate()).toBe(26);
    expect(find("us", 2026, "Memorial Day")?.date.getDate()).toBe(25);
    expect(find("us", 2026, "Martin Luther King Jr. Day")?.date.getDate()).toBe(
      19,
    );
  });

  it("computes Easter-based holidays for 2026", () => {
    const good_friday = find("uk", 2026, "Good Friday");

    expect(good_friday?.date.getMonth()).toBe(3);
    expect(good_friday?.date.getDate()).toBe(3);

    const pentecost = find("de", 2026, "Pfingstmontag");

    expect(pentecost?.date.getMonth()).toBe(4);
    expect(pentecost?.date.getDate()).toBe(25);
  });

  it("computes Victoria Day as the Monday before May 25", () => {
    expect(find("ca", 2026, "Victoria Day")?.date.getDate()).toBe(18);
  });

  it("includes national holidays for Portugal and Brazil", () => {
    const corpo_de_deus = find("pt", 2026, "Corpo de Deus");

    expect(corpo_de_deus?.date.getMonth()).toBe(5);
    expect(corpo_de_deus?.date.getDate()).toBe(4);
    expect(find("br", 2026, "Tiradentes")?.date.getDate()).toBe(21);
    expect(
      holidays_in_range("br", new Date(2026, 0, 1), new Date(2026, 11, 31)),
    ).toHaveLength(10);
  });

  it("includes fixed national holidays for India in any year", () => {
    for (const year of [2025, 2030]) {
      const republic_day = find("in", year, "Republic Day");
      const independence_day = find("in", year, "Independence Day");
      const gandhi_jayanti = find("in", year, "Gandhi Jayanti");
      const christmas = find("in", year, "Christmas Day");

      expect([
        republic_day?.date.getMonth(),
        republic_day?.date.getDate(),
      ]).toEqual([0, 26]);
      expect([
        independence_day?.date.getMonth(),
        independence_day?.date.getDate(),
      ]).toEqual([7, 15]);
      expect([
        gandhi_jayanti?.date.getMonth(),
        gandhi_jayanti?.date.getDate(),
      ]).toEqual([9, 2]);
      expect([christmas?.date.getMonth(), christmas?.date.getDate()]).toEqual([
        11, 25,
      ]);
    }
  });

  it("computes Good Friday for India", () => {
    const expected: Array<[number, number, number]> = [
      [2025, 3, 18],
      [2026, 3, 3],
      [2027, 2, 26],
    ];

    for (const [year, month, day] of expected) {
      const good_friday = find("in", year, "Good Friday");

      expect(good_friday?.date.getMonth()).toBe(month);
      expect(good_friday?.date.getDate()).toBe(day);
    }
  });

  it("uses the gazetted dates for lunar festivals in India", () => {
    const expected: Array<[number, string, number, number]> = [
      [2025, "Holi", 2, 14],
      [2025, "Id-ul-Fitr", 2, 31],
      [2025, "Diwali (Deepavali)", 9, 20],
      [2025, "Guru Nanak Jayanti", 10, 5],
      [2026, "Holi", 2, 4],
      [2026, "Ram Navami", 2, 26],
      [2026, "Id-ul-Zuha (Bakrid)", 4, 27],
      [2026, "Diwali (Deepavali)", 10, 8],
      [2027, "Id-ul-Fitr", 2, 10],
      [2027, "Buddha Purnima", 4, 20],
      [2027, "Milad-un-Nabi", 7, 15],
      [2027, "Dussehra", 9, 9],
    ];

    for (const [year, title, month, day] of expected) {
      const holiday = find("in", year, title);

      expect(holiday?.date.getMonth()).toBe(month);
      expect(holiday?.date.getDate()).toBe(day);
    }
  });

  it("returns only computable holidays for India outside the table", () => {
    const titles = holidays_in_range(
      "in",
      new Date(2030, 0, 1),
      new Date(2030, 11, 31),
    ).map((holiday) => holiday.title);

    expect(titles).toEqual([
      "Republic Day",
      "Good Friday",
      "Independence Day",
      "Gandhi Jayanti",
      "Christmas Day",
    ]);
  });

  it("returns 17 sorted holidays with unique titles for each India table year", () => {
    for (const year of [2025, 2026, 2027]) {
      const holidays = holidays_in_range(
        "in",
        new Date(year, 0, 1),
        new Date(year, 11, 31),
      );
      const titles = holidays.map((holiday) => holiday.title);
      const times = holidays.map((holiday) => holiday.date.getTime());

      expect(holidays).toHaveLength(17);
      expect(new Set(titles).size).toBe(titles.length);
      expect(times).toEqual([...times].sort((first, second) => first - second));
      expect(
        holidays.every((holiday) => holiday.date.getFullYear() === year),
      ).toBe(true);
    }
  });

  it("only returns holidays inside the range", () => {
    const december = holidays_in_range(
      "us",
      new Date(2026, 11, 1),
      new Date(2026, 11, 31),
    );

    expect(december).toHaveLength(1);
    expect(december[0].title).toBe("Christmas Day");
  });
});

describe("added countries", () => {
  it("computes Spanish national holidays", () => {
    expect(find("es", 2026, "Viernes Santo")?.date.getMonth()).toBe(3);
    expect(find("es", 2026, "Viernes Santo")?.date.getDate()).toBe(3);
    expect(find("es", 2026, "Fiesta Nacional de España")?.date.getDate()).toBe(
      12,
    );
  });

  it("adds San Francesco to Italy from 2026 only", () => {
    expect(find("it", 2026, "Lunedì dell'Angelo")?.date.getDate()).toBe(6);
    expect(find("it", 2026, "San Francesco d'Assisi")).toBeDefined();
    expect(find("it", 2025, "San Francesco d'Assisi")).toBeUndefined();
  });

  it("uses Orthodox Easter for Greece", () => {
    const easter = find("gr", 2026, "Κυριακή του Πάσχα");

    expect(easter?.date.getMonth()).toBe(3);
    expect(easter?.date.getDate()).toBe(12);
    expect(find("gr", 2026, "Καθαρά Δευτέρα")?.date.getMonth()).toBe(1);
    expect(find("gr", 2026, "Καθαρά Δευτέρα")?.date.getDate()).toBe(23);
  });

  it("returns holidays for every listed country", () => {
    for (const region of HOLIDAY_COUNTRIES) {
      expect(
        holidays_in_range(region, new Date(2026, 0, 1), new Date(2026, 11, 31))
          .length,
      ).toBeGreaterThan(5);
    }
  });
});

describe("holiday calendar ids", () => {
  it("round-trips a region through the calendar id", () => {
    expect(holiday_calendar_id("us")).toBe("__holidays__:us");
    expect(holiday_region_from_calendar_id("__holidays__:gr")).toBe("gr");
    expect(holiday_region_from_calendar_id(HOLIDAY_CALENDAR_ID)).toBeNull();
    expect(holiday_region_from_calendar_id("cal-1")).toBeNull();
  });

  it("recognizes legacy and per-country ids", () => {
    expect(is_holiday_calendar_id(HOLIDAY_CALENDAR_ID)).toBe(true);
    expect(is_holiday_calendar_id("__holidays__:de")).toBe(true);
    expect(is_holiday_calendar_id("__birthdays__")).toBe(false);
  });

  it("reads the region from a holiday event id", () => {
    expect(holiday_region_from_event_id("holiday-pt-2026-12-25-Natal")).toBe(
      "pt",
    );
    expect(holiday_region_from_event_id("birthday-1-2026-01-01")).toBeNull();
  });

  it("labels a calendar with its country", () => {
    const t = (key: string, params?: Record<string, string | number>) =>
      params ? `${key}(${params.country})` : key;

    expect(holiday_calendar_label("us", t)).toBe(
      "calendar.holiday_calendar_name(calendar.holiday_region_us)",
    );
    expect(holiday_calendar_label("zz", t)).toBe("calendar.settings_holidays");
    expect(holiday_calendar_label(null, t)).toBe("calendar.settings_holidays");
  });

  it("knows only the shipped countries", () => {
    expect(is_holiday_country("us")).toBe(true);
    expect(is_holiday_country("none")).toBe(false);
    expect(is_holiday_country("zz")).toBe(false);
  });
});

describe("sanitize_holiday_calendars", () => {
  it("drops duplicates, bad entries, and bad colors", () => {
    expect(
      sanitize_holiday_calendars([
        { region: "us", color: "#ABCDEF" },
        { region: "us", color: "#000000" },
        { region: "none", color: "" },
        { region: "US!", color: "" },
        { region: "de", color: "red" },
        "uk",
        null,
      ]),
    ).toEqual([
      { region: "us", color: "#abcdef" },
      { region: "de", color: "" },
    ]);
  });

  it("returns an empty list for anything that is not an array", () => {
    expect(sanitize_holiday_calendars(undefined)).toEqual([]);
    expect(sanitize_holiday_calendars({ region: "us" })).toEqual([]);
  });

  it("keeps countries this version does not know yet", () => {
    expect(sanitize_holiday_calendars([{ region: "jp", color: "" }])).toEqual([
      { region: "jp", color: "" },
    ]);
    expect(shown_holiday_calendars([{ region: "jp", color: "" }])).toEqual([]);
  });

  it("caps the list length", () => {
    const many = Array.from({ length: 40 }, (_, index) => ({
      region: `a${String.fromCharCode(97 + (index % 26))}${String.fromCharCode(97 + Math.floor(index / 26))}`,
      color: "",
    }));

    expect(sanitize_holiday_calendars(many)).toHaveLength(
      MAX_HOLIDAY_CALENDARS,
    );
  });
});

describe("resolve_holiday_calendars", () => {
  it("keeps the list when the older single country is absent", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: [
          { region: "us", color: "" },
          { region: "pt", color: "" },
        ],
      }),
    ).toEqual([
      { region: "us", color: "" },
      { region: "pt", color: "" },
    ]);
  });

  it("migrates a single legacy country into the list", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_region: "us",
        calendar_holidays_color: "#112233",
      }),
    ).toEqual([{ region: "us", color: "#112233" }]);
  });

  it("returns nothing when holidays were never turned on", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_region: "none",
        calendar_holidays_color: "",
      }),
    ).toEqual([]);
    expect(resolve_holiday_calendars({})).toEqual([]);
  });

  it("keeps a list that matches the legacy mirror", () => {
    const list = [
      { region: "us", color: "" },
      { region: "pt", color: "#123456" },
    ];

    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: list,
        calendar_holiday_region: "us",
        calendar_holidays_color: "",
      }),
    ).toEqual(list);
  });

  it("follows an older app that switched the country", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: [
          { region: "us", color: "" },
          { region: "pt", color: "" },
        ],
        calendar_holiday_region: "uk",
        calendar_holidays_color: "#654321",
      }),
    ).toEqual([
      { region: "uk", color: "#654321" },
      { region: "pt", color: "" },
    ]);
  });

  it("moves a country an older app picked from the list to the front", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: [
          { region: "us", color: "" },
          { region: "pt", color: "#123456" },
        ],
        calendar_holiday_region: "pt",
        calendar_holidays_color: "#123456",
      }),
    ).toEqual([
      { region: "pt", color: "#123456" },
      { region: "us", color: "" },
    ]);
  });

  it("drops only the first country when an older app turns holidays off", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: [
          { region: "us", color: "" },
          { region: "pt", color: "" },
        ],
        calendar_holiday_region: "none",
        calendar_holidays_color: "",
      }),
    ).toEqual([{ region: "pt", color: "" }]);
  });

  it("applies a color an older app changed", () => {
    expect(
      resolve_holiday_calendars({
        calendar_holiday_calendars: [
          { region: "us", color: "" },
          { region: "pt", color: "" },
        ],
        calendar_holiday_region: "us",
        calendar_holidays_color: "#abcdef",
      }),
    ).toEqual([
      { region: "us", color: "#abcdef" },
      { region: "pt", color: "" },
    ]);
  });

  it("is stable when resolved twice", () => {
    const prefs = {
      calendar_holiday_calendars: [
        { region: "us", color: "" },
        { region: "jp", color: "" },
      ],
      calendar_holiday_region: "de",
      calendar_holidays_color: "",
    };
    const once = holiday_calendar_preferences(resolve_holiday_calendars(prefs));

    expect(resolve_holiday_calendars(once)).toEqual(
      once.calendar_holiday_calendars,
    );
  });
});

describe("holiday_calendar_preferences", () => {
  it("mirrors the first country into the legacy keys", () => {
    expect(
      holiday_calendar_preferences([
        { region: "gr", color: "#0b8043" },
        { region: "us", color: "" },
      ]),
    ).toEqual({
      calendar_holiday_calendars: [
        { region: "gr", color: "#0b8043" },
        { region: "us", color: "" },
      ],
      calendar_holiday_region: "gr",
      calendar_holidays_color: "#0b8043",
    });
  });

  it("writes none when the list is empty", () => {
    expect(holiday_calendar_preferences([])).toEqual({
      calendar_holiday_calendars: [],
      calendar_holiday_region: "none",
      calendar_holidays_color: "",
    });
  });
});
