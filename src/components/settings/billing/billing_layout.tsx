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
import type { ComponentType, ReactNode, SVGProps } from "react";

import { ExclamationCircleIcon } from "@heroicons/react/24/solid";

import {
  StatusAlert,
  type StatusAlertTone,
} from "@/components/ui/status_alert";

type NoticeTone = "warning" | "danger" | "neutral";

const NOTICE_ALERT_TONE: Record<NoticeTone, StatusAlertTone> = {
  warning: "warning",
  danger: "error",
  neutral: "neutral",
};

export function BillingSectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="aster_island_section_header">
      <div className="aster_island_section_heading">
        <h3 className="aster_island_section_title">
          <span>{children}</span>
        </h3>
      </div>
    </div>
  );
}

export function BillingNotice({
  title,
  body,
  tone = "warning",
  icon: Icon = ExclamationCircleIcon,
  role = "status",
  class_name = "",
  children,
}: {
  title: ReactNode;
  body?: ReactNode;
  tone?: NoticeTone;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  role?: "status" | "alert";
  class_name?: string;
  children?: ReactNode;
}) {
  return (
    <StatusAlert
      className={class_name}
      icon={Icon}
      role={role}
      title={title}
      tone={NOTICE_ALERT_TONE[tone]}
    >
      {body && <div className="mt-0.5">{body}</div>}
      {children && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </StatusAlert>
  );
}
