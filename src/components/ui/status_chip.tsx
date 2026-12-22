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
import type { ReactNode } from "react";

import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  MinusCircleIcon,
} from "@heroicons/react/24/solid";

import { cn } from "@/lib/utils";

export type StatusChipTone = "success" | "warning" | "error" | "neutral";

const TONE_ICON = {
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  error: ExclamationCircleIcon,
  neutral: MinusCircleIcon,
};

const TONE_COLOR: Record<StatusChipTone, string> = {
  success: "text-green-500",
  warning: "text-yellow-500",
  error: "text-red-500",
  neutral: "text-txt-muted",
};

interface StatusChipProps {
  tone: StatusChipTone;
  children: ReactNode;
  className?: string;
}

export function StatusChip({ tone, children, className }: StatusChipProps) {
  const Icon = TONE_ICON[tone];

  return (
    <span
      className={cn(
        "inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-[var(--aster-field-bg)] px-2 py-1",
        className,
      )}
      data-status-chip={tone}
    >
      <Icon
        aria-hidden="true"
        className={cn("size-4 flex-shrink-0", TONE_COLOR[tone])}
      />
      <span className="text-xs font-medium leading-4 text-txt-primary">
        {children}
      </span>
    </span>
  );
}
