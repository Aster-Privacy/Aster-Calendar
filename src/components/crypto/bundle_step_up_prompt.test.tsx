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
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

import { BundleStepUpPrompt } from "./bundle_step_up_prompt";

import { request_bundle_step_up } from "@/services/crypto/prekey_bundle_step_up";

vi.mock("@/components/settings/step_up_modal", () => ({
  StepUpModal: () => <p>prompt</p>,
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const saved_times = () =>
  Object.keys(localStorage).filter((key) =>
    key.startsWith("aster_bundle_step_up_declined_at:"),
  );

it("saves the time when the prompt is shown", async () => {
  const container = document.createElement("div");
  const root = createRoot(container);

  localStorage.clear();
  await act(async () => root.render(<BundleStepUpPrompt />));
  expect(saved_times()).toHaveLength(0);

  await act(async () => request_bundle_step_up("a2V5", async () => true));
  expect(container.textContent).toBe("prompt");
  expect(saved_times()).toEqual(["aster_bundle_step_up_declined_at:a2V5"]);

  await act(async () => root.unmount());
});
