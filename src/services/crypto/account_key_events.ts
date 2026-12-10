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
const account_keys_added_listeners: Set<() => void> = new Set();

export function on_account_keys_added(callback: () => void): () => void {
  account_keys_added_listeners.add(callback);

  return () => {
    account_keys_added_listeners.delete(callback);
  };
}

export function notify_account_keys_added(): void {
  account_keys_added_listeners.forEach((callback) => {
    try {
      callback();
    } catch {
      return;
    }
  });
}

const account_key_load_settled_listeners: Set<() => void> = new Set();
let account_key_load_running = false;
let account_key_load_complete = false;

export function mark_account_key_load_started(): void {
  account_key_load_running = true;
  account_key_load_complete = false;
}

export function mark_account_key_load_settled(succeeded: boolean): void {
  const was_running = account_key_load_running;

  account_key_load_running = false;
  account_key_load_complete = succeeded;
  if (!was_running && !succeeded) return;

  account_key_load_settled_listeners.forEach((callback) => {
    try {
      callback();
    } catch {
      return;
    }
  });
}

export function reset_account_key_load_state(): void {
  account_key_load_running = false;
  account_key_load_complete = false;
}

export function is_account_key_load_running(): boolean {
  return account_key_load_running;
}

export function account_keys_fully_loaded(): boolean {
  return !account_key_load_running && account_key_load_complete;
}

export function on_account_key_load_settled(callback: () => void): () => void {
  account_key_load_settled_listeners.add(callback);

  return () => {
    account_key_load_settled_listeners.delete(callback);
  };
}
