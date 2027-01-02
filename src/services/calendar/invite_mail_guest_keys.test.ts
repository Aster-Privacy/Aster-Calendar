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
import type { InviteSendResult } from "@/services/calendar/invite_mail";
import type { DecryptedCalendarEvent } from "@/types/calendar";

import { beforeEach, describe, expect, it, vi } from "vitest";

interface QueuedEmail {
  to: string[];
  pgp_recipients?: string[];
  pgp_recipient_keys?: Record<string, string>;
  obscure_subject?: boolean;
  encryption_options?: { require_encryption: boolean };
  is_plain_text?: boolean;
  allow_non_post_quantum?: boolean;
  client_send_id?: string;
  on_complete: () => void;
  on_cancel: () => void;
}

const queue_email = vi.fn();
const discover_external_keys_batch = vi.fn();
const check_post_quantum_status = vi.fn();
const prompt = vi.fn();
const get_recipient_public_key = vi.fn();
const external_route_status = vi.fn();
const accept_external_route = vi.fn();
const withdraw_route = vi.fn();
const is_recipient_flagged_untrusted = vi.fn();
const route_prompt = vi.fn();
const preferences = { require_encryption: false };
const get_preferences = vi.fn();
const session = vi.hoisted(() => ({
  account_id: "user-1",
  email: "host@astermail.org",
}));
let cached_preferences: { require_encryption: boolean } | null = preferences;

vi.mock("@/services/send_queue", () => ({
  queue_email: (...args: unknown[]) => queue_email(...args),
}));

vi.mock("@/services/send_queue_encryption", () => ({
  check_post_quantum_status: (...args: unknown[]) =>
    check_post_quantum_status(...args),
}));

vi.mock("@/services/api/keys", async (import_original) => {
  const actual = await import_original<Record<string, unknown>>();

  return {
    ...actual,
    discover_external_keys_batch: (...args: unknown[]) =>
      discover_external_keys_batch(...args),
    get_recipient_public_key: (...args: unknown[]) =>
      get_recipient_public_key(...args),
  };
});

vi.mock("@/services/crypto/hosted_contact_route", () => ({
  external_route_status: (...args: unknown[]) => external_route_status(...args),
  accept_external_route: (...args: unknown[]) => accept_external_route(...args),
  forget_external_route: async () => undefined,
  has_open_route: () => false,
}));

vi.mock("@/services/crypto/ratchet_identity_pin", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  is_recipient_flagged_untrusted: (...args: unknown[]) =>
    is_recipient_flagged_untrusted(...args),
}));

vi.mock("@/services/account_manager", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_current_account_id: async () => "acct-1",
  get_current_account: async () => ({
    user: { username: "host", email: session.email },
  }),
}));

vi.mock("@/services/api/preferences", async (import_original) => ({
  ...(await import_original<Record<string, unknown>>()),
  get_cached_preferences: () => cached_preferences,
  get_preferences: (...args: unknown[]) => get_preferences(...args),
}));

const { api_client } = await import("@/services/api/client");
const { send_invitations, send_reply } =
  await import("@/services/calendar/invite_mail");
const { set_post_quantum_prompt_handler } =
  await import("@/services/post_quantum_consent");
const { set_recipient_route_prompt_handler } =
  await import("@/services/recipient_route_consent");
const { clear_own_addresses, set_own_addresses } =
  await import("@/services/calendar/own_addresses");
const { clear_recipient_classification_cache } =
  await import("@/services/recipient_classification");
const { clear_guest_key_pins, pin_guest_key } =
  await import("@/services/guest_key_pins");

const HOST = { email: "host@astermail.org", display_name: "Host" };

const t = (key: string) => key;

function guest(email: string) {
  return {
    email,
    display_name: null,
    response: "needs_action" as const,
    is_organizer: false,
  };
}

