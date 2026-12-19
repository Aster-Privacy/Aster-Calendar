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

import { ignore_error } from "@/lib/ignore_error";

const REMINDER_SIGN_OUT = "aster-calendar-reminder-sign-out";

export function purge_signed_out_reminders(account_id: string | null): void {
  const message = { type: "LOGOUT_PURGE", account_id };

  try {
    window.dispatchEvent(new CustomEvent(REMINDER_SIGN_OUT, { detail: account_id }));
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(REMINDER_SIGN_OUT);

      channel.postMessage(account_id);
      channel.close();
    }
  } catch (caught) {
    ignore_error("calendar/reminder_sign_out", caught);
  }

  try {
    const worker = navigator.serviceWorker;

    if (worker?.controller) {
      worker.controller.postMessage(message);
    } else if (worker) {
      void worker.getRegistration()
        .then((registration) => registration?.active?.postMessage(message))
        .catch((caught) => ignore_error("calendar/reminder_sign_out", caught));
    }
  } catch (caught) {
    ignore_error("calendar/reminder_sign_out", caught);
  }
}

export function on_reminder_sign_out(
  account_id: string,
  stop: () => void,
): () => void {
  const cancel = (id: unknown) => {
    if (id === null || id === account_id) stop();
  };
  const handle = (event: Event) => cancel((event as CustomEvent).detail);
  let channel: BroadcastChannel | undefined;

  window.addEventListener(REMINDER_SIGN_OUT, handle);
  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(REMINDER_SIGN_OUT);
      channel.onmessage = (event) => cancel(event.data);
    }
  } catch (caught) {
    ignore_error("calendar/reminder_sign_out", caught);
  }

  return () => {
    window.removeEventListener(REMINDER_SIGN_OUT, handle);
    channel?.close();
  };
}
