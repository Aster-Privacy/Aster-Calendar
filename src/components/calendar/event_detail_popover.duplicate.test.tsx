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

import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

vi.mock("@/components/ui/profile_avatar", () => ({
  ProfileAvatar: () => <span />,
}));

vi.mock("@/contexts/external_link_context", () => ({
  use_external_link: () => ({ handle_external_link: vi.fn() }),
}));

vi.mock("@/hooks/use_synthetic_calendar_display", () => ({
  use_synthetic_calendar_display: () => ({
    birthdays_color: "#d81b60",
    birthdays_name: "Birthdays",
    birthdays_removed: false,
    holidays_color: "#0b8043",
  }),
}));

const { EventDetailPopover } =
  await import("@/components/calendar/event_detail_popover");

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLDivElement | null = null;

const EVENT = {
  id: "evt",
  calendar_id: "cal",
  title: "Planning",
  description: "",
  location: "",
  starts_at: "2026-12-14T14:30:00.000Z",
  ends_at: "2026-12-14T15:30:00.000Z",
  is_all_day: false,
  status: "confirmed",
  attendees: [],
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
  guests_can_invite: false,
  guests_can_see_guests: true,
  recurrence: null,
  recurrence_exceptions: [],
  recurrence_master_id: null,
  occurrence_start: null,
  organizer_email: null,
  created_at: "2026-11-01T00:00:00.000Z",
  updated_at: "2026-11-01T00:00:00.000Z",
} as unknown as DecryptedCalendarEvent;

function render_popover(props: {
  on_duplicate?: (event: DecryptedCalendarEvent) => void;
  read_only?: boolean;
}): HTMLButtonElement | null {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() =>
    root!.render(
      <EventDetailPopover
        calendar={undefined}
        date_format="MM/DD/YYYY"
        event={EVENT}
        language="en"
        on_delete_request={() => {}}
        on_dismiss={() => {}}
        on_duplicate={props.on_duplicate}
        on_edit={() => {}}
        read_only={props.read_only}
        t={((key: string) => key) as never}
        time_format="24h"
      />,
    ),
  );

  return document.querySelector<HTMLButtonElement>(
    "[data-testid=event-detail-duplicate]",
  );
}

afterEach(() => {
  if (root) act(() => root!.unmount());
  root = null;
  container?.remove();
  container = null;
});

describe("EventDetailPopover duplicate action", () => {
  it("sits next to edit and delete and hands the event to the editor", () => {
    const on_duplicate = vi.fn();
    const button = render_popover({ on_duplicate });

    expect(button).not.toBeNull();
    expect(button!.getAttribute("aria-label")).toBe("calendar.menu_duplicate");
    act(() => button!.click());
    expect(on_duplicate).toHaveBeenCalledWith(EVENT);
  });

  it("is hidden in a read-only view", () => {
    expect(
      render_popover({ on_duplicate: vi.fn(), read_only: true }),
    ).toBeNull();
  });

  it("is hidden when no duplicate handler is wired", () => {
    expect(render_popover({})).toBeNull();
  });
});
