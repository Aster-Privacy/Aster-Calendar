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
import type { StepUpCredentials } from "@/services/api/step_up";

import { useEffect, useState } from "react";

import { StepUpModal } from "@/components/settings/step_up_modal";
import { use_i18n } from "@/lib/i18n/context";
import {
  decline_bundle_step_up,
  note_bundle_step_up_shown,
  register_bundle_step_up,
  type BundleStepUpRequest,
} from "@/services/crypto/prekey_bundle_step_up";

export function BundleStepUpPrompt(): React.ReactElement | null {
  const { t } = use_i18n();
  const [request, set_request] = useState<BundleStepUpRequest | null>(null);

  useEffect(() => register_bundle_step_up(set_request), []);

  useEffect(
    () => (request ? note_bundle_step_up_shown(request.identity_key) : undefined),
    [request],
  );

  const confirm = async (credentials: StepUpCredentials) => {
    if (!request) return;
    if (!(await request.submit(credentials))) {
      throw new Error(t("common.step_up_error"));
    }
    set_request(null);
  };

  const decline = () => {
    if (request) decline_bundle_step_up(request.identity_key);
    set_request(null);
  };

  if (!request) return null;

  return (
    <StepUpModal
      key={request.identity_key}
      confirm_label={t("common.confirm")}
      description={t("common.step_up_description")}
      is_open={true}
      on_close={decline}
      on_confirm={confirm}
      title={t("auth.confirm_password")}
    />
  );
}
