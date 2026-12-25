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
import type { TranslationKey } from "@/lib/i18n";

export type HolidayRegion =
  | "none"
  | "us"
  | "uk"
  | "de"
  | "fr"
  | "ca"
  | "au"
  | "pt"
  | "br"
  | "es"
  | "it"
  | "gr"
  | "in";

export type HolidayCountry = Exclude<HolidayRegion, "none">;

export const HOLIDAY_COUNTRIES: readonly HolidayCountry[] = [
  "us",
  "uk",
  "de",
  "fr",
  "ca",
  "au",
  "pt",
  "br",
  "es",
  "it",
  "gr",
  "in",
];

export const MAX_HOLIDAY_CALENDARS = 32;

export interface HolidayCalendar {
  region: string;
  color: string;
}

const REGION_CODE = /^[a-z]{2,4}$/;

function is_region_code(value: unknown): value is string {
  return typeof value === "string" && value !== "none" && REGION_CODE.test(value);
}

export interface Holiday {
  date: Date;
  title: string;
}

export const HOLIDAY_EVENT_PREFIX = "holiday-";
export const HOLIDAY_CALENDAR_ID = "__holidays__";
export const HOLIDAY_COLOR = "#0b8043";
export const HOLIDAY_CALENDAR_ID_PREFIX = `${HOLIDAY_CALENDAR_ID}:`;

export function is_holiday_country(value: unknown): value is HolidayCountry {
  return (
    typeof value === "string" &&
    (HOLIDAY_COUNTRIES as readonly string[]).includes(value)
  );
}

export function holiday_country_key(region: HolidayCountry): TranslationKey {
  return `calendar.holiday_region_${region}` as TranslationKey;
}

export function holiday_calendar_label(
  region: string | null,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
): string {
  if (!region || !is_holiday_country(region)) {
    return t("calendar.settings_holidays");
  }

  return t("calendar.holiday_calendar_name", {
    country: t(holiday_country_key(region)),
  });
}

export function holiday_calendar_id(region: string): string {
  return `${HOLIDAY_CALENDAR_ID_PREFIX}${region}`;
}

export function is_holiday_calendar_id(calendar_id: string): boolean {
  return (
    calendar_id === HOLIDAY_CALENDAR_ID ||
    calendar_id.startsWith(HOLIDAY_CALENDAR_ID_PREFIX)
  );
}

export function holiday_region_from_calendar_id(
  calendar_id: string,
): HolidayCountry | null {
  if (!calendar_id.startsWith(HOLIDAY_CALENDAR_ID_PREFIX)) {
    return null;
  }
  const region = calendar_id.slice(HOLIDAY_CALENDAR_ID_PREFIX.length);

  return is_holiday_country(region) ? region : null;
}

export function holiday_region_from_event_id(
  event_id: string,
): HolidayCountry | null {
  if (!event_id.startsWith(HOLIDAY_EVENT_PREFIX)) {
    return null;
  }
  const rest = event_id.slice(HOLIDAY_EVENT_PREFIX.length);
  const region = rest.slice(0, rest.indexOf("-"));

  return is_holiday_country(region) ? region : null;
}

function easter_sunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return new Date(year, month - 1, day);
}

function orthodox_easter_sunday(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  const julian_shift = Math.floor(year / 100) - Math.floor(year / 400) - 2;

  return new Date(year, month - 1, day + julian_shift);
}

function offset(base: Date, days: number): Date {
  const result = new Date(base);

  result.setDate(result.getDate() + days);

  return result;
}

function nth_weekday(
  year: number,
  month: number,
  weekday: number,
  n: number,
): Date {
  const first = new Date(year, month, 1);
  const shift = (weekday - first.getDay() + 7) % 7;

  return new Date(year, month, 1 + shift + (n - 1) * 7);
}

function last_weekday(year: number, month: number, weekday: number): Date {
  const last = new Date(year, month + 1, 0);
  const shift = (last.getDay() - weekday + 7) % 7;

  return new Date(year, month + 1, 0 - shift);
}

