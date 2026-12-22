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
import { describe, expect, it, vi } from "vitest";

import {
  renew_sibling_session,
  type HandoffConsumerDeps,
} from "./session_handoff_client";
import {
  CALENDAR_WEB_ORIGIN,
  build_handoff_message,
} from "./session_handoff_protocol";

const USER_ID = "0b6f1c2e-4a3d-4c8e-9f10-2a3b4c5d6e7f";
const TOKEN = "aGVhZGVy.b2xk.c2ln";

function deps_with(
  open_channel: HandoffConsumerDeps["open_channel"],
): HandoffConsumerDeps {
  return {
    origin: CALENDAR_WEB_ORIGIN,
    has_session_cookie: () => false,
    verify_server_session: async () => USER_ID,
    has_local_lock: () => false,
    open_channel,
  };
}

function channel_answering(reply: unknown) {
  return vi.fn(async () => ({
    send: vi.fn(),
    next: vi.fn(async () => reply),
    close: vi.fn(),
  }));
}

describe("renewing a session through the other app", () => {
  it("rejects when the other app cannot be opened", async () => {
    await expect(
      renew_sibling_session(
        deps_with(async () => null),
        USER_ID,
        TOKEN,
      ),
    ).rejects.toThrow();
  });

  it("rejects when the other app does not answer in time", async () => {
    await expect(
      renew_sibling_session(deps_with(channel_answering(null)), USER_ID, TOKEN),
    ).rejects.toThrow();
  });

  it("returns nothing when the other app refuses", async () => {
    await expect(
      renew_sibling_session(
        deps_with(
          channel_answering(build_handoff_message({ type: "unavailable" })),
        ),
        USER_ID,
        TOKEN,
      ),
    ).resolves.toBeNull();
  });

  it("returns nothing for an account locked on this device", async () => {
    const open_channel = channel_answering(null);

    await expect(
      renew_sibling_session(
        { ...deps_with(open_channel), has_local_lock: () => true },
        USER_ID,
        TOKEN,
      ),
    ).resolves.toBeNull();
    expect(open_channel).not.toHaveBeenCalled();
  });
});
