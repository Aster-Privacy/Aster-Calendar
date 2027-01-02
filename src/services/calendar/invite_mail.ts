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
import type { Attachment } from "@/types/attachment";
import type { TranslationKey } from "@/lib/i18n/types";
import { discover_external_keys_batch } from "@/services/api/keys";
import { api_client } from "@/services/api/client";
import {
  get_cached_preferences,
  get_preferences,
  type UserPreferences,
} from "@/services/api/preferences";
import { get_vault_from_memory } from "@/services/crypto/memory_key_store";
import {
  has_unopenable_saved_key,
  is_recipient_flagged_untrusted,
} from "@/services/crypto/ratchet_identity_pin";
import { pinned_guest_key } from "@/services/guest_key_pins";
import {
  ensure_post_quantum_consent,
  find_blocked_recipients,
  type PostQuantumConsent,
  type PostQuantumConsentBlock,
} from "@/services/post_quantum_consent";
import {
  classify_recipients,
  is_internal_recipient,
} from "@/services/recipient_classification";
import {
  can_ask_about_routes,
  settle_recipient_routes,
  type RouteSettlement,
} from "@/services/recipient_route_consent";
import { queue_email } from "@/services/send_queue";
import { take_waiting_file_key } from "@/services/send_queue_recipients";
import type { EncryptionOptions } from "@/services/send_queue_types";
import type {
  CalendarAttendee,
  CalendarAttendeeResponse,
  DecryptedCalendarEvent,
} from "@/types/calendar";
import { app_hour12, get_display_time_zone } from "@/utils/date_format";
import {
  ITIP_ATTACHMENT_NAME,
  build_itip_cancel,
  build_itip_reply,
  build_itip_request,
  itip_mime_type,
  same_address,
  type ItipMethod,
  type ItipParty,
} from "./itip";
import { find_own_recipients } from "./own_addresses";
import { sanitize_calendar_email, sanitize_calendar_text } from "./sanitize";

export type Translate = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

export interface InviteSender {
  email: string;
  address_hash?: string;
}

export type InviteSendBlock =
  | PostQuantumConsentBlock
  | "errors.recipient_key_unconfirmed"
  | "errors.cannot_send_no_recipient_keys"
  | "errors.encryption_setting_load_failed";

export interface UnsentGuest {
  guest: CalendarAttendee;
  send_id: string;
  reason?: InviteSendBlock;
}

export interface InviteSendResult {
  sent: number;
  failed: number;
  blocked_by?: InviteSendBlock;
  declined?: boolean;
  unsent?: UnsentGuest[];
}

export type ReplySendResult = "sent" | "failed" | "declined" | InviteSendBlock;

export interface SendInvitationsOptions {
  event: DecryptedCalendarEvent;
  guests: CalendarAttendee[];
  method: Extract<ItipMethod, "REQUEST" | "CANCEL">;
  organizer: ItipParty;
  sender?: InviteSender | null;
  sequence: number;
  retry_of?: readonly UnsentGuest[];
  is_update?: boolean;
  t: Translate;
  language: string;
}

export interface SendReplyOptions {
  event: DecryptedCalendarEvent;
  organizer: ItipParty;
  attendee: ItipParty;
  to?: string;
  sender?: InviteSender | null;
  response: CalendarAttendeeResponse;
  t: Translate;
  language: string;
}

const RESPONSE_KEYS: Record<CalendarAttendeeResponse, TranslationKey> = {
  accepted: "calendar.attendee_accepted",
  tentative: "calendar.attendee_tentative",
  declined: "calendar.attendee_declined",
  needs_action: "calendar.attendee_pending",
};

function safe_locale(language: string): string | undefined {
  try {
    new Intl.DateTimeFormat(language);

    return language;
  } catch {
    return undefined;
  }
}

type RangeFormatter = Intl.DateTimeFormat & {
  formatRange?: (start: Date, end: Date) => string;
};

function format_range(
  formatter: Intl.DateTimeFormat,
  start: Date,
  end: Date,
): string {
  const range_formatter = formatter as RangeFormatter;

  if (typeof range_formatter.formatRange === "function") {
    return range_formatter.formatRange(start, end);
  }

  return `${formatter.format(start)} - ${formatter.format(end)}`;
}

