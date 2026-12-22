// @vitest-environment jsdom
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
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { BillingNotice } from "@/components/settings/billing/billing_layout";
import { OnboardingNote } from "@/components/register/register_shared";
import { Notice } from "@/pages/crypto_invoice/ui";
import { SettingsSaveIndicatorInline } from "@/components/settings/settings_save_indicator";
import { cleanup_dom, find_text, render_dom } from "@/tests/render_dom";

vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({ save_now: vi.fn() }),
  use_preferences_save_status: () => ({ save_status: "error" }),
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));

const read = (path: string) =>
  readFileSync(resolve(process.cwd(), path), "utf8");

const alert_of = (text: string) => {
  const alert = find_text(text).closest<HTMLElement>("[data-status-alert]");

  expect(alert).not.toBeNull();
  expect(alert!.className).not.toMatch(/(^|\s)border/);
  expect(alert!.style.border).toBe("");

  return alert!.dataset.statusAlert;
};

afterEach(cleanup_dom);

describe("filled alerts", () => {
  it.each([
    ["warning", "warning"],
    ["danger", "error"],
    ["neutral", "neutral"],
  ] as const)("draws a %s billing notice as a filled alert", (tone, filled) => {
    render_dom(<BillingNotice title="billing" tone={tone} />);
    expect(alert_of("billing")).toBe(filled);
  });

  it("draws sign-up notes as filled alerts", () => {
    render_dom(<OnboardingNote tone="warning">careful</OnboardingNote>);
    render_dom(<OnboardingNote>private</OnboardingNote>);
    expect(alert_of("careful")).toBe("warning");
    expect(alert_of("private")).toBe("neutral");
  });

  it("draws invoice notices as filled alerts and keeps their role", () => {
    render_dom(<Notice role="alert">expired</Notice>);
    expect(alert_of("expired")).toBe("warning");
    expect(document.querySelector('[role="alert"]')?.textContent).toBe(
      "expired",
    );
  });

  it("draws the settings save alert without an outline", () => {
    render_dom(<SettingsSaveIndicatorInline />);
    expect(alert_of("common.save_failed")).toBe("error");
    expect(find_text("common.retry").closest("button")).not.toBeNull();
  });
});

describe("filled chips", () => {
  const css = read("src/styles/globals.css");

  it("fills every badge color with the field color and no border", () => {
    const rule = css.match(
      /\.aster_badge:is\([\s\S]*?\)\s*,[\s\S]*?\{([^}]*)\}/,
    );

    expect(rule).not.toBeNull();
    for (const color of ["blue", "green", "purple", "amber", "gray", "red"]) {
      expect(rule![0]).toContain(`.aster_badge_${color}`);
    }
    expect(rule![1]).toContain("border: 0;");
    expect(rule![1]).toContain("background: var(--aster-field-bg);");
  });

  it("keeps contact import notices free of borders", () => {
    const rules = [
      ...css.matchAll(/\.contact_import_(?:stat|alert)[^{]*\{([^}]*)\}/g),
    ];

    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) expect(rule[1]).not.toContain("border");
  });

  it.each([
    "src/components/settings/security/account_recovery_section.tsx",
    "src/components/settings/security/vanguard_section.tsx",
    "src/components/layout/quick_security_panel.tsx",
    "src/components/settings/billing/current_plan_card.tsx",
    "src/components/settings/billing/family_section/member_row.tsx",
  ])("shows statuses in %s as status chips", (path) => {
    expect(read(path)).toContain("<StatusChip");
  });
});
