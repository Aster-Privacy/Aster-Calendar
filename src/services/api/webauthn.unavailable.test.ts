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
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  perform_webauthn_assertion,
  WEBAUTHN_PROMPT_DISMISSED,
  WEBAUTHN_UNAVAILABLE,
} from "./webauthn";

const options = {
  challenge: "Yw",
  challenge_token: "ct",
  rpId: "app.astermail.org",
  allowCredentials: [],
  timeout: 60000,
  userVerification: "preferred",
};

function stub_get(error: Error | null) {
  vi.stubGlobal("navigator", {
    credentials: {
      get: vi.fn().mockRejectedValue(error),
    },
  });
}

describe("perform_webauthn_assertion failures", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["NotSupportedError", "SecurityError", "InvalidStateError"])(
    "reports %s as unavailable so another method can be offered",
    async (name) => {
      const error = new Error("x");

      error.name = name;
      stub_get(error);

      const result = await perform_webauthn_assertion(options, "p", true);

      expect(result.data).toBeUndefined();
      expect(result.server_code).toBe(WEBAUTHN_UNAVAILABLE);
    },
  );

  it("reports a missing credentials api as unavailable", async () => {
    vi.stubGlobal("navigator", {});

    const result = await perform_webauthn_assertion(options, "p", true);

    expect(result.server_code).toBe(WEBAUTHN_UNAVAILABLE);
  });

  it("keeps a dismissed prompt separate from unavailable", async () => {
    const error = new Error("x");

    error.name = "NotAllowedError";
    stub_get(error);

    const result = await perform_webauthn_assertion(options, "p", true);

    expect(result.server_code).toBe(WEBAUTHN_PROMPT_DISMISSED);
  });
});