export function format_invite_range(
  event: Pick<DecryptedCalendarEvent, "starts_at" | "ends_at" | "is_all_day">,
  language: string,
): string {
  const locale = safe_locale(language);
  const time_zone = get_display_time_zone();
  const start = new Date(event.starts_at);
  const end = new Date(event.ends_at);

  if (event.is_all_day) {
    const inclusive_end = new Date(end.getTime() - 1);
    const formatter = new Intl.DateTimeFormat(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    return inclusive_end.getTime() > start.getTime() &&
      formatter.format(inclusive_end) !== formatter.format(start)
      ? format_range(formatter, start, inclusive_end)
      : formatter.format(start);
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: app_hour12(),
    timeZone: time_zone,
    timeZoneName: "short",
  });

  return format_range(formatter, start, end);
}

const HEADER_BREAKS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;

export function header_safe(value: string): string {
  return value.replace(HEADER_BREAKS, " ").replace(/ {2,}/g, " ").trim();
}

export function party_label(party: ItipParty): string {
  const name = party.display_name?.trim();

  return name && name.length > 0 ? `${name} <${party.email}>` : party.email;
}

export function response_label(
  response: CalendarAttendeeResponse,
  t: Translate,
): string {
  return t(RESPONSE_KEYS[response]);
}

function ics_attachment(ics: string, method: ItipMethod): Attachment {
  const bytes = new TextEncoder().encode(ics);

  return {
    id: crypto.randomUUID(),
    name: ITIP_ATTACHMENT_NAME,
    size: `${bytes.byteLength} B`,
    size_bytes: bytes.byteLength,
    mime_type: itip_mime_type(method),
    data: bytes.buffer.slice(0),
  };
}

const KEY_LOOKUP_BATCH_SIZE = 20;

type GuestKeys = Map<string, string>;
type WithheldGuests = Map<string, InviteSendBlock>;

interface SendApproval extends Omit<PostQuantumConsent, "blocked_by"> {
  blocked_by?: InviteSendBlock;
  guest_keys: GuestKeys;
  withheld: WithheldGuests;
  encryption_options?: EncryptionOptions;
  release_routes: () => Promise<void>;
}

function guest_address(email: string): string {
  return header_safe(email).trim().toLowerCase();
}

async function load_send_preferences(): Promise<UserPreferences | null> {
  const cached = get_cached_preferences();

  if (cached?.require_encryption === true) return cached;

  const account_id = api_client.get_expected_user_id();

  try {
    const loaded = await get_preferences(get_vault_from_memory(), true);

    if (!loaded.loaded_from_server || loaded.server_blob_undecryptable) {
      return null;
    }

    return api_client.get_expected_user_id() === account_id
      ? loaded.data
      : null;
  } catch {
    return null;
  }
}

function required_encryption_options(
  preferences: UserPreferences,
): EncryptionOptions | undefined {
  if (preferences.require_encryption !== true) return undefined;

  return {
    auto_discover_keys: true,
    encrypt_emails: preferences.encrypt_emails === true,
    require_encryption: true,
    obscure_subject: preferences.obscure_subject_when_encrypted === true,
  };
}

async function look_up_guest_keys(
  addresses: string[],
  keys: GuestKeys,
): Promise<boolean> {
  try {
    const response = await discover_external_keys_batch(addresses);

    if (response.error || !response.data) return false;

    for (const info of response.data) {
      if (info.found && info.will_encrypt && info.public_key) {
        keys.set(info.email.trim().toLowerCase(), info.public_key);
      }
    }

    return true;
  } catch {
    return false;
  }
}

async function find_guest_keys(
  addresses: string[],
  withheld: WithheldGuests,
): Promise<GuestKeys> {
  const keys: GuestKeys = new Map();
  const unresolved: string[] = [];

  for (const address of addresses) {
    const pinned = pinned_guest_key(address);

    if (pinned) {
      keys.set(address, pinned);
    } else {
      unresolved.push(address);
    }
  }

  for (
    let start = 0;
    start < unresolved.length;
    start += KEY_LOOKUP_BATCH_SIZE
  ) {
    const batch = unresolved.slice(start, start + KEY_LOOKUP_BATCH_SIZE);

    if (await look_up_guest_keys(batch, keys)) continue;

    await Promise.all(
      batch.map(async (address) => {
        const is_resolved =
          batch.length > 1 && (await look_up_guest_keys([address], keys));

        if (!is_resolved) {
          withheld.set(address, "errors.key_trust_check_failed");
        }
      }),
    );
  }

  return keys;
}

function refuse(blocked_by?: InviteSendBlock): SendApproval {
  return {
    proceed: false,
    allow_non_post_quantum: false,
    blocked_by,
    guest_keys: new Map(),
    withheld: new Map(),
    release_routes: async () => undefined,
  };
}

