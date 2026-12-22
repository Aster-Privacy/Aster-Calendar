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
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  loaded: false,
  format: "aster",
  update_preference: vi.fn(),
  get: vi.fn(async () => ({ data: { ipfs_storage_enabled: false } })),
}));

vi.mock("@/services/api/client", () => ({ api_client: { get: h.get } }));
vi.mock("@/components/toast/simple_toast", () => ({ show_toast: vi.fn() }));
vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));
vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({
    preferences: { storage_format: h.format },
    has_loaded_from_server: h.loaded,
    update_preference: h.update_preference,
  }),
}));

import { use_storage_format } from "./use_storage_format";

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  use_storage_format();

  return null;
}

describe("opening the storage page", () => {
  let root: Root;

  const render = () => act(async () => root.render(<Probe />));

  beforeEach(() => {
    h.loaded = false;
    h.format = "aster";
    h.update_preference.mockClear();
    root = createRoot(document.createElement("div"));
  });

  afterEach(() => act(() => root.unmount()));

  it("saves nothing before settings load", async () => {
    h.format = "ipfs";
    await render();
    expect(h.update_preference).not.toHaveBeenCalled();

    h.loaded = true;
    await render();
    expect(h.update_preference).toHaveBeenCalledWith(
      "storage_format",
      "aster",
      true,
    );
  });

  it("saves nothing when the format already matches", async () => {
    h.loaded = true;
    await render();

    expect(h.update_preference).not.toHaveBeenCalled();
  });
});
