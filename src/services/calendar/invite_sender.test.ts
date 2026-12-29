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
import type { SenderOption } from "@/hooks/use_sender_aliases";

import { afterEach, describe, expect, it } from "vitest";

import {
  invite_sender_options,
  reply_identity,
  resolve_invite_sender,
} from "@/services/calendar/invite_sender";
import {
  clear_own_addresses,
  is_own_address,
  own_address_among,
  set_own_addresses,
} from "@/services/calendar/own_addresses";

const options: SenderOption[] = [
  {
    id: "primary",
    email: "me@astermail.org",
    type: "primary",
    is_enabled: true,
  },
  {
    id: "alias-1",
    email: "work@astermail.org",
    type: "alias",
    is_enabled: true,
    address_hash: "hash-work",
    display_name: "Work",
  },
  {
    id: "alias-2",
    email: "old@astermail.org",
    type: "alias",
    is_enabled: false,
    address_hash: "hash-old",
  },
];

afterEach(() => {
  clear_own_addresses();
});

describe("invite_sender_options", () => {
  it("keeps enabled primary, alias, and domain addresses", () => {
    expect(invite_sender_options(options).map((o) => o.email)).toEqual([
      "me@astermail.org",
      "work@astermail.org",
    ]);
  });
});

describe("resolve_invite_sender", () => {
  it("uses the primary address when nothing is requested", () => {
    const result = resolve_invite_sender({ options, requested: "" });

    expect(result.option?.email).toBe("me@astermail.org");
    expect(result.issue).toBeNull();
  });

  it("uses the requested alias", () => {
    const result = resolve_invite_sender({
      options,
      requested: "Work@astermail.org",
    });

    expect(result.option?.email).toBe("work@astermail.org");
    expect(result.issue).toBeNull();
  });

  it("falls back to the primary address for a disabled alias", () => {
    const result = resolve_invite_sender({
      options,
      requested: "old@astermail.org",
    });

    expect(result.option?.email).toBe("me@astermail.org");
    expect(result.issue).toBe("unavailable");
  });

  it("reports an unverified domain", () => {
    const result = resolve_invite_sender({
      options,
      requested: "team@pending.example",
      pending_domain_names: ["pending.example"],
    });

    expect(result.option?.email).toBe("me@astermail.org");
    expect(result.issue).toBe("unverified_domain");
  });

  it("does not report an issue while addresses are loading", () => {
    const result = resolve_invite_sender({
      options,
      requested: "work2@astermail.org",
      loading: true,
    });

    expect(result.issue).toBeNull();
  });
});

describe("own addresses", () => {
  it("treats aliases and catch-all domains as the user", () => {
    set_own_addresses(["work@astermail.org"], ["mydomain.example"]);

    expect(is_own_address("WORK@astermail.org", "me@astermail.org")).toBe(true);
    expect(is_own_address("any@mydomain.example", "me@astermail.org")).toBe(
      true,
    );
    expect(is_own_address("friend@example.com", "me@astermail.org")).toBe(
      false,
    );
    expect(
      own_address_among(
        ["friend@example.com", "work@astermail.org"],
        "me@astermail.org",
      ),
    ).toBe("work@astermail.org");
  });
});

describe("reply_identity", () => {
  it("replies from the alias the invitation reached", () => {
    set_own_addresses(["work@astermail.org"]);

    const identity = reply_identity(
      options,
      ["friend@example.com", "work@astermail.org"],
      "me@astermail.org",
      "Me",
    );

    expect(identity.resolved).toBe(true);
    expect(identity.attendee_email).toBe("work@astermail.org");
    expect(identity.reply_email).toBe("work@astermail.org");
    expect(identity.sender).toEqual({
      email: "work@astermail.org",
      address_hash: "hash-work",
    });
  });

  it("replies from the primary address when only it was invited", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com", "me@astermail.org"],
      "me@astermail.org",
      "Me",
    );

    expect(identity.resolved).toBe(true);
    expect(identity.reply_email).toBe("me@astermail.org");
    expect(identity.sender).toBeNull();
  });

  it("never falls back to the primary address for a disabled alias", () => {
    set_own_addresses(["old@astermail.org"]);

    const identity = reply_identity(
      options,
      ["old@astermail.org"],
      "me@astermail.org",
      "Me",
    );

    expect(identity.resolved).toBe(false);
    expect(identity.attendee_email).toBe("old@astermail.org");
    expect(identity.reply_email).toBe("");
    expect(identity.sender).toBeNull();
  });

  it("does not reply from the primary address when no own address was invited", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com", "list@example.com"],
      "me@astermail.org",
      "Me",
    );

    expect(identity.resolved).toBe(false);
    expect(identity.reply_email).toBe("");
  });

  it("uses the alias the mail was delivered to when the guest list names no own address", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com"],
      "me@astermail.org",
      "Me",
      { routing_token: "hash-work" },
    );

    expect(identity.resolved).toBe(true);
    expect(identity.reply_email).toBe("work@astermail.org");
    expect(identity.attendee_email).toBe("work@astermail.org");
  });

  it("prefers the delivered alias over a primary address named by the sender", () => {
    const identity = reply_identity(
      options,
      ["me@astermail.org"],
      "me@astermail.org",
      "Me",
      { recipients: ["me@astermail.org"], routing_token: "hash-work" },
    );

    expect(identity.resolved).toBe(true);
    expect(identity.reply_email).toBe("work@astermail.org");
  });

  it("blocks a reply when the mail reached a disabled alias", () => {
    const identity = reply_identity(
      options,
      ["me@astermail.org"],
      "me@astermail.org",
      "Me",
      { recipients: ["me@astermail.org"], routing_token: "hash-old" },
    );

    expect(identity.resolved).toBe(false);
  });

  it("uses an own address from the To and Cc lines", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com"],
      "me@astermail.org",
      "Me",
      { recipients: ["friend@example.com", "Work@astermail.org"] },
    );

    expect(identity.resolved).toBe(true);
    expect(identity.reply_email).toBe("work@astermail.org");
  });

  it("asks when more than one own address could reply", () => {
    const identity = reply_identity(
      options,
      ["work@astermail.org"],
      "me@astermail.org",
      "Me",
      { recipients: ["me@astermail.org"] },
    );

    expect(identity.resolved).toBe(false);
  });

  it("uses the address the user chose", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com"],
      "me@astermail.org",
      "Me",
      { chosen: "work@astermail.org" },
    );

    expect(identity.resolved).toBe(true);
    expect(identity.reply_email).toBe("work@astermail.org");
    expect(identity.display_name).toBe("Work");
  });

  it("ignores a chosen address the user cannot send from", () => {
    const identity = reply_identity(
      options,
      ["friend@example.com"],
      "me@astermail.org",
      "Me",
      { chosen: "stranger@astermail.org" },
    );

    expect(identity.resolved).toBe(false);
  });
});

describe("alias without a display name", () => {
  const nameless = options.map((option) =>
    option.type === "primary" ? option : { ...option, display_name: undefined },
  );

  it("does not borrow the account name on a chosen reply address", () => {
    const identity = reply_identity(
      nameless,
      ["friend@example.com"],
      "me@astermail.org",
      "Me",
      { chosen: "work@astermail.org" },
    );

    expect(identity.reply_email).toBe("work@astermail.org");
    expect(identity.display_name).toBeNull();
  });

  it("does not borrow the account name on an invited alias", () => {
    const identity = reply_identity(
      nameless,
      ["work@astermail.org"],
      "me@astermail.org",
      "Me",
    );

    expect(identity.reply_email).toBe("work@astermail.org");
    expect(identity.display_name).toBeNull();
  });
});