function make_event(emails: string[]): DecryptedCalendarEvent {
  return {
    id: "evt-1",
    calendar_id: "cal-1",
    title: "Planning",
    description: "",
    location: "",
    starts_at: "2026-03-04T09:00:00.000Z",
    ends_at: "2026-03-04T09:30:00.000Z",
    is_all_day: false,
    status: "confirmed",
    attendees: [
      { ...HOST, response: "accepted", is_organizer: true },
      ...emails.map(guest),
    ],
    tags: [],
    reminder_minutes: null,
    color: null,
    availability: "busy",
    visibility: "default",
    event_kind: "default",
    is_completed: false,
    working_location: null,
    conference_url: "",
    guests_can_modify: false,
    guests_can_invite: true,
    guests_can_see_guests: true,
    recurrence: null,
    recurrence_exceptions: [],
    recurrence_master_id: null,
    occurrence_start: null,
    created_at: "2026-03-01T00:00:00.000Z",
    updated_at: "2026-03-01T00:00:00.000Z",
    uid: "uid-1",
    sequence: 2,
    organizer_email: HOST.email,
  };
}

function coverage(
  overrides: Partial<{
    missing: string[];
    downgraded: string[];
    untrusted: string[];
  }> = {},
) {
  return { missing: [], downgraded: [], untrusted: [], ...overrides };
}

async function invite(emails: string[]): Promise<QueuedEmail[]> {
  await invite_result(emails);

  return queue_email.mock.calls.map((call) => call[0] as QueuedEmail);
}

function queued_addresses(): string[] {
  return queue_email.mock.calls.flatMap((call) => (call[0] as QueuedEmail).to);
}

function unsent_guests(result: InviteSendResult) {
  return (result.unsent ?? []).map(({ guest, reason }) => [
    guest.email,
    reason,
  ]);
}

function invite_result(emails: string[]) {
  return send_invitations({
    event: make_event(emails),
    guests: emails.map(guest),
    method: "REQUEST",
    organizer: HOST,
    sequence: 0,
    t,
    language: "en-US",
  });
}

beforeEach(() => {
  session.email = "host@astermail.org";
  clear_own_addresses();
  clear_guest_key_pins();
  clear_recipient_classification_cache();
  preferences.require_encryption = false;
  cached_preferences = preferences;
  session.account_id = "user-1";
  vi.spyOn(api_client, "get_expected_user_id").mockImplementation(
    () => session.account_id,
  );
  get_preferences.mockReset();
  get_preferences.mockImplementation(async () => ({
    data: preferences,
    loaded_from_server: true,
  }));
  get_recipient_public_key.mockReset();
  get_recipient_public_key.mockResolvedValue({
    error: "User not found",
    code: "NOT_FOUND",
    status: 404,
  });
  external_route_status.mockReset();
  external_route_status.mockResolvedValue("open");
  accept_external_route.mockReset();
  accept_external_route.mockImplementation(() => {
    external_route_status.mockResolvedValue("open");

    return withdraw_route;
  });
  withdraw_route.mockReset();
  withdraw_route.mockImplementation(() => {
    external_route_status.mockResolvedValue("blocked");
  });
  is_recipient_flagged_untrusted.mockReset();
  is_recipient_flagged_untrusted.mockResolvedValue(false);
  route_prompt.mockReset();
  route_prompt.mockResolvedValue(true);
  set_recipient_route_prompt_handler(null);
  queue_email.mockReset();
  queue_email.mockImplementation((email: QueuedEmail) => {
    email.on_complete();

    return "queued-1";
  });
  discover_external_keys_batch.mockReset();
  discover_external_keys_batch.mockResolvedValue({ data: [] });
  check_post_quantum_status.mockReset();
  check_post_quantum_status.mockResolvedValue(coverage());
  prompt.mockReset();
  prompt.mockResolvedValue(true);
  set_post_quantum_prompt_handler((recipients, downgraded) =>
    prompt(recipients, downgraded),
  );
});