async function withhold_unverified_guests(
  addresses: string[],
  withheld: WithheldGuests,
  can_ask: boolean,
): Promise<void> {
  await Promise.all(
    addresses.map(async (address) => {
      try {
        if (can_ask) {
          await classify_recipients([address]);
        } else if (!(await settle_recipient_routes([address])).settled) {
          withheld.set(address, "errors.recipient_key_untrusted");
        }
      } catch {
        withheld.set(
          address,
          (await has_unopenable_saved_key(address))
            ? "errors.recipient_key_unreadable"
            : "errors.key_trust_check_failed",
        );
      }
    }),
  );
}

async function settle_guest_routes(
  addresses: string[],
  withheld: WithheldGuests,
): Promise<RouteSettlement> {
  const can_ask = can_ask_about_routes();

  await withhold_unverified_guests(addresses, withheld, can_ask);

  const verified = addresses.filter((address) => !withheld.has(address));

  if (can_ask && verified.length > 0) {
    try {
      return await settle_recipient_routes(verified);
    } catch {
      for (const address of verified) {
        withheld.set(address, "errors.key_trust_check_failed");
      }
    }
  }

  return { settled: true, release: async () => undefined };
}

function shared_block(
  addresses: string[],
  withheld: WithheldGuests,
): InviteSendBlock | undefined {
  const reasons = new Set(addresses.map((address) => withheld.get(address)));

  return reasons.size === 1 ? [...reasons][0] : undefined;
}

async function approve_send(
  emails: string[],
  sender_email: string,
): Promise<SendApproval> {
  const addresses = [...new Set(emails.map(guest_address))];
  const withheld: WithheldGuests = new Map();
  const routes = await settle_guest_routes(addresses, withheld);

  if (!routes.settled) return refuse();

  let approval: SendApproval | null = null;

  try {
    approval = await approve_settled_send(
      emails,
      addresses,
      sender_email,
      withheld,
      routes.release,
    );
  } finally {
    if (!approval?.proceed) await routes.release();
  }

  return approval;
}

async function approve_settled_send(
  emails: string[],
  addresses: string[],
  sender_email: string,
  withheld: WithheldGuests,
  release_routes: () => Promise<void>,
): Promise<SendApproval> {
  const is_open = (email: string) => !withheld.has(guest_address(email));
  const external = addresses.filter(
    (address) => is_open(address) && !is_internal_recipient(address),
  );
  const guest_keys = await find_guest_keys(external, withheld);
  const reachable = external.filter(is_open);

  let encryption_options: EncryptionOptions | undefined;

  if (reachable.length > 0) {
    const preferences = await load_send_preferences();

    if (preferences) {
      encryption_options = required_encryption_options(preferences);
    }

    for (const address of reachable) {
      if (!preferences) {
        withheld.set(address, "errors.encryption_setting_load_failed");
      } else if (encryption_options && !guest_keys.has(address)) {
        withheld.set(address, "errors.cannot_send_no_recipient_keys");
      }
    }
  }

  const consent = await guest_consent(
    emails.filter(is_open),
    sender_email,
    withheld,
  );
  const blocked_by = shared_block(addresses, withheld);

  if (blocked_by) return refuse(blocked_by);

  return {
    ...consent,
    guest_keys,
    withheld,
    encryption_options,
    release_routes,
  };
}

async function guest_consent(
  addresses: string[],
  sender_email: string,
  withheld: WithheldGuests,
): Promise<PostQuantumConsent> {
  const own_guests = await find_own_recipients(addresses, sender_email).catch(
    () => new Set<string>(),
  );
  const internal = addresses.filter(
    (address) =>
      is_internal_recipient(address) && !own_guests.has(guest_address(address)),
  );
  const nothing_to_ask = { proceed: true, allow_non_post_quantum: false };

  if (internal.length === 0) return nothing_to_ask;

  const consent = await ensure_post_quantum_consent(internal, sender_email);

  if (!consent.blocked_by) return consent;

  const blocked =
    internal.length > 1
      ? await find_blocked_recipients(internal, sender_email)
      : new Map([[internal[0], consent.blocked_by]]);

  for (const [address, reason] of blocked) {
    withheld.set(guest_address(address), reason);
  }

  const remaining = internal.filter((address) => !blocked.has(address));

  if (remaining.length === 0) return nothing_to_ask;

  const retried = await ensure_post_quantum_consent(remaining, sender_email);

  if (!retried.blocked_by) return retried;

  for (const address of remaining) {
    withheld.set(guest_address(address), retried.blocked_by);
  }

  return nothing_to_ask;
}

