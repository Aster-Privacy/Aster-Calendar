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
import { on_keys_ready } from "./memory_key_store";

import { APP_EVENTS, on_app_events } from "@/hooks/app_events";
import { ignore_error } from "@/lib/ignore_error";

export function report_capability_when_ready(): () => void {
  let pending: Promise<void> = Promise.resolve();

  const report = () => {
    pending = pending
      .then(() => import("./ensure_ratchet_keys"))
      .then(({ report_capability }) => report_capability())
      .catch((caught) => {
        ignore_error("services/crypto/capability_report_start", caught);
      });
  };
  const stops = [
    on_keys_ready(report),
    on_app_events([APP_EVENTS.AUTH_READY], report),
  ];

  return () => stops.forEach((stop) => stop());
}
