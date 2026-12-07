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
import { describe, it, expect } from "vitest";

import {
  build_merged_preferences,
  DEFAULT_PREFERENCES,
  sanitize_busy_feed_calendars,
  type UserPreferences,
} from "./preferences";

describe("build_merged_preferences", () => {
  it("turns a single saved holiday country into a one-item list", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      calendar_holiday_region: "uk",
      calendar_holidays_color: "#123456",
    };

    delete server.calendar_holiday_calendars;

    const merged = build_merged_preferences(server, null);

    expect(merged.calendar_holiday_calendars).toEqual([
      { region: "uk", color: "#123456" },
    ]);
    expect(merged.calendar_holiday_region).toBe("uk");
  });

  it("keeps every holiday country when an older app changed the first one", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      calendar_holiday_calendars: [
        { region: "us", color: "" },
        { region: "pt", color: "#654321" },
      ],
      calendar_holiday_region: "de",
      calendar_holidays_color: "",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.calendar_holiday_calendars).toEqual([
      { region: "de", color: "" },
      { region: "pt", color: "#654321" },
    ]);
    expect(merged.calendar_holiday_region).toBe("de");
  });

  it("restores the holiday list from the cache when a server blob lost it", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      calendar_holiday_calendars: [
        { region: "us", color: "" },
        { region: "gr", color: "" },
      ],
      calendar_holiday_region: "us",
    };
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      calendar_holiday_region: "us",
    };

    delete server.calendar_holiday_calendars;

    const merged = build_merged_preferences(server, cached);

    expect(merged.calendar_holiday_calendars).toEqual([
      { region: "us", color: "" },
      { region: "gr", color: "" },
    ]);
  });

  it("keeps the cached value when a stale client dropped the key from the server blob", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: false,
    };
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.show_aster_branding;

    const merged = build_merged_preferences(server, cached);

    expect(merged.show_aster_branding).toBe(false);
  });

  it("keeps a non-default cached undo_send_period and show_aster_branding when the server blob omits both", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      undo_send_period: "30 seconds",
      show_aster_branding: false,
    };
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.undo_send_period;
    delete server.show_aster_branding;

    const merged = build_merged_preferences(server, cached);

    expect(merged.undo_send_period).toBe("30 seconds");
    expect(merged.undo_send_period).not.toBe(
      DEFAULT_PREFERENCES.undo_send_period,
    );
    expect(merged.show_aster_branding).toBe(false);
  });

  it("re-defaults undo_send_period to the product default when the server omits it and there is no cache", () => {
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.undo_send_period;

    const merged = build_merged_preferences(server, null);

    expect(merged.undo_send_period).toBe("10 seconds");
  });

  it("re-defaults a missing key to the product default when there is no cache", () => {
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.show_aster_branding;

    const merged = build_merged_preferences(server, null);

    expect(merged.show_aster_branding).toBe(true);
  });

  it("lets the server value win over the cache when the server has the key", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: true,
    };
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: false,
    };

    const merged = build_merged_preferences(server, cached);

    expect(merged.show_aster_branding).toBe(false);
  });

  it("treats an explicit server true as authoritative over a cached false", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: false,
    };
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: true,
    };

    const merged = build_merged_preferences(server, cached);

    expect(merged.show_aster_branding).toBe(true);
  });

  it("does not let a dropped key leak unrelated cached edits over present server values", () => {
    const cached: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      show_aster_branding: false,
      undo_send_seconds: 5,
    };
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      undo_send_seconds: 30,
    };

    delete server.show_aster_branding;

    const merged = build_merged_preferences(server, cached);

    expect(merged.show_aster_branding).toBe(false);
    expect(merged.undo_send_seconds).toBe(30);
  });

  it("normalizes an invalid theme to dark", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      theme: "neon",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.theme).toBe("dark");
  });

  it("keeps the system theme instead of rewriting it to dark", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      theme: "system",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.theme).toBe("system");
  });

  it("keeps a cached system theme when the server blob omits the key", () => {
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.theme;

    const merged = build_merged_preferences(server, {
      ...DEFAULT_PREFERENCES,
      theme: "system",
    });

    expect(merged.theme).toBe("system");
  });

  it("replaces a sort order a mobile client left unset so the sort menu still shows a choice", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      inbox_sort_order: "",
      conversation_order: "newest",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.inbox_sort_order).toBe("newest_first");
    expect(merged.conversation_order).toBe("asc");
  });

  it("keeps an oldest-first inbox written by an older mobile client", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      inbox_sort_order: "",
      conversation_order: "oldest",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.inbox_sort_order).toBe("oldest_first");
    expect(merged.conversation_order).toBe("asc");
  });

  it("leaves a valid sort order and conversation order alone", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      inbox_sort_order: "oldest_first",
      conversation_order: "desc",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.inbox_sort_order).toBe("oldest_first");
    expect(merged.conversation_order).toBe("desc");
  });

  it("replaces a date format a mobile client left unset so the date format menu still shows a choice", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      date_format: "",
      time_format: "",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.date_format).toBe("MM/DD/YYYY");
    expect(merged.time_format).toBe("12h");
  });

  it("leaves a valid date format and time format alone", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      date_format: "DD/MM/YYYY",
      time_format: "24h",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.date_format).toBe("DD/MM/YYYY");
    expect(merged.time_format).toBe("24h");
  });
  it("restores the mobile toolbar when a stored blob holds a non-array value", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      mobile_toolbar_actions: "trash",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.mobile_toolbar_actions).toEqual(
      DEFAULT_PREFERENCES.mobile_toolbar_actions,
    );
  });

  it("drops non-string entries from the mobile toolbar", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      mobile_toolbar_actions: ["trash", 7, "star"],
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.mobile_toolbar_actions).toEqual(["trash", "star"]);
  });
  it("upgrades legacy swipe action ids so the swipe list shows a selection", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      swipe_left_action: "trash",
      swipe_right_action: "mark_read",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.swipe_left_action).toBe("delete");
    expect(merged.swipe_right_action).toBe("toggle_read");
  });

  it("falls back to the default swipe action for an unknown id", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      swipe_left_action: "teleport",
      swipe_right_action: "",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.swipe_left_action).toBe("archive");
    expect(merged.swipe_right_action).toBe("toggle_read");
  });

  it("leaves a supported swipe action alone", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      swipe_left_action: "snooze",
      swipe_right_action: "none",
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.swipe_left_action).toBe("snooze");
    expect(merged.swipe_right_action).toBe("none");
  });
});

