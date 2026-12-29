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

import { copy_secret_text, SECRET_CLIPBOARD_CLEAR_MS } from "./copy_text";

let stored = "";

describe("copy_secret_text", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    stored = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          stored = value;
        },
        readText: async () => stored,
      },
    });
    Object.assign(window, { __TAURI_INTERNALS__: {} });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, "__TAURI_INTERNALS__");
  });

  it("clears the clipboard after the delay", async () => {
    await copy_secret_text("secret-code");
    await vi.advanceTimersByTimeAsync(SECRET_CLIPBOARD_CLEAR_MS);

    expect(stored).toBe("");
  });

  it("leaves newer clipboard content alone", async () => {
    await copy_secret_text("secret-code");
    stored = "something else";
    await vi.advanceTimersByTimeAsync(SECRET_CLIPBOARD_CLEAR_MS);

    expect(stored).toBe("something else");
  });
});