describe("guest keys on invitations", () => {
  it("passes the key shown in the form and skips a second lookup", async () => {
    pin_guest_key("Guest@Example.com", "SHOWN-KEY");

    const [email] = await invite(["guest@example.com"]);

    expect(email.pgp_recipients).toEqual(["guest@example.com"]);
    expect(email.pgp_recipient_keys).toEqual({
      "guest@example.com": "SHOWN-KEY",
    });
    expect(email.obscure_subject).toBe(true);
    expect(discover_external_keys_batch).not.toHaveBeenCalled();
  });

  it("looks the key up when the form never showed one", async () => {
    discover_external_keys_batch.mockResolvedValue({
      data: [
        {
          email: "guest@example.com",
          found: true,
          public_key: "FOUND-KEY",
          will_encrypt: true,
        },
      ],
    });

    const [email] = await invite(["guest@example.com"]);

    expect(email.pgp_recipients).toEqual(["guest@example.com"]);
    expect(email.pgp_recipient_keys).toEqual({
      "guest@example.com": "FOUND-KEY",
    });
    expect(email.obscure_subject).toBe(true);
  });

  it("sends a plain invite when the guest has no key", async () => {
    discover_external_keys_batch.mockResolvedValue({
      data: [
        {
          email: "guest@example.com",
          found: false,
          public_key: null,
          will_encrypt: false,
        },
      ],
    });

    const [email] = await invite(["guest@example.com"]);

    expect(email.pgp_recipients).toBeUndefined();
    expect(email.pgp_recipient_keys).toBeUndefined();
    expect(email.obscure_subject).toBeUndefined();
  });

  it("sends nothing when the key lookup throws", async () => {
    discover_external_keys_batch.mockRejectedValue(new Error("offline"));

    expect(await invite_result(["guest@example.com"])).toEqual({
      sent: 0,
      failed: 0,
      blocked_by: "errors.key_trust_check_failed",
    });
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("sends nothing when the key lookup returns an error", async () => {
    discover_external_keys_batch.mockResolvedValue({ error: "unavailable" });

    expect(await invite_result(["guest@example.com"])).toEqual({
      sent: 0,
      failed: 0,
      blocked_by: "errors.key_trust_check_failed",
    });
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("sends nothing to a guest without a key when encryption is required", async () => {
    preferences.require_encryption = true;
    pin_guest_key("ready@example.com", "ready-key");

    const result = await invite_result([
      "ready@example.com",
      "guest@example.com",
    ]);

    expect(result).toMatchObject({ sent: 1, failed: 1 });
    expect(unsent_guests(result)).toEqual([
      ["guest@example.com", "errors.cannot_send_no_recipient_keys"],
    ]);
    expect(queued_addresses()).toEqual(["ready@example.com"]);
  });

  it("carries the encryption requirement on an invite with a key", async () => {
    preferences.require_encryption = true;
    pin_guest_key("ready@example.com", "ready-key");

    const [email] = await invite(["ready@example.com"]);

    expect(email.encryption_options?.require_encryption).toBe(true);
    expect(email.pgp_recipient_keys).toEqual({
      "ready@example.com": "ready-key",
    });
  });

  it("sends nothing to a known hosted guest answered as external", async () => {
    external_route_status.mockResolvedValue("blocked");

    expect(await invite_result(["tracy@example.com"])).toEqual({
      sent: 0,
      failed: 0,
      blocked_by: "errors.recipient_key_untrusted",
    });
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("keeps post-quantum encryption when every guest supports it", async () => {
    const [email] = await invite(["friend@astermail.org"]);

    expect(prompt).not.toHaveBeenCalled();
    expect(email.allow_non_post_quantum).toBe(false);
    expect(email.is_plain_text).toBe(true);
  });

  it("asks once and downgrades only after the organizer agrees", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: ["friend@astermail.org"] }),
    );

    const emails = await invite(["friend@astermail.org", "pal@astermail.org"]);

    expect(check_post_quantum_status).toHaveBeenCalledTimes(1);
    expect(check_post_quantum_status).toHaveBeenCalledWith(
      ["friend@astermail.org", "pal@astermail.org"],
      HOST.email,
    );
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(prompt).toHaveBeenCalledWith(["friend@astermail.org"], []);
    expect(emails).toHaveLength(2);
    expect(
      emails.map((email) => [email.to[0], email.allow_non_post_quantum]),
    ).toEqual([
      ["friend@astermail.org", true],
      ["pal@astermail.org", false],
    ]);
  });

  it("downgrades a confirmed guest whatever the address case", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: ["friend@astermail.org"] }),
    );

    const [email] = await invite(["Friend@AsterMail.org"]);

    expect(email.allow_non_post_quantum).toBe(true);
  });

  it("sends nothing when the organizer declines the downgrade", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: ["friend@astermail.org"] }),
    );
    prompt.mockResolvedValue(false);

    const result = await invite_result(["friend@astermail.org"]);

    expect(queue_email).not.toHaveBeenCalled();
    expect(result).toEqual({ sent: 0, failed: 0, declined: true });
  });

  describe("when the key turns out to be untrusted during the send", () => {
    beforeEach(() => {
      queue_email.mockImplementation((email: QueuedEmail) => {
        is_recipient_flagged_untrusted.mockImplementation(
          async (address: string) => address === email.to[0].toLowerCase(),
        );
        email.on_cancel();

        return "queued-1";
      });
    });

    it("gives the reason for the invitation on the first try", async () => {
      const result = await invite_result(["Friend@astermail.org"]);

      expect(result).toMatchObject({ sent: 0, failed: 1 });
      expect(unsent_guests(result)).toEqual([
        ["Friend@astermail.org", "errors.recipient_key_untrusted"],
      ]);
    });

    it("gives the reason for the reply on the first try", async () => {
      expect(
        await send_reply({
          event: make_event(["me@astermail.org"]),
          organizer: HOST,
          attendee: { email: "me@astermail.org", display_name: "Me" },
          response: "accepted",
          t,
          language: "en-US",
        }),
      ).toBe("errors.recipient_key_untrusted");
    });
  });

  it("blocks the send when a guest key is untrusted", async () => {
    check_post_quantum_status.mockResolvedValue(
      coverage({ untrusted: ["friend@astermail.org"] }),
    );

    const result = await invite_result(["friend@astermail.org"]);

    expect(prompt).not.toHaveBeenCalled();
    expect(queue_email).not.toHaveBeenCalled();
    expect(result).toEqual({
      sent: 0,
      failed: 0,
      blocked_by: "errors.recipient_key_untrusted",
    });
  });

  it("blocks the send when the key trust check fails", async () => {
    check_post_quantum_status.mockRejectedValue(new Error("offline"));

    const result = await invite_result(["friend@astermail.org"]);

    expect(queue_email).not.toHaveBeenCalled();
    expect(result.blocked_by).toBe("errors.key_trust_check_failed");
  });

  it("sends once the organizer accepts a changed route", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockResolvedValue("blocked");

    const [email] = await invite(["tracy@example.com"]);

    expect(route_prompt).toHaveBeenCalledWith(["tracy@example.com"]);
    expect(accept_external_route).toHaveBeenCalledWith(
      "tracy@example.com",
      "acct-1",
    );
    expect(email.to).toEqual(["tracy@example.com"]);
  });

  it("asks again for the next invitation", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockResolvedValue("blocked");

    await invite_result(["tracy@example.com"]);
    route_prompt.mockResolvedValue(false);

    expect(await invite_result(["tracy@example.com"])).toEqual({
      sent: 0,
      failed: 0,
      declined: true,
    });
    expect(route_prompt).toHaveBeenCalledTimes(2);
    expect(queue_email).toHaveBeenCalledTimes(1);
  });

  it("keeps the confirmed route until the message is sent", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockResolvedValue("blocked");
    queue_email.mockImplementation((email: QueuedEmail) => {
      expect(withdraw_route).not.toHaveBeenCalled();
      email.on_complete();

      return "queued-1";
    });

    expect(await invite_result(["tracy@example.com"])).toEqual({
      sent: 1,
      failed: 0,
    });
    expect(withdraw_route).toHaveBeenCalledTimes(1);
  });

  it("drops the confirmed route when the invitation can't be sent", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockResolvedValue("blocked");
    discover_external_keys_batch.mockRejectedValue(new Error("offline"));

    const result = await invite_result(["tracy@example.com"]);

    expect(result.blocked_by).toBe("errors.key_trust_check_failed");
    expect(withdraw_route).toHaveBeenCalledTimes(1);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invitation when a changed route is declined", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    route_prompt.mockResolvedValue(false);
    external_route_status.mockResolvedValue("blocked");

    expect(await invite_result(["tracy@example.com"])).toEqual({
      sent: 0,
      failed: 0,
      declined: true,
    });
    expect(accept_external_route).not.toHaveBeenCalled();
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invitation when the route can't be checked", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockResolvedValue("unreadable");

    const result = await invite_result(["tracy@example.com"]);

    expect(route_prompt).not.toHaveBeenCalled();
    expect(queue_email).not.toHaveBeenCalled();
    expect(result.blocked_by).toBe("errors.key_trust_check_failed");
  });

  it("never prompts for external guests", async () => {
    await invite(["guest@example.com"]);

    expect(check_post_quantum_status).not.toHaveBeenCalled();
    expect(prompt).not.toHaveBeenCalled();
  });

  it("asks before a reply downgrades and holds it when declined", async () => {
    session.email = "me@astermail.org";
    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: [HOST.email] }),
    );
    prompt.mockResolvedValue(false);

    const attendee = { email: "me@astermail.org", display_name: null };
    const outcome = await send_reply({
      event: make_event([attendee.email]),
      attendee,
      organizer: HOST,
      response: "accepted",
      t,
      language: "en-US",
    });

    expect(outcome).toBe("declined");
    expect(prompt).toHaveBeenCalledWith([HOST.email], []);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("reports a blocked reply and sends with consent otherwise", async () => {
    session.email = "me@astermail.org";
    const attendee = { email: "me@astermail.org", display_name: null };
    const reply = () =>
      send_reply({
        event: make_event([attendee.email]),
        attendee,
        organizer: HOST,
        response: "accepted",
        t,
        language: "en-US",
      });

    check_post_quantum_status.mockResolvedValue(
      coverage({ untrusted: [HOST.email] }),
    );
    expect(await reply()).toBe("errors.recipient_key_untrusted");
    expect(queue_email).not.toHaveBeenCalled();

    check_post_quantum_status.mockResolvedValue(
      coverage({ missing: [HOST.email] }),
    );
    prompt.mockResolvedValue(true);
    expect(await reply()).toBe("sent");
    expect(
      (queue_email.mock.calls[0][0] as QueuedEmail).allow_non_post_quantum,
    ).toBe(true);
  });

  it("asks nothing about one of your own addresses", async () => {
    check_post_quantum_status.mockImplementation(async (list: string[]) =>
      coverage({ missing: list }),
    );

    const [email] = await invite(["Ho.st+team@astermail.org"]);

    expect(email.to).toEqual(["Ho.st+team@astermail.org"]);
    expect(email.allow_non_post_quantum).toBe(false);
    expect(prompt).not.toHaveBeenCalled();
  });

  it("asks about another person on your own domain", async () => {
    set_own_addresses([], ["shared.example"]);
    get_recipient_public_key.mockResolvedValue({
      data: { internal: true, public_key: "MEMBER-KEY" },
    });
    check_post_quantum_status.mockImplementation(async (list: string[]) =>
      coverage({ missing: list }),
    );

    const [email] = await invite(["bob@shared.example"]);

    expect(email.to).toEqual(["bob@shared.example"]);
    expect(prompt).toHaveBeenCalledWith(["bob@shared.example"], []);
  });

  it("leaves internal guests on the existing path", async () => {
    pin_guest_key("friend@astermail.org", "SHOWN-KEY");

    const [email] = await invite(["friend@astermail.org"]);

    expect(email.pgp_recipients).toBeUndefined();
    expect(email.pgp_recipient_keys).toBeUndefined();
    expect(discover_external_keys_batch).not.toHaveBeenCalled();
  });
});

