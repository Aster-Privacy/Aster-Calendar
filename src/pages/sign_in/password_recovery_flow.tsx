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
import { BackupCodeInput } from "@/components/auth/backup_code_input";
import {
  backup_codes_available,
  fallback_from_backup,
} from "@/lib/second_factor_methods";
import { TotpVerifyResponse } from "@/services/api/totp";

export interface PasswordRecoveryFlowProps {
  pending_login_token: string;
  available_2fa_methods: string[];
  on_success: (totp_response: TotpVerifyResponse) => Promise<void>;
  on_cancel: () => void;
  on_reset_with_recovery_code: () => void;
  set_active_2fa_method: (
    method: "totp" | "webauthn" | "backup" | "choose",
  ) => void;
  remember_me: boolean;
}

export function password_recovery_flow({
  pending_login_token,
  available_2fa_methods,
  on_success,
  on_cancel,
  on_reset_with_recovery_code,
  set_active_2fa_method,
  remember_me,
}: PasswordRecoveryFlowProps) {
  return (
    <BackupCodeInput
      has_backup_codes={backup_codes_available(available_2fa_methods)}
      on_cancel={on_cancel}
      on_reset_with_recovery_code={on_reset_with_recovery_code}
      on_success={on_success}
      on_use_authenticator={() =>
        set_active_2fa_method(fallback_from_backup(available_2fa_methods))
      }
      pending_login_token={pending_login_token}
      remember_me={remember_me}
    />
  );
}
