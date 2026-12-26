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

import { address_owner_binding_text } from "./address_entry_owner_binding";

const ADDRESS = "shop@astermail.org";

function b64(byte: number, length: number): string {
  return btoa(String.fromCharCode(...new Uint8Array(length).fill(byte)));
}

const ENTRY_KEYS = {
  kem_identity_key: b64(1, 65),
  signed_prekey: b64(2, 65),
  pq_kem_public_key: b64(3, 16),
};

describe("address owner binding text", () => {
  it("equals the text Aster Mail signs for the same entry", () => {
    expect(address_owner_binding_text(ADDRESS, ENTRY_KEYS)).toBe(
      "aster/ratchet/address-owner/v1\n5187a47eedf576834adfba9a5441753d39207c6cf23222be15c2eeefa24a1d1e",
    );
    expect(
      address_owner_binding_text(ADDRESS, {
        ...ENTRY_KEYS,
        pq_kem_public_key: null,
      }),
    ).toBe(
      "aster/ratchet/address-owner/v1\n048d60390195f76f3bc11fe5329908c6ad27da7e226756f9beeef2181cb152b6",
    );
  });
});
