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
import { has_unopenable_saved_key } from "./crypto/ratchet_identity_pin";
import { check_post_quantum_status } from "./send_queue_encryption";

export type PostQuantumPromptHandler = (
  recipients: string[],
  downgraded: string[],
) => Promise<boolean>;

export type PostQuantumConsentBlock =
  | "errors.recipient_key_untrusted"
  | "errors.recipient_key_unreadable"
  | "errors.key_trust_check_failed";

export interface PostQuantumConsent {
  proceed: boolean;
  allow_non_post_quantum: boolean;
  blocked_by?: PostQuantumConsentBlock;
  confirmed?: string[];
}

let prompt_handler: PostQuantumPromptHandler | null = null;

export function set_post_quantum_prompt_handler(
  handler: PostQuantumPromptHandler | null,
): void {
  prompt_handler = handler;
}

export async function request_post_quantum_send_confirmation(
  recipients: string[],
  downgraded: string[] = [],
): Promise<boolean> {
  if (!prompt_handler) return false;

  return prompt_handler(recipients, downgraded);
}

function blocked(block: PostQuantumConsentBlock): PostQuantumConsent {
  return { proceed: false, allow_non_post_quantum: false, blocked_by: block };
}

export async function find_blocked_recipients(
  recipients: readonly string[],
  sender_email?: string,
): Promise<Map<string, PostQuantumConsentBlock>> {
  const blocked_recipients = new Map<string, PostQuantumConsentBlock>();

  for (const recipient of recipients) {
    if (await has_unopenable_saved_key(recipient)) {
      blocked_recipients.set(recipient, "errors.recipient_key_unreadable");
      continue;
    }

    try {
      const coverage = await check_post_quantum_status(
        [recipient],
        sender_email,
      );

      if (coverage.untrusted.length > 0) {
        blocked_recipients.set(recipient, "errors.recipient_key_untrusted");
      }
    } catch {
      blocked_recipients.set(recipient, "errors.key_trust_check_failed");
    }
  }

  return blocked_recipients;
}

export async function ensure_post_quantum_consent(
  recipients: string[],
  sender_email?: string,
): Promise<PostQuantumConsent> {
  for (const recipient of recipients) {
    if (await has_unopenable_saved_key(recipient)) {
      return blocked("errors.recipient_key_unreadable");
    }
  }

  let missing: string[];
  let downgraded: string[];

  try {
    const coverage = await check_post_quantum_status(recipients, sender_email);

    if (coverage.untrusted.length > 0) {
      return blocked("errors.recipient_key_untrusted");
    }

    missing = coverage.missing;
    downgraded = coverage.downgraded;
  } catch {
    return blocked("errors.key_trust_check_failed");
  }

  if (missing.length === 0) {
    return { proceed: true, allow_non_post_quantum: false };
  }

  const allowed = await request_post_quantum_send_confirmation(
    missing,
    downgraded,
  );

  return allowed
    ? { proceed: true, allow_non_post_quantum: true, confirmed: missing }
    : { proceed: false, allow_non_post_quantum: false };
}