function weekday_before(
  year: number,
  month: number,
  day: number,
  weekday: number,
): Date {
  const anchor = new Date(year, month, day);
  const shift = (anchor.getDay() - weekday + 7) % 7 || 7;

  return new Date(year, month, day - shift);
}

function nearest_weekday(
  year: number,
  month: number,
  day: number,
  weekday: number,
): Date {
  const anchor = new Date(year, month, day);
  const after = (weekday - anchor.getDay() + 7) % 7;

  return new Date(year, month, after <= 3 ? day + after : day + after - 7);
}

function canada_holidays(year: number, easter: Date): Holiday[] {
  const family_day = nth_weekday(year, 1, 1, 3);
  const victoria_day = weekday_before(year, 4, 25, 1);
  const civic_holiday = nth_weekday(year, 7, 1, 1);

  return [
    { date: new Date(year, 0, 1), title: "New Year's Day" },
    { date: new Date(year, 1, 14), title: "Valentine's Day" },
    { date: family_day, title: "Family Day (AB, BC, NB, ON, SK)" },
    { date: family_day, title: "Louis Riel Day (MB)" },
    { date: family_day, title: "Islander Day (PE)" },
    { date: family_day, title: "Nova Scotia Heritage Day (NS)" },
    {
      date: offset(last_weekday(year, 1, 0), -2),
      title: "Yukon Heritage Day (YT)",
    },
    { date: new Date(year, 2, 17), title: "Saint Patrick's Day" },
    { date: offset(easter, -2), title: "Good Friday" },
    { date: easter, title: "Easter Sunday" },
    { date: offset(easter, 1), title: "Easter Monday" },
    {
      date: nearest_weekday(year, 3, 23, 1),
      title: "Saint George's Day (NL)",
    },
    { date: nth_weekday(year, 4, 0, 2), title: "Mother's Day" },
    { date: victoria_day, title: "Victoria Day" },
    { date: victoria_day, title: "National Patriots' Day (QC)" },
    { date: nth_weekday(year, 5, 0, 3), title: "Father's Day" },
    { date: new Date(year, 5, 21), title: "National Indigenous Peoples Day" },
    { date: nearest_weekday(year, 5, 24, 1), title: "June Holiday (NL)" },
    { date: new Date(year, 5, 24), title: "St. Jean-Baptiste Day (QC)" },
    { date: new Date(year, 6, 1), title: "Canada Day" },
    { date: new Date(year, 6, 1), title: "Memorial Day (NL)" },
    { date: new Date(year, 6, 9), title: "Nunavut Day (NU)" },
    { date: nearest_weekday(year, 6, 12, 1), title: "Orangemen's Day (NL)" },
    { date: new Date(year, 6, 28), title: "Great Upheaval Day (NB)" },
    { date: civic_holiday, title: "British Columbia Day (BC)" },
    { date: civic_holiday, title: "New Brunswick Day (NB)" },
    { date: civic_holiday, title: "Terry Fox Day (MB)" },
    { date: civic_holiday, title: "Natal Day (NS)" },
    { date: civic_holiday, title: "Saskatchewan Day (SK)" },
    {
      date: nth_weekday(year, 7, 3, 1),
      title: "Royal St. John's Regatta Day (NL)",
    },
    { date: new Date(year, 7, 15), title: "National Acadian Day" },
    { date: nth_weekday(year, 7, 1, 3), title: "Discovery Day (YT)" },
    { date: nth_weekday(year, 7, 5, 3), title: "Gold Cup Parade Day (PE)" },
    { date: nth_weekday(year, 8, 1, 1), title: "Labour Day" },
    {
      date: new Date(year, 8, 30),
      title: "National Day for Truth and Reconciliation",
    },
    { date: nth_weekday(year, 9, 1, 2), title: "Thanksgiving" },
    { date: new Date(year, 9, 31), title: "Halloween" },
    { date: new Date(year, 10, 11), title: "Remembrance Day" },
    { date: new Date(year, 11, 13), title: "Acadian Remembrance Day (NB)" },
    { date: new Date(year, 11, 24), title: "Christmas Eve" },
    { date: new Date(year, 11, 25), title: "Christmas Day" },
    { date: new Date(year, 11, 26), title: "Boxing Day" },
    { date: new Date(year, 11, 31), title: "New Year's Eve" },
  ];
}

