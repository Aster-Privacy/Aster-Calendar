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
import type { ContactKeyChange } from "@/services/contact_key_trust";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContactKeyPrompt } from "./contact_key_prompt";

const h = vi.hoisted(() => ({
  handler: null as ((change: ContactKeyChange) => Promise<boolean>) | null,
}));

vi.mock("@/services/contact_key_trust", () => ({
  set_contact_key_prompt_handler: (
    handler: ((change: ContactKeyChange) => Promise<boolean>) | null,
  ) => {
    h.handler = handler;
  },
}));

vi.mock("@/services/api/keys", () => ({
  format_fingerprint: (fingerprint: string) => `[${fingerprint}]`,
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
    confirm_text,
    on_confirm,
    on_cancel,
  }: {
    show: boolean;
    title: string;
    description: string;
    confirm_text: string;
    on_confirm: () => void;
    on_cancel: () => void;
  }) =>
    show ? (
      <div data-testid="key-dialog">
        <h2>{title}</h2>
        <p>{description}</p>
        <button data-testid="confirm" onClick={on_confirm}>
          {confirm_text}
        </button>
        <button data-testid="cancel" onClick={on_cancel} />
      </div>
    ) : null,
}));

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const CHANGE: ContactKeyChange = {
  email: "alice@astermail.org",
  saved_key_unreadable: false,
  removes_saved_key: false,
  fingerprints: [{ prior: "aaaa", current: "bbbb" }],
};

describe("ContactKeyPrompt", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(<ContactKeyPrompt />);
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

  async function open(change: ContactKeyChange) {
    let answer!: Promise<boolean>;

    await act(async () => {
      answer = h.handler!(change);
    });

    return { answer };
  }

  it("says when the known account key did not sign the key", async () => {
    await open({ ...CHANGE, unsigned: true });

    expect(container.textContent).toContain("common.key_trust_unsigned_detail");
  });

  it("names a first file as a first check", async () => {
    await open({
      ...CHANGE,
      unconfirmed: true,
      first_files: true,
      fingerprints: [{ prior: null, current: "bbbb" }],
    });

    expect(container.textContent).toContain(
      "common.key_trust_first_files_title",
    );
    expect(container.textContent).toContain(
      "common.key_trust_first_files_message",
    );
    expect(container.textContent).toContain("[bbbb]");
    expect(container.textContent).toContain(
      "common.key_trust_unconfirmed_confirm",
    );
    expect(container.textContent).not.toContain("common.key_trust_change");
  });

  it("says when only an account key is published", async () => {
    await open({ ...CHANGE, account_only: true });

    expect(container.textContent).toContain(
      "common.key_trust_account_only_detail",
    );
  });

  it("shows the address and both fingerprints and resolves true on confirm", async () => {
    const { answer } = await open(CHANGE);

    expect(container.textContent).toContain("common.key_trust_change_message");
    expect(container.textContent).toContain("alice@astermail.org");
    expect(container.textContent).toContain("[aaaa]");
    expect(container.textContent).toContain("[bbbb]");

    click("confirm");

    expect(await answer).toBe(true);
    expect(container.querySelector('[data-testid="key-dialog"]')).toBeNull();
  });

  it("shows the new fingerprint when the saved key cannot be opened", async () => {
    const { answer } = await open({
      ...CHANGE,
      saved_key_unreadable: true,
      fingerprints: [{ prior: null, current: "bbbb" }],
    });

    expect(container.textContent).toContain(
      "common.key_trust_unreadable_message",
    );
    expect(container.textContent).toContain(
      "common.key_trust_unreadable_detail",
    );
    expect(container.textContent).toContain("[bbbb]");

    click("cancel");

    expect(await answer).toBe(false);
  });

  it("offers removal when no key was found", async () => {
    const { answer } = await open({
      ...CHANGE,
      saved_key_unreadable: true,
      removes_saved_key: true,
      fingerprints: [],
    });

    expect(container.textContent).toContain("common.key_trust_absent_title");
    expect(container.textContent).toContain("common.key_trust_absent_message");
    expect(container.textContent).toContain("common.remove");
    expect(container.textContent).not.toContain("common.key_trust_change");

    click("confirm");

    expect(await answer).toBe(true);
  });

  it("says when part of the saved key is removed", async () => {
    await open({
      ...CHANGE,
      saved_key_unreadable: true,
      removes_saved_key: true,
      fingerprints: [{ prior: null, current: "bbbb" }],
    });

    expect(container.textContent).toContain("common.key_trust_partial_detail");
    expect(container.textContent).toContain("common.key_trust_change_confirm");
  });

  it("resolves false when the user presses Escape", async () => {
    const { answer } = await open(CHANGE);

    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    });

    expect(await answer).toBe(false);
  });

  it("resolves false and unregisters when it unmounts", async () => {
    const { answer } = await open(CHANGE);

    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);

    expect(await answer).toBe(false);
    expect(h.handler).toBeNull();
  });
});
