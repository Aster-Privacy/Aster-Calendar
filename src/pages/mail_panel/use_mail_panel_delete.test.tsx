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
import type { DecryptedCalendarEvent } from "@/types/calendar";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send_invitations = vi.hoisted(() => vi.fn());

vi.mock("@/services/calendar/invite_mail", () => ({ send_invitations }));
vi.mock("@/services/api/calendar", () => ({
  delete_event_occurrence: vi.fn(),
  restore_trashed_event: vi.fn(),
  trash_event: async () => ({ data: { success: true } }),
}));
vi.mock("@/lib/i18n/context", () => {
  const t = (key: string) => key;

  return { use_i18n: () => ({ t, language: "en-US" }) };
});
vi.mock("@/contexts/preferences_context", () => ({
  use_preferences: () => ({
    preferences: { calendar_confirm_before_delete: false },
  }),
}));
vi.mock("@/contexts/auth/use_auth_hook", () => ({
  use_auth: () => ({ user: { display_name: "Host" } }),
}));
vi.mock("@/components/toast/action_toast", () => ({
  show_action_toast: vi.fn(),
}));
vi.mock("@/components/toast/simple_toast", () => ({ show_toast: vi.fn() }));
vi.mock("@/components/modals/confirmation_modal", () => ({
  ConfirmationModal: () => null,
}));
vi.mock("@/components/calendar/recurrence_scope_dialog", () => ({
  RecurrenceScopeDialog: () => null,
}));
vi.mock("@/components/ui/modal", () => {
  const Pass = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  );

  return {
    Modal: ({
      is_open,
      children,
    }: {
      is_open: boolean;
      children?: React.ReactNode;
    }) => (is_open ? <div data-testid="dialog">{children}</div> : null),
    ModalBody: Pass,
    ModalFooter: Pass,
    ModalHeader: Pass,
    ModalTitle: Pass,
  };
});

import { use_mail_panel_delete } from "./use_mail_panel_delete";

import {
  set_active_view_zone,
  shift_event_to_view,
} from "@/services/calendar/view_zone";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const HOST = "host@astermail.org";

function guest(email: string) {
  return {
    email,
    display_name: null,
    response: "needs_action" as const,
    is_organizer: false,
  };
}

const one = guest("one@example.com");
const two = guest("two@example.com");

const event: DecryptedCalendarEvent = {
  id: "evt-1",
  calendar_id: "cal-1",
  title: "Planning",
  description: "",
  location: "",
  starts_at: "2026-03-04T09:00:00.000Z",
  ends_at: "2026-03-04T09:30:00.000Z",
  is_all_day: false,
  status: "confirmed",
  attendees: [
    {
      email: HOST,
      display_name: "Host",
      response: "accepted",
      is_organizer: true,
    },
    one,
    two,
  ],
  tags: [],
  reminder_minutes: null,
  color: null,
  availability: "busy",
  visibility: "default",
  event_kind: "default",
  is_completed: false,
  working_location: null,
  conference_url: "",
  guests_can_modify: false,
  guests_can_invite: true,
  guests_can_see_guests: true,
  recurrence: null,
  recurrence_exceptions: [],
  recurrence_master_id: null,
  occurrence_start: null,
  created_at: "2026-03-01T00:00:00.000Z",
  updated_at: "2026-03-01T00:00:00.000Z",
  uid: "uid-1",
  sequence: 2,
  organizer_email: HOST,
};

const options = {
  self_email: HOST,
  sender_options: [],
  on_open_in_calendar: () => {},
  on_deleted: () => {},
  reload: () => {},
};

function Panel({ target = event }: { target?: DecryptedCalendarEvent }) {
  const { request_delete, dialogs } = use_mail_panel_delete(options);

  return (
    <>
      <button
        data-testid="delete"
        onClick={() => request_delete(shift_event_to_view(target))}
      />
      {dialogs}
    </>
  );
}

describe("cancellation notices", () => {
  let container: HTMLDivElement;
  let root: Root;

  const dialog = () => container.querySelector('[data-testid="dialog"]');

  async function press_delete() {
    await act(async () =>
      container
        .querySelector<HTMLButtonElement>('[data-testid="delete"]')
        ?.click(),
    );
  }

  async function press_send() {
    const button = [...container.querySelectorAll("button")].find(
      (entry) => entry.textContent === "calendar.invite_send_action",
    );

    await act(async () => button?.click());
  }

  beforeEach(async () => {
    send_invitations.mockReset();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<Panel />));
    await press_delete();
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    set_active_view_zone(null);
  });

  it("names the unsent guest and retries only that guest", async () => {
    const unsent = [
      {
        guest: two,
        send_id: "send-two",
        reason: "errors.key_trust_check_failed",
      },
    ];

    send_invitations
      .mockResolvedValueOnce({ sent: 1, failed: 1, unsent })
      .mockResolvedValueOnce({ sent: 1, failed: 0 });

    expect(dialog()).not.toBeNull();
    await press_send();

    expect(dialog()?.textContent).toContain("calendar.invite_unsent_guests");
    expect(dialog()?.textContent).toContain("two@example.com");
    expect(dialog()?.textContent).toContain("errors.key_trust_check_failed");
    expect(dialog()?.textContent).not.toContain("one@example.com");

    await press_send();

    expect(send_invitations.mock.calls[1][0]).toMatchObject({
      guests: [two],
      retry_of: unsent,
    });
    expect(dialog()).toBeNull();
  });

  it("stays open when the send throws", async () => {
    send_invitations.mockRejectedValueOnce(new Error("offline"));
    await press_send();

    expect(dialog()).not.toBeNull();
  });

  it("closes after every guest is reached", async () => {
    send_invitations.mockResolvedValueOnce({ sent: 2, failed: 0 });
    await press_send();

    expect(dialog()).toBeNull();
  });

  it.each([
    { is_all_day: false, zone: "Asia/Kolkata" },
    { is_all_day: false, zone: null },
    { is_all_day: true, zone: "Asia/Kolkata" },
  ])("cancels at the saved time for %j", async ({ is_all_day, zone }) => {
    const saved = { ...event, is_all_day };

    set_active_view_zone(zone);
    await act(async () => root.render(<Panel target={saved} />));
    await press_delete();
    send_invitations.mockResolvedValueOnce({ sent: 2, failed: 0 });
    await press_send();

    expect(send_invitations.mock.calls[0][0].event).toMatchObject({
      starts_at: event.starts_at,
      ends_at: event.ends_at,
    });
  });
});