describe("the encryption requirement on invitations to other providers", () => {
  const HELD = {
    sent: 0,
    failed: 0,
    blocked_by: "errors.encryption_setting_load_failed",
  };

  it("holds the invite when no setting is stored and the load fails", async () => {
    cached_preferences = null;
    get_preferences.mockResolvedValue({
      data: { require_encryption: false },
      loaded_from_server: false,
    });

    expect(await invite_result(["guest@example.com"])).toEqual(HELD);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invite when only an older stored setting is available", async () => {
    get_preferences.mockResolvedValue({
      data: preferences,
      loaded_from_server: false,
    });

    expect(await invite_result(["guest@example.com"])).toEqual(HELD);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invite when the load throws", async () => {
    get_preferences.mockRejectedValue(new Error("offline"));

    expect(await invite_result(["guest@example.com"])).toEqual(HELD);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invite when the saved settings cannot be opened", async () => {
    get_preferences.mockResolvedValue({
      data: preferences,
      loaded_from_server: true,
      server_blob_undecryptable: true,
    });

    expect(await invite_result(["guest@example.com"])).toEqual(HELD);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("holds the invite when the account changes during the load", async () => {
    get_preferences.mockImplementation(async () => {
      session.account_id = "user-2";

      return { data: preferences, loaded_from_server: true };
    });

    expect(await invite_result(["guest@example.com"])).toEqual(HELD);
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("follows the saved setting over an older stored copy", async () => {
    get_preferences.mockResolvedValue({
      data: { require_encryption: true },
      loaded_from_server: true,
    });

    expect(await invite_result(["guest@example.com"])).toEqual({
      ...HELD,
      blocked_by: "errors.cannot_send_no_recipient_keys",
    });
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("sends when the saved setting is off", async () => {
    expect(await invite(["guest@example.com"])).toHaveLength(1);
    expect(get_preferences).toHaveBeenCalledWith(null, true);
  });

  it("sends to Aster guests without loading the setting", async () => {
    cached_preferences = null;
    get_preferences.mockRejectedValue(new Error("offline"));

    expect(await invite(["friend@astermail.org"])).toHaveLength(1);
    expect(get_preferences).not.toHaveBeenCalled();
  });

  it("holds a reply to an outside organizer when the load fails", async () => {
    get_preferences.mockRejectedValue(new Error("offline"));
    const attendee = { email: "me@astermail.org", display_name: null };

    const outcome = await send_reply({
      event: make_event([attendee.email]),
      attendee,
      organizer: { email: "host@example.com", display_name: "Host" },
      response: "accepted",
      t,
      language: "en-US",
    });

    expect(outcome).toBe("errors.encryption_setting_load_failed");
    expect(queue_email).not.toHaveBeenCalled();
  });
});

describe("one guest that cannot be reached", () => {
  it("still sends to the others when one key lookup fails", async () => {
    discover_external_keys_batch.mockImplementation(
      async (addresses: string[]) =>
        addresses.includes("bad@example.com")
          ? { error: "offline" }
          : { data: [] },
    );

    const result = await invite_result([
      "one@example.com",
      "bad@example.com",
      "two@example.com",
    ]);

    expect(queued_addresses()).toEqual(["one@example.com", "two@example.com"]);
    expect(result).toMatchObject({ sent: 2, failed: 1 });
    expect(unsent_guests(result)).toEqual([
      ["bad@example.com", "errors.key_trust_check_failed"],
    ]);
  });

  it("still sends to the others when one guest is held", async () => {
    external_route_status.mockImplementation(async (address: string) =>
      address === "tracy@example.com" ? "blocked" : "open",
    );

    const result = await invite_result([
      "tracy@example.com",
      "guest@example.com",
    ]);

    expect(queued_addresses()).toEqual(["guest@example.com"]);
    expect(unsent_guests(result)).toEqual([
      ["tracy@example.com", "errors.recipient_key_untrusted"],
    ]);
  });

  it("asks once about held guests and leaves out one that can't be checked", async () => {
    const statuses = new Map([
      ["tracy@example.com", "blocked"],
      ["sam@example.com", "blocked"],
      ["odd@example.com", "unreadable"],
    ]);

    set_recipient_route_prompt_handler(route_prompt);
    external_route_status.mockImplementation(
      async (address: string) => statuses.get(address) ?? "open",
    );
    accept_external_route.mockImplementation((address: string) => {
      statuses.set(address, "open");

      return withdraw_route;
    });
    withdraw_route.mockImplementation(() => undefined);

    const result = await invite_result([
      "tracy@example.com",
      "odd@example.com",
      "sam@example.com",
    ]);

    expect(route_prompt).toHaveBeenCalledTimes(1);
    expect(route_prompt).toHaveBeenCalledWith([
      "tracy@example.com",
      "sam@example.com",
    ]);
    expect(queued_addresses()).toEqual([
      "tracy@example.com",
      "sam@example.com",
    ]);
    expect(unsent_guests(result)).toEqual([
      ["odd@example.com", "errors.key_trust_check_failed"],
    ]);
    expect(withdraw_route).toHaveBeenCalledTimes(2);
  });

  it("sends to nobody when the changed route of one guest is declined", async () => {
    set_recipient_route_prompt_handler(route_prompt);
    route_prompt.mockResolvedValue(false);
    external_route_status.mockImplementation(async (address: string) =>
      address === "tracy@example.com" ? "blocked" : "open",
    );

    expect(
      await invite_result(["tracy@example.com", "guest@example.com"]),
    ).toEqual({ sent: 0, failed: 0, declined: true });
    expect(accept_external_route).not.toHaveBeenCalled();
    expect(queue_email).not.toHaveBeenCalled();
  });

  it("still sends to the others when one Aster guest key is untrusted", async () => {
    check_post_quantum_status.mockImplementation(async (emails: string[]) =>
      coverage({
        untrusted: emails.filter((email) => email === "odd@astermail.org"),
        missing: emails.filter((email) => email === "friend@astermail.org"),
      }),
    );

    const result = await invite_result([
      "odd@astermail.org",
      "friend@astermail.org",
      "guest@example.com",
    ]);

    expect(prompt).toHaveBeenCalledTimes(1);
    expect(prompt.mock.calls[0][0]).toEqual(["friend@astermail.org"]);
    expect(queued_addresses()).toEqual([
      "friend@astermail.org",
      "guest@example.com",
    ]);
    expect(unsent_guests(result)).toEqual([
      ["odd@astermail.org", "errors.recipient_key_untrusted"],
    ]);
  });

  it("holds only outside guests when the saved setting cannot be read", async () => {
    cached_preferences = null;
    get_preferences.mockRejectedValue(new Error("offline"));

    const result = await invite_result([
      "guest@example.com",
      "friend@astermail.org",
    ]);

    expect(queued_addresses()).toEqual(["friend@astermail.org"]);
    expect(unsent_guests(result)).toEqual([
      ["guest@example.com", "errors.encryption_setting_load_failed"],
    ]);
  });

  it("carries on after a send throws", async () => {
    queue_email.mockImplementationOnce(() => {
      throw new Error("queue");
    });

    const result = await invite_result(["one@example.com", "two@example.com"]);

    expect(result).toMatchObject({ sent: 1, failed: 1 });
    expect(unsent_guests(result)).toEqual([["one@example.com", undefined]]);
  });

  it("retries only the unsent guest and keeps its send ID", async () => {
    queue_email.mockImplementationOnce((email: QueuedEmail) => {
      email.on_cancel();

      return "queued-1";
    });

    const first = await invite_result(["one@example.com", "two@example.com"]);
    const unsent = first.unsent ?? [];

    expect(unsent_guests(first)).toEqual([["one@example.com", undefined]]);

    const first_ids = queue_email.mock.calls.map(
      (call) => (call[0] as QueuedEmail).client_send_id,
    );

    expect(new Set(first_ids).size).toBe(2);
    queue_email.mockClear();

    const second = await send_invitations({
      event: make_event(["one@example.com", "two@example.com"]),
      guests: unsent.map((entry) => entry.guest),
      retry_of: unsent,
      method: "REQUEST",
      organizer: HOST,
      sequence: 0,
      t,
      language: "en-US",
    });

    expect(second).toEqual({ sent: 1, failed: 0 });
    expect(queued_addresses()).toEqual(["one@example.com"]);
    expect(
      (queue_email.mock.calls[0][0] as QueuedEmail).client_send_id,
    ).toBe(first_ids[0]);
  });

  it("reports nothing unsent when every guest is reached", async () => {
    expect(
      await invite_result(["one@example.com", "friend@astermail.org"]),
    ).toEqual({ sent: 2, failed: 0 });
  });
});
