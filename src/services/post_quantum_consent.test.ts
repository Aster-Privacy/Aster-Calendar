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
import { beforeEach, describe, expect, it, vi } from "vitest";

const check_post_quantum_status = vi.fn();

vi.mock("@/services/send_queue_encryption", () => ({
  check_post_quantum_status: (...args: unknown[]) =>
    check_post_quantum_status(...args),
}));

const has_unopenable_saved_key = vi.fn();

vi.mock("@/services/crypto/ratchet_identity_pin", () => ({
  has_unopenable_saved_key: (...args: unknown[]) =>
    has_unopenable_saved_key(...args),
}));

const {
  ensure_post_quantum_consent,
  find_blocked_recipients,
  set_post_quantum_prompt_handler,
} = await import("@/services/post_quantum_consent");

const SENDER = "host@astermail.org";

function coverage(
  overrides: Partial<{
    missing: string[];
    downgraded: string[];
    untrusted: string[];
  }> = {},
) {
  return { missing: [], downgraded: [], untrusted: [], ...overrides };
}

beforeEach(() => {
  check_post_quantum_status.mockReset();
  check_post_quantum_status.mockResolvedValue(coverage());
  has_unopenable_saved_key.mockReset();
  has_unopenable_saved_key.mockResolvedValue(false);
  set_post_quantum_prompt_handler(null);
});

describe("ensure_post_quantum_consent", () => {
  it("proceeds without a prompt when every recipient supports it", async () => {
    const handler = vi.fn();

    set_post_quantum_prompt_handler(handler);

    expect(
      await ensure_post_quantum_consent(["a@astermail.org"], SENDER),
    ).toEqual({ proceed: true, allow_non_post_quantum: false });
    expect(check_post_quantum_status).toHaveBeenCalledWith(
      ["a@astermail.org"],
      SENDER,
    );
    expect(handler).not.toHaveBeenCalled();
  });

  it("passes downgraded recipients to the prompt and honors its answer", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({
        missing: ["a@astermail.org"],
        downgraded: ["a@astermail.org"],
      }),
    );
    const handler = vi.fn().mockResolvedValue(true);

    set_post_quantum_prompt_handler(handler);

    expect(
      await ensure_post_quantum_consent(["a@astermail.org"], SENDER),
    ).toEqual({
      proceed: true,
      allow_non_post_quantum: true,
      confirmed: ["a@astermail.org"],
    });
    expect(handler).toHaveBeenCalledWith(
      ["a@astermail.org"],
      ["a@astermail.org"],
    );

    handler.mockResolvedValue(false);

    expect(
      await ensure_post_quantum_consent(["a@astermail.org"], SENDER),
    ).toEqual({ proceed: false, allow_non_post_quantum: false });
  });

  it("never downgrades when no prompt is registered", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: ["a@astermail.org"] }),
    );

    expect(
      await ensure_post_quantum_consent(["a@astermail.org"], SENDER),
    ).toEqual({ proceed: false, allow_non_post_quantum: false });
  });

  it("blocks untrusted keys and failed trust checks", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ untrusted: ["a@astermail.org"] }),
    );

    expect(
      (await ensure_post_quantum_consent(["a@astermail.org"], SENDER))
        .blocked_by,
    ).toBe("errors.recipient_key_untrusted");

    check_post_quantum_status.mockRejectedValue(new Error("offline"));

    expect(
      (await ensure_post_quantum_consent(["a@astermail.org"], SENDER))
        .blocked_by,
    ).toBe("errors.key_trust_check_failed");
  });

  it("blocks a saved key that cannot be opened with its own reason", async () => {
    has_unopenable_saved_key.mockResolvedValue(true);

    expect(
      await ensure_post_quantum_consent(["a@astermail.org"], SENDER),
    ).toEqual({
      proceed: false,
      allow_non_post_quantum: false,
      blocked_by: "errors.recipient_key_unreadable",
    });
    expect(await find_blocked_recipients(["a@astermail.org"], SENDER)).toEqual(
      new Map([["a@astermail.org", "errors.recipient_key_unreadable"]]),
    );
  });
});

describe("find_blocked_recipients", () => {
  it("names only the recipients that cannot be reached", async () => {
    check_post_quantum_status.mockImplementation(async ([email]: string[]) => {
      if (email === "b@astermail.org") {
        return coverage({ untrusted: [email] });
      }
      if (email === "c@astermail.org") throw new Error("offline");

      return coverage({ missing: [email] });
    });

    expect([
      ...(await find_blocked_recipients(
        ["a@astermail.org", "b@astermail.org", "c@astermail.org"],
        SENDER,
      )),
    ]).toEqual([
      ["b@astermail.org", "errors.recipient_key_untrusted"],
      ["c@astermail.org", "errors.key_trust_check_failed"],
    ]);
  });
});
