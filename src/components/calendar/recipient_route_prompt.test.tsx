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

import { RecipientRoutePrompt } from "./recipient_route_prompt";

const h = vi.hoisted(() => ({
  handler: null as ((recipients: string[]) => Promise<boolean>) | null,
}));

vi.mock("@/services/recipient_route_consent", () => ({
  set_recipient_route_prompt_handler: (
    handler: ((recipients: string[]) => Promise<boolean>) | null,
  ) => {
    h.handler = handler;
  },
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}));

vi.mock("@/components/ui/confirm_modal", () => ({
  ConfirmModal: ({
    show,
    title,
    description,
    on_confirm,
    on_cancel,
  }: {
    show: boolean;
    title: string;
    description: string;
    on_confirm: () => void;
    on_cancel: () => void;
  }) =>
    show ? (
      <div data-testid="route-dialog">
        <h2>{title}</h2>
        <p>{description}</p>
        <button data-testid="confirm" onClick={on_confirm} />
        <button data-testid="cancel" onClick={on_cancel} />
      </div>
    ) : null,
}));

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe("RecipientRoutePrompt", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(<RecipientRoutePrompt />);
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  function click(test_id: string) {
    const button = container.querySelector(`[data-testid="${test_id}"]`);

    act(() => {
      (button as HTMLButtonElement).click();
    });
  }

  it("names the recipients and resolves true when the user confirms", async () => {
    let pending!: Promise<boolean>;

    await act(async () => {
      pending = h.handler!(["tracy@scofz.com"]);
    });

    expect(container.textContent).toContain("common.key_trust_external_title");
    expect(container.textContent).toContain("tracy@scofz.com");

    click("confirm");

    expect(await pending).toBe(true);
    expect(container.querySelector('[data-testid="route-dialog"]')).toBeNull();
  });

  it("resolves false when the user cancels", async () => {
    let pending!: Promise<boolean>;

    await act(async () => {
      pending = h.handler!(["tracy@scofz.com"]);
    });

    click("cancel");

    expect(await pending).toBe(false);
  });

  it("resolves false and unregisters when it unmounts", async () => {
    let pending!: Promise<boolean>;

    await act(async () => {
      pending = h.handler!(["tracy@scofz.com"]);
    });
    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);

    expect(await pending).toBe(false);
    expect(h.handler).toBeNull();
  });
});
