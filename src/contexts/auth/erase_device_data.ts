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
import { purge_all_local_data } from "./purge_local_data";
import { SERVER_SIGN_OUT_KEY } from "./server_sign_out";
import { SIGN_OUT_MARKER_KEY } from "./sign_out_marker";

import { ignore_error } from "@/lib/ignore_error";

const AUTO_SIGN_IN_PAUSE_KEY = "aster:sibling_auto_sign_in_paused";

const KEPT_KEYS: ReadonlySet<string> = new Set([
  SIGN_OUT_MARKER_KEY,
  SERVER_SIGN_OUT_KEY,
  AUTO_SIGN_IN_PAUSE_KEY,
]);

const KNOWN_DATABASES = [
  "astermail_device_key",
  "astermail_secure_db",
  "astermail_guard_device",
  "astermail_session_db",
  "astermail_session_keys",
  "astermail_favicon_cache",
  "aster_app_lock",
  "aster_calendar_sync",
  "aster_calendar_reminder_log",
];

function erase_web_storage(read: () => Storage): void {
  try {
    const storage = read();

    for (const key of Object.keys(storage)) {
      if (!KEPT_KEYS.has(key)) storage.removeItem(key);
    }
  } catch (caught) {
    ignore_error("contexts/auth/erase_device_data:erase_web_storage", caught);
  }
}

function delete_database(name: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(name);

    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
}

async function erase_databases(): Promise<void> {
  try {
    const listed = (await indexedDB.databases?.()) ?? [];
    const names = new Set([
      ...KNOWN_DATABASES,
      ...listed.map((database) => database.name ?? "").filter(Boolean),
    ]);

    await Promise.all([...names].map(delete_database));
  } catch (caught) {
    ignore_error("contexts/auth/erase_device_data:erase_databases", caught);
  }
}

async function erase_caches(): Promise<void> {
  try {
    if (!("caches" in globalThis)) return;

    const names = await caches.keys();

    await Promise.all(names.map((name) => caches.delete(name)));
  } catch (caught) {
    ignore_error("contexts/auth/erase_device_data:erase_caches", caught);
  }
}

export async function erase_device_data(): Promise<boolean> {
  let purged = await purge_all_local_data();

  if (!purged) purged = await purge_all_local_data();

  erase_web_storage(() => window.localStorage);
  erase_web_storage(() => window.sessionStorage);
  await erase_databases();
  await erase_caches();

  return purged;
}