function allows_downgrade(consent: SendApproval, address: string): boolean {
  const target = address.trim().toLowerCase();

  return (
    consent.allow_non_post_quantum &&
    (consent.confirmed ?? []).some(
      (confirmed) => confirmed.trim().toLowerCase() === target,
    )
  );
}

async function send_one(
  to: string,
  subject: string,
  body: string,
  attachment: Attachment,
  approval: SendApproval,
  sender_display_name?: string,
  sender?: InviteSender | null,
  send_id?: string,
): Promise<boolean> {
  const recipient = header_safe(to);
  const public_key = approval.guest_keys.get(guest_address(to));
  const encryption_options = is_internal_recipient(recipient)
    ? undefined
    : approval.encryption_options;
  const display_name =
    sender_display_name === undefined
      ? undefined
      : header_safe(sender_display_name) || undefined;

  return new Promise((resolve) => {
    const id = queue_email(
      {
        to: [recipient],
        subject: header_safe(subject),
        body,
        is_plain_text: true,
        allow_non_post_quantum: allows_downgrade(approval, to),
        ...(encryption_options ? { encryption_options } : {}),
        ...(public_key
          ? {
              pgp_recipients: [recipient],
              pgp_recipient_keys: { [recipient]: public_key },
              obscure_subject: true,
            }
          : {}),
        attachments: [attachment],
        sender_display_name: display_name,
        sender_email: sender?.email,
        sender_alias_hash: sender?.address_hash,
        client_send_id: send_id,
        on_complete: () => resolve(true),
        on_cancel: () => resolve(false),
        on_error: () => resolve(false),
      },
      0,
    );

    if (!id) {
      resolve(false);
    }
  });
}

function request_body(options: SendInvitationsOptions): string {
  const { event, organizer, t, language } = options;
  const title = event.title.trim() || t("calendar.untitled_event");
  const intro_key: TranslationKey =
    options.method === "CANCEL"
      ? "calendar.invite_body_canceled"
      : options.is_update
        ? "calendar.invite_body_updated"
        : "calendar.invite_body_intro";
  const lines = [
    t(intro_key, { organizer: party_label(organizer), title }),
    "",
    t("calendar.invite_body_when", {
      when: format_invite_range(event, language),
    }),
  ];

  if (event.location.trim().length > 0) {
    lines.push(t("calendar.invite_body_where", { where: event.location }));
  }

  lines.push(
    t("calendar.invite_body_organizer", { organizer: party_label(organizer) }),
  );

  if (event.description.trim().length > 0) {
    lines.push("", event.description.trim());
  }

  lines.push("", t("calendar.invite_body_footer"));

  return lines.join("\n");
}

async function failed_send_reason(
  email: string,
): Promise<InviteSendBlock | undefined> {
  if (take_waiting_file_key(guest_address(email))) {
    return "errors.recipient_key_unconfirmed";
  }

  const untrusted = await is_recipient_flagged_untrusted(
    guest_address(email),
  ).catch(() => false);

  return untrusted ? "errors.recipient_key_untrusted" : undefined;
}

export async function send_invitations(
  options: SendInvitationsOptions,
): Promise<InviteSendResult> {
  const { event, guests, method, organizer, sequence, t, language } = options;
  const generated_at = new Date().toISOString();
  const title = event.title.trim() || t("calendar.untitled_event");
  const range = format_invite_range(event, language);
  const subject_key: TranslationKey =
    method === "CANCEL"
      ? "calendar.invite_canceled_subject"
      : options.is_update
        ? "calendar.invite_updated_subject"
        : "calendar.invite_subject";
  const subject = t(subject_key, { title, range });
  const body = request_body(options);
  const approval = await approve_send(
    guests.map((guest) => guest.email),
    options.sender?.email ?? organizer.email,
  );

  if (!approval.proceed) {
    return approval.blocked_by
      ? { sent: 0, failed: 0, blocked_by: approval.blocked_by }
      : { sent: 0, failed: 0, declined: true };
  }

  const unsent: UnsentGuest[] = [];
  let sent = 0;

  const deliver = async (
    guest: CalendarAttendee,
    send_id: string,
  ): Promise<boolean> => {
    const guest_key = guest.email.trim().toLowerCase();
    const itip_options = {
      organizer,
      sequence,
      generated_at,
      attendees: event.guests_can_see_guests
        ? undefined
        : event.attendees.filter(
            (attendee) => attendee.email.trim().toLowerCase() === guest_key,
          ),
    };
    const ics =
      method === "CANCEL"
        ? build_itip_cancel(event, itip_options)
        : build_itip_request(event, itip_options);

    if (!ics) return false;

    return send_one(
      guest.email,
      subject,
      body,
      ics_attachment(ics, method),
      approval,
      organizer.display_name ?? undefined,
      options.sender,
      send_id,
    );
  };

  try {
    for (const guest of guests) {
      const reason = approval.withheld.get(guest_address(guest.email));
      const send_id =
        options.retry_of?.find((entry) => entry.guest === guest)?.send_id ??
        crypto.randomUUID();

      if (reason) {
        unsent.push({ guest, send_id, reason });
        continue;
      }

      if (await deliver(guest, send_id).catch(() => false)) {
        sent += 1;
      } else {
        unsent.push({
          guest,
          send_id,
          reason: await failed_send_reason(guest.email),
        });
      }
    }
  } finally {
    await approval.release_routes();
  }

  return {
    sent,
    failed: unsent.length,
    ...(unsent.length > 0 ? { unsent } : {}),
  };
}

