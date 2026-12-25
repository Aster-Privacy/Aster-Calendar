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
import { get_current_account_id } from "./account_manager";
import {
  accept_external_route,
  has_open_route,
} from "./crypto/hosted_contact_route";
import {
  classify_recipients,
  held_recipients,
  normalize_recipient_address,
} from "./recipient_classification";

import { ignore_error } from "@/lib/ignore_error";

export interface RouteSettlement {
  settled: boolean;
  release: () => Promise<void>;
}

export type RecipientRoutePromptHandler = (
  recipients: string[],
) => Promise<boolean>;

let prompt_handler: RecipientRoutePromptHandler | null = null;

export function set_recipient_route_prompt_handler(
  handler: RecipientRoutePromptHandler | null,
): void {
  prompt_handler = handler;
}

export function can_ask_about_routes(): boolean {
  return prompt_handler !== null;
}

function without_approvals(settled: boolean): RouteSettlement {
  return { settled, release: async () => undefined };
}

function recipients_to_confirm(recipients: readonly string[]): string[] {
  const in_use = recipients
    .map(normalize_recipient_address)
    .filter(has_open_route);

  return [...new Set([...held_recipients(recipients), ...in_use])];
}

function approve_routes(
  addresses: readonly string[],
  account_id: string | null,
): () => Promise<void> {
  const withdrawals = addresses.map((address) =>
    accept_external_route(address, account_id),
  );
  let released = false;

  return async () => {
    if (released) return;
    released = true;
    for (const withdraw of withdrawals) withdraw();

    try {
      await classify_recipients(addresses);
    } catch (caught) {
      ignore_error("services/recipient_route_consent:release", caught);
    }
  };
}

export async function settle_recipient_routes(
  recipients: readonly string[],
): Promise<RouteSettlement> {
  const account_id = await get_current_account_id();

  await classify_recipients(recipients);

  const to_confirm = recipients_to_confirm(recipients);

  if (to_confirm.length === 0) return without_approvals(true);
  if (!prompt_handler || !(await prompt_handler(to_confirm))) {
    return without_approvals(false);
  }
  if ((await get_current_account_id()) !== account_id) {
    return without_approvals(false);
  }

  const release = approve_routes(to_confirm, account_id);

  try {
    await classify_recipients(recipients);
  } catch (caught) {
    await release();
    throw caught;
  }

  if (held_recipients(recipients).length > 0) {
    await release();

    return without_approvals(false);
  }

  return { settled: true, release };
}
