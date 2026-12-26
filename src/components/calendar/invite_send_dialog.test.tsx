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
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { UnsentGuest } from "@/services/calendar/invite_mail";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { InviteSendDialog } from "./invite_send_dialog";

const mocks = vi.hoisted(() => ({
  review: vi.fn(),
}));

vi.mock("@/components/calendar/contact_key_review", () => ({
  review_contact_key_with_notice: (email: string) => mocks.review(email),
}));

vi.mock("@/lib/i18n/context", () => ({
  use_i18n: () => ({ t: (key: string) => key }),
}));

vi.mock("@/components/ui/modal", () => {
  const Section = ({ children }: { children?: ReactNode }) => (
    <div>{children}</div>
  );

  return {
    Modal: Section,
    ModalBody: Section,
    ModalFooter: Section,
    ModalHeader: Section,
    ModalTitle: Section,
  };
});

vi.mock("@aster/ui", () => ({
  Button: ({
    children,
    disabled,
    onClick,
  }: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button disabled={disabled} type="button" onClick={onClick}>
      {children}
    </button>
  ),
}));

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const TRUST = "common.key_trust_change_confirm";

function unsent_guest(reason: UnsentGuest["reason"]): UnsentGuest {
  return {
    guest: {
      email: "alice@astermail.org",
      display_name: null,
      response: "needs_action",
      is_organizer: false,
    },
    send_id: "send-alice",
    reason,
  };
}

describe("InviteSendDialog", () => {
  let container: HTMLDivElement;
  let root: Root;
  const on_send = vi.fn();
  const on_skip = vi.fn();

  beforeEach(() => {
    mocks.review.mockReset();
    on_send.mockReset();
    on_skip.mockReset();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  async function render(unsent: UnsentGuest[]) {
    await act(async () => {
      root.render(
        <InviteSendDialog
          is_open
          guest_count={1}
          is_sending={false}
          kind="request"
          on_send={on_send}
          on_skip={on_skip}
          unsent={unsent}
        />,
      );
    });
  }

  function buttons(): HTMLButtonElement[] {
    return [...container.querySelectorAll("button")];
  }

  function trust_button(): HTMLButtonElement | undefined {
    return buttons().find((button) => button.textContent === TRUST);
  }

  async function click_trust() {
    await act(async () => {
      trust_button()!.click();
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  }

  it.each([
    "errors.recipient_key_untrusted",
    "errors.recipient_key_unreadable",
  ] as const)("offers the new key for %s", async (reason) => {
    mocks.review.mockResolvedValue("trusted");
    await render([unsent_guest(reason)]);

    expect(container.textContent).toContain(reason);

    await click_trust();

    expect(mocks.review).toHaveBeenCalledWith("alice@astermail.org");
    expect(container.textContent).not.toContain(reason);
    expect(trust_button()).toBeUndefined();
    expect(buttons().every((button) => !button.disabled)).toBe(true);
    expect(on_send).not.toHaveBeenCalled();
  });

  it.each(["declined", "failed"])(
    "keeps the reason and the action when the review is %s",
    async (review) => {
      mocks.review.mockResolvedValue(review);
      await render([unsent_guest("errors.recipient_key_untrusted")]);
      await click_trust();

      expect(container.textContent).toContain("errors.recipient_key_untrusted");
      expect(trust_button()?.disabled).toBe(false);
      expect(on_send).not.toHaveBeenCalled();
    },
  );

  it("holds every action while the review is open", async () => {
    mocks.review.mockReturnValue(new Promise(() => {}));
    await render([unsent_guest("errors.recipient_key_untrusted")]);
    await click_trust();

    expect(buttons().every((button) => button.disabled)).toBe(true);
  });

  it("offers no key for other reasons", async () => {
    await render([unsent_guest("errors.key_trust_check_failed")]);

    expect(container.textContent).toContain("errors.key_trust_check_failed");
    expect(trust_button()).toBeUndefined();
  });
});