const CALENDAR_RELAYS: ReadonlyArray<{
  sender_domain: string;
  organizer_domain: string;
}> = [{ sender_domain: "email.apple.com", organizer_domain: "imip.me.com" }];

function address_domain(address: string): string {
  const trimmed = address.trim().toLowerCase();
  const at = trimmed.lastIndexOf("@");

  return at === -1 ? "" : trimmed.slice(at + 1);
}

export function sends_for_organizer(
  organizer_email: string,
  sender_email: string,
): boolean {
  if (same_address(organizer_email, sender_email)) {
    return true;
  }

  const sender_domain = address_domain(sender_email);
  const organizer_domain = address_domain(organizer_email);

  if (sender_domain.length === 0 || organizer_domain.length === 0) {
    return false;
  }

  return CALENDAR_RELAYS.some(
    (relay) =>
      relay.sender_domain === sender_domain &&
      relay.organizer_domain === organizer_domain,
  );
}

export function reply_target(
  organizer_email: string | null | undefined,
  authenticated_sender: string | null | undefined,
  confirmed_organizer = false,
): string | null {
  const organizer = (organizer_email ?? "").trim();
  const sender = (authenticated_sender ?? "").trim();

  if (
    organizer.length > 0 &&
    (confirmed_organizer ||
      (sender.length > 0 && sends_for_organizer(organizer, sender)))
  ) {
    return organizer;
  }

  return sender.length > 0 ? sender : null;
}

export type RsvpReplyDecision =
  | { kind: "send"; to: string }
  | { kind: "confirm"; organizer: string }
  | { kind: "none" };

export function decide_rsvp_reply(
  organizer_email: string | null | undefined,
  authenticated_sender: string | null | undefined,
  confirmed_organizer = false,
): RsvpReplyDecision {
  const organizer = sanitize_calendar_email(organizer_email ?? "");

  if (organizer.length === 0) {
    return { kind: "none" };
  }

  const target = reply_target(
    organizer,
    sanitize_calendar_email(authenticated_sender ?? ""),
    confirmed_organizer,
  );

  if (target !== null) {
    return { kind: "send", to: target };
  }

  return organizer.length > 0
    ? { kind: "confirm", organizer }
    : { kind: "none" };
}

export async function send_reply(
  options: SendReplyOptions,
): Promise<ReplySendResult> {
  const { event, organizer, attendee, response, t, language } = options;
  const ics = build_itip_reply(event, {
    organizer,
    attendee,
    response,
    sequence: event.sequence ?? 0,
    generated_at: new Date().toISOString(),
  });

  if (!ics) {
    return "failed";
  }

  const title =
    sanitize_calendar_text(event.title, "title") ||
    t("calendar.untitled_event");
  const range = format_invite_range(event, language);
  const label = response_label(response, t);
  const body = [
    t("calendar.invite_body_reply", {
      name: party_label(attendee),
      response: label,
      title,
    }),
    "",
    t("calendar.invite_body_when", { when: range }),
  ].join("\n");

  const recipient = sanitize_calendar_email(options.to ?? organizer.email);

  if (recipient.length === 0) {
    return "failed";
  }

  const approval = await approve_send(
    [recipient],
    options.sender?.email ?? attendee.email,
  );

  if (!approval.proceed) {
    return approval.blocked_by ?? "declined";
  }

  try {
    const sent = await send_one(
      recipient,
      t("calendar.invite_reply_subject", { response: label, title, range }),
      body,
      ics_attachment(ics, "REPLY"),
      approval,
      attendee.display_name ?? undefined,
      options.sender,
    );

    if (sent) return "sent";

    return (await failed_send_reason(recipient)) ?? "failed";
  } finally {
    await approval.release_routes();
  }
}