describe("build_merged_preferences subject hiding default", () => {
  it("hides the subject for an account that never set the switch", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      obscure_subject_when_encrypted: false,
    };

    delete server.obscure_subject_user_set;

    const merged = build_merged_preferences(server, null);

    expect(merged.obscure_subject_when_encrypted).toBe(true);
  });

  it("hides the subject when the stored preferences carry neither key", () => {
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.obscure_subject_when_encrypted;
    delete server.obscure_subject_user_set;

    const merged = build_merged_preferences(server, null);

    expect(merged.obscure_subject_when_encrypted).toBe(true);
  });

  it("keeps the subject visible for an account that turned the switch off", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      obscure_subject_when_encrypted: false,
      obscure_subject_user_set: true,
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.obscure_subject_when_encrypted).toBe(false);
  });

  it("keeps the subject hidden for an account that turned the switch on", () => {
    const server: Record<string, unknown> = {
      ...DEFAULT_PREFERENCES,
      obscure_subject_when_encrypted: true,
      obscure_subject_user_set: true,
    };

    const merged = build_merged_preferences(server, null);

    expect(merged.obscure_subject_when_encrypted).toBe(true);
  });
});

describe("calendar_busy_feed_calendars", () => {
  it("starts empty so existing links stay paused until you confirm them", () => {
    const server: Record<string, unknown> = { ...DEFAULT_PREFERENCES };

    delete server.calendar_busy_feed_calendars;

    expect(
      build_merged_preferences(server, null).calendar_busy_feed_calendars,
    ).toEqual([]);
  });

  it("keeps the opted-in calendar ids from the encrypted blob", () => {
    const merged = build_merged_preferences(
      {
        ...DEFAULT_PREFERENCES,
        calendar_busy_feed_calendars: ["calendar_1", "calendar_2"],
      },
      null,
    );

    expect(merged.calendar_busy_feed_calendars).toEqual([
      "calendar_1",
      "calendar_2",
    ]);
  });

  it("drops malformed and duplicate entries", () => {
    expect(sanitize_busy_feed_calendars("calendar_1")).toEqual([]);
    expect(sanitize_busy_feed_calendars(null)).toEqual([]);
    expect(
      sanitize_busy_feed_calendars([
        "calendar_1",
        "calendar_1",
        "",
        7,
        null,
        { id: "x" },
        "a".repeat(129),
        "calendar_2",
      ]),
    ).toEqual(["calendar_1", "calendar_2"]);
  });
});
