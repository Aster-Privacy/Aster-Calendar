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
import type { EncryptedVault } from "@/services/crypto/key_manager_core";

import { api_client } from "@/services/api/client";
import { is_internal_email } from "@/services/api/keys";
import { account_data_write_key } from "@/services/crypto/account_data_writer";
import { HASH_ALG } from "@/services/crypto/constants";
import { with_identity_key } from "@/services/crypto/identity_key_required";
import { get_vault_from_memory } from "@/services/crypto/memory_key_store";
import { resolve_current_user } from "@/services/current_identity";
import {
  classify_recipients,
  is_internal_recipient,
} from "@/services/recipient_classification";
import { encrypt_with_private_bcc } from "@/services/send_private_bcc";
import { build_subject_bundle } from "@/utils/email_crypto";

const SCHEDULED_KEY_CONTEXT = "astermail-scheduled-v1";
const NONCE_LENGTH = 12;

export interface EmailReminderMessage {
  key: string;
  subject: string;
  body: string;
  scheduled_at: string;
}

export interface CreatedEmailReminder {
  id: string;
  fire_at: number;
}

interface CreateScheduledApiResponse {
  id: string;
  scheduled_at: string;
}

function to_base64(bytes: Uint8Array): string {
  let binary = "";

  for (let index = 0; index < bytes.length; index++) {
    binary += String.fromCharCode(bytes[index]);
  }

  return btoa(binary);
}

async function derive_scheduled_key(vault: EncryptedVault): Promise<CryptoKey> {
  const material = new TextEncoder().encode(
    (with_identity_key(vault).identity_key ?? "") + SCHEDULED_KEY_CONTEXT,
  );

  try {
    const hash = await crypto.subtle.digest(HASH_ALG, material);

    return crypto.subtle.importKey(
      "raw",
      hash,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  } finally {
    material.fill(0);
  }
}

async function scheduled_key(vault: EncryptedVault): Promise<CryptoKey> {
  return (
    (await account_data_write_key(SCHEDULED_KEY_CONTEXT)) ??
    derive_scheduled_key(vault)
  );
}

async function seal(
  key: CryptoKey,
  value: unknown,
): Promise<{ ciphertext: string; nonce: string }> {
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_LENGTH));
  const plaintext = new TextEncoder().encode(JSON.stringify(value));

  try {
    const sealed = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: nonce },
      key,
      plaintext,
    );

    return {
      ciphertext: to_base64(new Uint8Array(sealed)),
      nonce: to_base64(nonce),
    };
  } finally {
    plaintext.fill(0);
  }
}

export async function schedule_email_reminder(
  message: EmailReminderMessage,
): Promise<CreatedEmailReminder | null> {
  const vault = get_vault_from_memory();
  const user = await resolve_current_user();
  const address = user?.email?.trim();

  if (!vault || !address) {
    return null;
  }

  const display_name = user?.display_name?.trim() || "";
  const key = await scheduled_key(vault);
  const envelope = await seal(key, {
    to_recipients: [address],
    cc_recipients: [],
    bcc_recipients: [],
    subject: message.subject,
    body: message.body,
    scheduled_at: message.scheduled_at,
    from: { name: display_name, email: address },
  });
  const recipients = await seal(key, [address]);

  await classify_recipients([address]);

  const sealed = await encrypt_with_private_bcc(
    build_subject_bundle(message.subject, message.body),
    { to: [address], cc: [], bcc: [] },
    address,
  );
  const internal_encrypted_body = sealed.is_encrypted
    ? sealed.encrypted_body
    : sealed.internal_encrypted_body;

  if (!internal_encrypted_body) {
    return null;
  }

  const response = await api_client.post<CreateScheduledApiResponse>(
    "/mail/v1/scheduled",
    {
      encrypted_envelope: envelope.ciphertext,
      envelope_nonce: envelope.nonce,
      encrypted_recipients: recipients.ciphertext,
      recipients_nonce: recipients.nonce,
      recipient_count: 1,
      scheduled_at: message.scheduled_at,
      is_external: false,
      calendar_reminder_key: message.key,
      delivery: {
        to: [address],
        cc: [],
        bcc: [],
        sender_email: address,
        ...(display_name ? { sender_display_name: display_name } : {}),
        internal_encrypted_body,
        recipient_bodies: {},
        hosted_recipients:
          is_internal_recipient(address) && !is_internal_email(address)
            ? [address]
            : [],
      },
    },
  );

  if (response.error || !response.data?.id) {
    return null;
  }

  const fire_at = new Date(response.data.scheduled_at).getTime();

  return {
    id: response.data.id,
    fire_at: Number.isFinite(fire_at)
      ? fire_at
      : new Date(message.scheduled_at).getTime(),
  };
}

export async function cancel_email_reminder(id: string): Promise<boolean> {
  const response = await api_client.delete<{ success: boolean }>(
    `/mail/v1/scheduled/${encodeURIComponent(id)}`,
  );

  if (!response.error) {
    return true;
  }

  return response.code === "NOT_FOUND" || response.code === "CONFLICT";
}