type DatedHoliday = [month: number, day: number, title: string];

const INDIA_GAZETTED_LUNAR_HOLIDAYS: Readonly<
  Record<number, readonly DatedHoliday[]>
> = {
  2025: [
    [1, 26, "Maha Shivaratri"],
    [2, 14, "Holi"],
    [2, 31, "Id-ul-Fitr"],
    [3, 10, "Mahavir Jayanti"],
    [4, 12, "Buddha Purnima"],
    [5, 7, "Id-ul-Zuha (Bakrid)"],
    [6, 6, "Muharram"],
    [7, 16, "Janmashtami"],
    [8, 5, "Milad-un-Nabi"],
    [9, 2, "Dussehra"],
    [9, 20, "Diwali (Deepavali)"],
    [10, 5, "Guru Nanak Jayanti"],
  ],
  2026: [
    [2, 4, "Holi"],
    [2, 21, "Id-ul-Fitr"],
    [2, 26, "Ram Navami"],
    [2, 31, "Mahavir Jayanti"],
    [4, 1, "Buddha Purnima"],
    [4, 27, "Id-ul-Zuha (Bakrid)"],
    [5, 26, "Muharram"],
    [7, 26, "Milad-un-Nabi"],
    [8, 4, "Janmashtami"],
    [9, 20, "Dussehra"],
    [10, 8, "Diwali (Deepavali)"],
    [10, 24, "Guru Nanak Jayanti"],
  ],
  2027: [
    [2, 10, "Id-ul-Fitr"],
    [2, 23, "Holi"],
    [3, 15, "Ram Navami"],
    [3, 19, "Mahavir Jayanti"],
    [4, 17, "Id-ul-Zuha (Bakrid)"],
    [4, 20, "Buddha Purnima"],
    [5, 16, "Muharram"],
    [7, 15, "Milad-un-Nabi"],
    [7, 25, "Janmashtami"],
    [9, 9, "Dussehra"],
    [9, 29, "Diwali (Deepavali)"],
    [10, 14, "Guru Nanak Jayanti"],
  ],
};

function india_holidays(year: number, easter: Date): Holiday[] {
  const dated = (INDIA_GAZETTED_LUNAR_HOLIDAYS[year] ?? []).map(
    ([month, day, title]) => ({ date: new Date(year, month, day), title }),
  );

  return [
    { date: new Date(year, 0, 26), title: "Republic Day" },
    { date: offset(easter, -2), title: "Good Friday" },
    { date: new Date(year, 7, 15), title: "Independence Day" },
    { date: new Date(year, 9, 2), title: "Gandhi Jayanti" },
    { date: new Date(year, 11, 25), title: "Christmas Day" },
    ...dated,
  ].sort((first, second) => first.date.getTime() - second.date.getTime());
}

function by_date(first: Holiday, second: Holiday): number {
  return first.date.getTime() - second.date.getTime();
}

function us_observed_days(year: number): Holiday[] {
  return [
    { date: new Date(year, 0, 1), title: "New Year's Day" },
    { date: new Date(year, 5, 19), title: "Juneteenth" },
    { date: new Date(year, 6, 4), title: "Independence Day" },
    { date: new Date(year, 10, 11), title: "Veterans Day" },
    { date: new Date(year, 11, 25), title: "Christmas Day" },
    { date: new Date(year + 1, 0, 1), title: "New Year's Day" },
  ].flatMap(({ date, title }) => {
    const shift = { 0: 1, 6: -1 }[date.getDay()];

    if (shift === undefined) {
      return [];
    }

    const observed = offset(date, shift);

    return observed.getFullYear() === year
      ? [{ date: observed, title: `${title} (observed)` }]
      : [];
  });
}

