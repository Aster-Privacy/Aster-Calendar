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
import { describe, expect, it } from "vitest";

import { remaining_invite_prompt } from "./invite_retry";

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
const prompt = { guests: [one, two], sequence: 3 };

describe("remaining_invite_prompt", () => {
  it("closes once every guest is reached", () => {
    expect(remaining_invite_prompt(prompt, { sent: 2, failed: 0 })).toBeNull();
  });

  it("closes when the organizer declines", () => {
    expect(
      remaining_invite_prompt(prompt, { sent: 0, failed: 0, declined: true }),
    ).toBeNull();
  });

  it("keeps only the guests that were not reached", () => {
    const unsent = [{ guest: two, send_id: "send-two" }];

    expect(
      remaining_invite_prompt(prompt, { sent: 1, failed: 1, unsent }),
    ).toEqual({ guests: [two], unsent, sequence: 3 });
  });

  it("stays unchanged when nothing could be sent", () => {
    expect(
      remaining_invite_prompt(prompt, {
        sent: 0,
        failed: 0,
        blocked_by: "errors.key_trust_check_failed",
      }),
    ).toBe(prompt);
  });

  it("lists every guest with the reason when a key has to be reviewed", () => {
    const unsent = [{ guest: two, send_id: "send-two" }];

    expect(
      remaining_invite_prompt(
        { ...prompt, unsent },
        { sent: 0, failed: 0, blocked_by: "errors.recipient_key_untrusted" },
      ),
    ).toEqual({
      ...prompt,
      unsent: [
        {
          guest: one,
          send_id: expect.any(String),
          reason: "errors.recipient_key_untrusted",
        },
        {
          guest: two,
          send_id: "send-two",
          reason: "errors.recipient_key_untrusted",
        },
      ],
    });
  });
});
