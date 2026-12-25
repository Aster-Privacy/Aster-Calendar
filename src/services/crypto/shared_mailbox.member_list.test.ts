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
import type { SharedMailboxGrantInfo } from "@/services/api/shared_mailboxes";
import type { FamilyMemberInfo } from "@/services/api/family";

import { describe, expect, it } from "vitest";

import {
  plan_rotation_grantees,
  same_grantees,
} from "@/services/crypto/shared_mailbox";

function member(
  user_id: string,
  username: string,
  status: FamilyMemberInfo["status"] = "active",
): FamilyMemberInfo {
  return {
    user_id,
    username,
    email_domain: "astermail.org",
    role: user_id === "owner" ? "owner" : "member",
    allocated_storage_bytes: 0,
    storage_used_bytes: 0,
    status,
    joined_at: "2026-01-01T00:00:00Z",
  };
}

function grant(
  member_user_id: string,
  username: string | null,
  email_domain: string | null = "astermail.org",
): SharedMailboxGrantInfo {
  return {
    member_user_id,
    username,
    email_domain,
    credential_epoch: 1,
    created_at: "2026-01-01T00:00:00Z",
  };
}

describe("same_grantees", () => {
  const alice = {
    member_user_id: "alice-id",
    username: "alice",
    email: "alice@astermail.org",
  };
  const bob = {
    member_user_id: "bob-id",
    username: "bob",
    email: "bob@astermail.org",
  };

  it("matches the same people in any order", () => {
    expect(same_grantees([bob, alice], [alice, bob])).toBe(true);
  });

  it("differs when someone is added, missing, or replaced", () => {
    expect(same_grantees([alice, bob], [alice])).toBe(false);
    expect(same_grantees([alice], [alice, bob])).toBe(false);
    expect(same_grantees([bob], [alice])).toBe(false);
  });

  it("differs when an address changed", () => {
    expect(
      same_grantees([{ ...alice, email: "alicia@astermail.org" }], [alice]),
    ).toBe(false);
  });
});

describe("plan_rotation_grantees", () => {
  const members = [
    member("owner", "alice"),
    member("bob-id", "bob"),
    member("gone-id", "gone", "grace"),
  ];

  it("re-seals to the active members that hold access", () => {
    expect(
      plan_rotation_grantees(
        [grant("owner", "alice"), grant("bob-id", "bob")],
        members,
      ),
    ).toEqual([
      {
        member_user_id: "owner",
        username: "alice",
        email: "alice@astermail.org",
      },
      { member_user_id: "bob-id", username: "bob", email: "bob@astermail.org" },
    ]);
  });

  it("uses the member list when a grant has no address", () => {
    expect(plan_rotation_grantees([grant("bob-id", null, null)], members)).toEqual(
      [{ member_user_id: "bob-id", username: "bob", email: "bob@astermail.org" }],
    );
  });

  it("lists each grantee once", () => {
    expect(
      plan_rotation_grantees(
        [grant("bob-id", "bob"), grant("bob-id", "bob")],
        members,
      ),
    ).toHaveLength(1);
  });

  it("stops on an entry that is not a family member", () => {
    expect(
      plan_rotation_grantees(
        [grant("owner", "alice"), grant("carol-id", "carol")],
        members,
      ),
    ).toBeNull();
  });

  it("stops on a member who has left the family", () => {
    expect(
      plan_rotation_grantees([grant("gone-id", "gone")], members),
    ).toBeNull();
  });

  it("stops when an entry's address differs from the member's", () => {
    expect(
      plan_rotation_grantees([grant("bob-id", "robert")], members),
    ).toBeNull();
  });

  it("matches a dotted display name with a dotless entry", () => {
    expect(
      plan_rotation_grantees(
        [grant("john-id", "johndoe")],
        [member("john-id", "john.doe")],
      ),
    ).toEqual([
      {
        member_user_id: "john-id",
        username: "john.doe",
        email: "john.doe@astermail.org",
      },
    ]);
  });

  it("matches an owner with a dotted display name", () => {
    expect(
      plan_rotation_grantees(
        [grant("owner", "aliceray"), grant("bob-id", "bob")],
        [member("owner", "alice.ray"), member("bob-id", "bob")],
      )?.map((grantee) => grantee.email),
    ).toEqual(["alice.ray@astermail.org", "bob@astermail.org"]);
  });

  it("stops when a dotted name differs by more than dots", () => {
    expect(
      plan_rotation_grantees(
        [grant("john-id", "johndoes")],
        [member("john-id", "john.doe")],
      ),
    ).toBeNull();
  });

  it("stops when the names match on different domains", () => {
    expect(
      plan_rotation_grantees(
        [grant("john-id", "johndoe", "aster.cx")],
        [member("john-id", "john.doe")],
      ),
    ).toBeNull();
  });

  it("keeps dots significant on other domains", () => {
    expect(
      plan_rotation_grantees(
        [grant("john-id", "johndoe", "example.com")],
        [{ ...member("john-id", "john.doe"), email_domain: "example.com" }],
      ),
    ).toBeNull();
  });
});
