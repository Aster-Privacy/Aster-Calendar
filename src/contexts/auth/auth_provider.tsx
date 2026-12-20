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
import type { AuthProviderProps } from "./auth_types";

import { useEffect } from "react";

import { AuthContext } from "./use_auth_hook";
import { use_auth_provider_state } from "./use_auth_provider_state";

import { hard_redirect } from "@/lib/hard_redirect";
import { clear_vault_from_memory } from "@/services/crypto/memory_key_store";
import { SHARED_SESSION_UNTRUSTED_EVENT } from "@/services/shared_grant_confirmation";
import {
  adopt_shared_session,
  is_signing_in_shared,
  on_shared_session_withdrawn,
} from "@/services/shared_session_withdrawal";

export function AuthProvider({ children }: AuthProviderProps) {
  const { context_value } = use_auth_provider_state();

  const open_account_id =
    context_value.current_account_id ?? context_value.user?.id ?? null;

  useEffect(() => {
    const leave_untrusted_session = () => {
      clear_vault_from_memory();
      hard_redirect("/");
    };

    const leave_withdrawn_session = (account_id: string) => {
      if (open_account_id === account_id) {
        leave_untrusted_session();

        return;
      }

      if (is_signing_in_shared(account_id)) return;

      if (open_account_id !== null) adopt_shared_session(account_id);
    };

    window.addEventListener(
      SHARED_SESSION_UNTRUSTED_EVENT,
      leave_untrusted_session,
    );
    const stop_withdrawn = on_shared_session_withdrawn(leave_withdrawn_session);

    return () => {
      window.removeEventListener(
        SHARED_SESSION_UNTRUSTED_EVENT,
        leave_untrusted_session,
      );
      stop_withdrawn();
    };
  }, [open_account_id]);

  return (
    <AuthContext.Provider value={context_value}>
      {children}
    </AuthContext.Provider>
  );
}
