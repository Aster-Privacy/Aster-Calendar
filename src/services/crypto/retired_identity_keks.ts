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
import { array_to_base64, base64_to_array } from "./base64";

const RETIRED_KEK_VALUES: ReadonlySet<string> = new Set([
  "WKk77GlgzyLDRiwNmKtEtEX85tjGtdOENdEryQSIXqw=",
  "RdcZrFMkuGA18Xnixs3NGtIuqB3H9iP3ioHwBXNEJJs=",
  "4sDP//h1X8SaDfMlfF3ZpA1aonHUNtIXpI5RXIdKGBw=",
  "nKFw/cc8jPGQaMw6rj85yNnX+LxmWaAV+Vm9gcYuwZE=",
  "7AMZVzydzg6MOJs2uHeNCG/2DYtCmHgFsrTdnXHfWOY=",
  "p5wYaTDKBk/9JqOzqdOKL4c0JJF9CiKwLCqNNFvN7gQ=",
  "mzHu9Qo54Q0jcJSLU5G2ihnnXA4TrP8FgErleac37PM=",
  "ITVDUH5sosbb5Jpb06xCrKm74LPEPTUptD2WP7Zza5E=",
  "lwYfbjiSeOYhWhwA/gi0CS8BFd8S2WHtZqq9GHWyq+A=",
  "XmAESBldKQHaU5WwCnfecxN4FfwA4HN+o0jUxirZfKg=",
  "GNbUVg+Tah//5+O3y8zjDBgwM0SfByzozJ/wMJpQikk=",
]);

function canonical_kek(value: string): string | null {
  try {
    return array_to_base64(base64_to_array(value));
  } catch {
    return null;
  }
}

export function is_retired_kek(value: string): boolean {
  if (RETIRED_KEK_VALUES.has(value)) return true;

  const canonical = canonical_kek(value);

  return canonical !== null && RETIRED_KEK_VALUES.has(canonical);
}

export function all_retired_kek_values(): string[] {
  return [...RETIRED_KEK_VALUES];
}
