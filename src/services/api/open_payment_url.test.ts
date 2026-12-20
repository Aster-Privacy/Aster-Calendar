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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  invoke: vi.fn(),
  mark_payment_navigation: vi.fn(),
}));

vi.mock("@tauri-apps/api/core", () => ({
  invoke: hoisted.invoke,
}));

vi.mock("@/lib/payment_navigation", () => ({
  mark_payment_navigation: hoisted.mark_payment_navigation,
}));

import { open_payment_url } from "./billing";

describe("open_payment_url", () => {
  const original_location = window.location;
  let assign_spy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    hoisted.invoke.mockReset();
    hoisted.mark_payment_navigation.mockReset();
    assign_spy = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...original_location, assign: assign_spy },
    });
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    delete (window as unknown as Record<string, unknown>).__TAURI__;
  });

  afterEach(() => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: original_location,
    });
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    delete (window as unknown as Record<string, unknown>).__TAURI__;
  });

  it("rejects non-https and invalid payment URLs without navigating", async () => {
    for (const url of [
      "http://checkout.stripe.com/c/pay/cs_test",
      "javascript:alert(1)",
      "mailto:billing@example.com",
      "not a url",
    ]) {
      await expect(open_payment_url(url)).rejects.toThrow();
    }

    expect(assign_spy).not.toHaveBeenCalled();
    expect(hoisted.invoke).not.toHaveBeenCalled();
    expect(hoisted.mark_payment_navigation).not.toHaveBeenCalled();
  });

  it("navigates via window.location.assign on web even when __TAURI_INTERNALS__ is clobbered", async () => {
    const el = document.createElement("div");

    Object.defineProperty(window, "__TAURI_INTERNALS__", {
      configurable: true,
      value: el,
    });

    const url = "https://checkout.stripe.com/c/pay/cs_test";

    await open_payment_url(url);

    expect(hoisted.invoke).not.toHaveBeenCalled();
    expect(hoisted.mark_payment_navigation).toHaveBeenCalledTimes(1);
    expect(assign_spy).toHaveBeenCalledWith(url);
  });

  it("invokes open_external_url on Tauri desktop when __TAURI_INTERNALS__ is a plain object", async () => {
    Object.defineProperty(window, "__TAURI_INTERNALS__", {
      configurable: true,
      value: {},
    });

    const url = "https://checkout.stripe.com/c/pay/cs_test";

    await open_payment_url(url);

    expect(hoisted.invoke).toHaveBeenCalledWith("open_external_url", { url });
    expect(assign_spy).not.toHaveBeenCalled();
    expect(hoisted.mark_payment_navigation).not.toHaveBeenCalled();
  });
});