function uk_substitute_days(year: number): Holiday[] {
  const days: Holiday[] = [];
  const new_year_weekday = new Date(year, 0, 1).getDay();
  const christmas_weekday = new Date(year, 11, 25).getDay();

  if (new_year_weekday === 6 || new_year_weekday === 0) {
    days.push({
      date: new Date(year, 0, new_year_weekday === 6 ? 3 : 2),
      title: "New Year's Day (substitute day)",
    });
  }
  if (christmas_weekday === 6 || christmas_weekday === 0) {
    days.push({
      date: new Date(year, 11, 27),
      title: "Christmas Day (substitute day)",
    });
  }
  if (christmas_weekday === 5 || christmas_weekday === 6) {
    days.push({
      date: new Date(year, 11, 28),
      title: "Boxing Day (substitute day)",
    });
  }

  return days;
}

function holidays_for_year(region: HolidayRegion, year: number): Holiday[] {
  const easter = easter_sunday(year);

  switch (region) {
    case "us":
      return [
        { date: new Date(year, 0, 1), title: "New Year's Day" },
        {
          date: nth_weekday(year, 0, 1, 3),
          title: "Martin Luther King Jr. Day",
        },
        { date: nth_weekday(year, 1, 1, 3), title: "Presidents' Day" },
        { date: last_weekday(year, 4, 1), title: "Memorial Day" },
        { date: new Date(year, 5, 19), title: "Juneteenth" },
        { date: new Date(year, 6, 4), title: "Independence Day" },
        { date: nth_weekday(year, 8, 1, 1), title: "Labor Day" },
        { date: new Date(year, 10, 11), title: "Veterans Day" },
        { date: nth_weekday(year, 10, 4, 4), title: "Thanksgiving" },
        { date: new Date(year, 11, 25), title: "Christmas Day" },
        ...us_observed_days(year),
      ].sort(by_date);
    case "uk":
      return [
        { date: new Date(year, 0, 1), title: "New Year's Day" },
        { date: offset(easter, -2), title: "Good Friday" },
        { date: offset(easter, 1), title: "Easter Monday" },
        { date: nth_weekday(year, 4, 1, 1), title: "Early May Bank Holiday" },
        { date: last_weekday(year, 4, 1), title: "Spring Bank Holiday" },
        { date: last_weekday(year, 7, 1), title: "Summer Bank Holiday" },
        { date: new Date(year, 11, 25), title: "Christmas Day" },
        { date: new Date(year, 11, 26), title: "Boxing Day" },
        ...uk_substitute_days(year),
      ].sort(by_date);
    case "de":
      return [
        { date: new Date(year, 0, 1), title: "Neujahr" },
        { date: offset(easter, -2), title: "Karfreitag" },
        { date: offset(easter, 1), title: "Ostermontag" },
        { date: new Date(year, 4, 1), title: "Tag der Arbeit" },
        { date: offset(easter, 39), title: "Christi Himmelfahrt" },
        { date: offset(easter, 50), title: "Pfingstmontag" },
        { date: new Date(year, 9, 3), title: "Tag der Deutschen Einheit" },
        { date: new Date(year, 11, 25), title: "1. Weihnachtstag" },
        { date: new Date(year, 11, 26), title: "2. Weihnachtstag" },
      ];
    case "fr":
      return [
        { date: new Date(year, 0, 1), title: "Jour de l'an" },
        { date: offset(easter, 1), title: "Lundi de Pâques" },
        { date: new Date(year, 4, 1), title: "Fête du Travail" },
        { date: new Date(year, 4, 8), title: "Victoire 1945" },
        { date: offset(easter, 39), title: "Ascension" },
        { date: offset(easter, 50), title: "Lundi de Pentecôte" },
        { date: new Date(year, 6, 14), title: "Fête nationale" },
        { date: new Date(year, 7, 15), title: "Assomption" },
        { date: new Date(year, 10, 1), title: "Toussaint" },
        { date: new Date(year, 10, 11), title: "Armistice 1918" },
        { date: new Date(year, 11, 25), title: "Noël" },
      ];
    case "ca":
      return canada_holidays(year, easter);
    case "au":
      return [
        { date: new Date(year, 0, 1), title: "New Year's Day" },
        { date: new Date(year, 0, 26), title: "Australia Day" },
        { date: offset(easter, -2), title: "Good Friday" },
        { date: offset(easter, 1), title: "Easter Monday" },
        { date: new Date(year, 3, 25), title: "Anzac Day" },
        { date: new Date(year, 11, 25), title: "Christmas Day" },
        { date: new Date(year, 11, 26), title: "Boxing Day" },
      ];
    case "pt":
      return [
        { date: new Date(year, 0, 1), title: "Ano Novo" },
        { date: offset(easter, -2), title: "Sexta-feira Santa" },
        { date: easter, title: "Páscoa" },
        { date: new Date(year, 3, 25), title: "Dia da Liberdade" },
        { date: new Date(year, 4, 1), title: "Dia do Trabalhador" },
        { date: offset(easter, 60), title: "Corpo de Deus" },
        { date: new Date(year, 5, 10), title: "Dia de Portugal" },
        { date: new Date(year, 7, 15), title: "Assunção de Nossa Senhora" },
        { date: new Date(year, 9, 5), title: "Implantação da República" },
        { date: new Date(year, 10, 1), title: "Dia de Todos os Santos" },
        { date: new Date(year, 11, 1), title: "Restauração da Independência" },
        { date: new Date(year, 11, 8), title: "Imaculada Conceição" },
        { date: new Date(year, 11, 25), title: "Natal" },
      ];
    case "br":
      return [
        { date: new Date(year, 0, 1), title: "Confraternização Universal" },
        { date: offset(easter, -2), title: "Sexta-feira Santa" },
        { date: new Date(year, 3, 21), title: "Tiradentes" },
        { date: new Date(year, 4, 1), title: "Dia do Trabalhador" },
        { date: new Date(year, 8, 7), title: "Independência do Brasil" },
        { date: new Date(year, 9, 12), title: "Nossa Senhora Aparecida" },
        { date: new Date(year, 10, 2), title: "Finados" },
        { date: new Date(year, 10, 15), title: "Proclamação da República" },
        { date: new Date(year, 10, 20), title: "Consciência Negra" },
        { date: new Date(year, 11, 25), title: "Natal" },
      ];
    case "es":
      return [
        { date: new Date(year, 0, 1), title: "Año Nuevo" },
        { date: new Date(year, 0, 6), title: "Epifanía del Señor" },
        { date: offset(easter, -2), title: "Viernes Santo" },
        { date: new Date(year, 4, 1), title: "Fiesta del Trabajo" },
        { date: new Date(year, 7, 15), title: "Asunción de la Virgen" },
        { date: new Date(year, 9, 12), title: "Fiesta Nacional de España" },
        { date: new Date(year, 10, 1), title: "Todos los Santos" },
        { date: new Date(year, 11, 6), title: "Día de la Constitución" },
        { date: new Date(year, 11, 8), title: "Inmaculada Concepción" },
        { date: new Date(year, 11, 25), title: "Navidad" },
      ];
    case "it":
      return [
        { date: new Date(year, 0, 1), title: "Capodanno" },
        { date: new Date(year, 0, 6), title: "Epifania" },
        { date: easter, title: "Pasqua" },
        { date: offset(easter, 1), title: "Lunedì dell'Angelo" },
        { date: new Date(year, 3, 25), title: "Festa della Liberazione" },
        { date: new Date(year, 4, 1), title: "Festa del Lavoro" },
        { date: new Date(year, 5, 2), title: "Festa della Repubblica" },
        { date: new Date(year, 7, 15), title: "Ferragosto" },
        ...(year >= 2026
          ? [{ date: new Date(year, 9, 4), title: "San Francesco d'Assisi" }]
          : []),
        { date: new Date(year, 10, 1), title: "Ognissanti" },
        { date: new Date(year, 11, 8), title: "Immacolata Concezione" },
        { date: new Date(year, 11, 25), title: "Natale" },
        { date: new Date(year, 11, 26), title: "Santo Stefano" },
      ];
    case "gr": {
      const orthodox = orthodox_easter_sunday(year);

      return [
        { date: new Date(year, 0, 1), title: "Πρωτοχρονιά" },
        { date: new Date(year, 0, 6), title: "Θεοφάνεια" },
        { date: offset(orthodox, -48), title: "Καθαρά Δευτέρα" },
        { date: new Date(year, 2, 25), title: "Ευαγγελισμός της Θεοτόκου" },
        { date: offset(orthodox, -2), title: "Μεγάλη Παρασκευή" },
        { date: orthodox, title: "Κυριακή του Πάσχα" },
        { date: offset(orthodox, 1), title: "Δευτέρα του Πάσχα" },
        { date: new Date(year, 4, 1), title: "Πρωτομαγιά" },
        { date: offset(orthodox, 50), title: "Αγίου Πνεύματος" },
        { date: new Date(year, 7, 15), title: "Κοίμηση της Θεοτόκου" },
        { date: new Date(year, 9, 28), title: "Επέτειος του Όχι" },
        { date: new Date(year, 11, 25), title: "Χριστούγεννα" },
        { date: new Date(year, 11, 26), title: "Σύναξη της Θεοτόκου" },
      ];
    }
    case "in":
      return india_holidays(year, easter);
    default:
      return [];
  }
}

