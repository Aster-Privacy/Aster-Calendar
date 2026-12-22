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
const listeners = new Set<() => void>();

let active_refreshes = 0;

export function subscribe_refreshing(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function is_refreshing_calendar(): boolean {
  return active_refreshes > 0;
}

function notify_refreshing(): void {
  listeners.forEach((listener) => listener());
}

export async function track_calendar_refresh<T>(
  run: () => Promise<T>,
): Promise<T> {
  active_refreshes += 1;
  notify_refreshing();

  try {
    return await run();
  } finally {
    active_refreshes -= 1;
    notify_refreshing();
  }
}