export function holidays_in_range(
  region: HolidayRegion,
  start: Date,
  end: Date,
): Holiday[] {
  if (region === "none") {
    return [];
  }

  const result: Holiday[] = [];

  for (let year = start.getFullYear(); year <= end.getFullYear(); year += 1) {
    for (const holiday of holidays_for_year(region, year)) {
      if (holiday.date >= start && holiday.date <= end) {
        result.push(holiday);
      }
    }
  }

  return result.sort(
    (first, second) => first.date.getTime() - second.date.getTime(),
  );
}

export function is_holiday_event(event: { id: string }): boolean {
  return event.id.startsWith(HOLIDAY_EVENT_PREFIX);
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

function clean_holiday_color(value: unknown): string {
  return typeof value === "string" && HEX_COLOR.test(value)
    ? value.toLowerCase()
    : "";
}

export function sanitize_holiday_calendars(value: unknown): HolidayCalendar[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  const result: HolidayCalendar[] = [];

  for (const entry of value) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const record = entry as Record<string, unknown>;

    if (!is_region_code(record.region) || seen.has(record.region)) {
      continue;
    }
    seen.add(record.region);
    result.push({
      region: record.region,
      color: clean_holiday_color(record.color),
    });
    if (result.length >= MAX_HOLIDAY_CALENDARS) {
      break;
    }
  }

  return result;
}

export function shown_holiday_calendars(
  list: readonly HolidayCalendar[],
): (HolidayCalendar & { region: HolidayCountry })[] {
  return list.filter(
    (entry): entry is HolidayCalendar & { region: HolidayCountry } =>
      is_holiday_country(entry.region),
  );
}

export interface HolidayPreferenceFields {
  calendar_holiday_region?: unknown;
  calendar_holidays_color?: unknown;
  calendar_holiday_calendars?: unknown;
}

export function resolve_holiday_calendars(
  prefs: HolidayPreferenceFields,
): HolidayCalendar[] {
  const legacy_region = is_region_code(prefs.calendar_holiday_region)
    ? prefs.calendar_holiday_region
    : null;
  const legacy_color = clean_holiday_color(prefs.calendar_holidays_color);
  const list = sanitize_holiday_calendars(prefs.calendar_holiday_calendars);

  if (prefs.calendar_holiday_region === undefined) {
    return list;
  }

  if (!legacy_region) {
    return list.slice(1);
  }
  const primary = { region: legacy_region, color: legacy_color };
  const listed = list.some((entry) => entry.region === legacy_region);
  const rest = listed
    ? list.filter((entry) => entry.region !== legacy_region)
    : list.slice(1);

  return [primary, ...rest];
}

export function holiday_calendar_preferences(list: HolidayCalendar[]): {
  calendar_holiday_calendars: HolidayCalendar[];
  calendar_holiday_region: HolidayRegion;
  calendar_holidays_color: string;
} {
  const clean = sanitize_holiday_calendars(list);
  const head = clean[0];

  return {
    calendar_holiday_calendars: clean,
    calendar_holiday_region: (head ? head.region : "none") as HolidayRegion,
    calendar_holidays_color: head ? head.color : "",
  };
}
