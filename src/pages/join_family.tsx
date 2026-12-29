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
import { useSearchParams } from "react-router-dom";
import { UserGroupIcon } from "@heroicons/react/24/outline";

import { use_i18n } from "@/lib/i18n/context";
import { open_external } from "@/utils/open_link";
import { Logo } from "@/components/auth/auth_styles";
import { PUBLIC_WEB_APP_ORIGIN } from "@/lib/public_origin";

export default function JoinFamilyPage() {
  const [search_params] = useSearchParams();
  const { t } = use_i18n();
  const token = search_params.get("token") ?? "";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-surf-secondary">
      <div className="max-w-sm w-full text-center space-y-6 flex flex-col items-center">
        <Logo />
        <UserGroupIcon className="w-12 h-12 text-brand" />
        <h1 className="text-2xl font-bold text-txt-primary">
          {token
            ? t("settings.family_join_title")
            : t("settings.family_join_invalid_link")}
        </h1>
        {token && (
          <button
            className="aster_btn aster_btn_primary aster_btn_lg w-full"
            type="button"
            onClick={() =>
              open_external(
                `${PUBLIC_WEB_APP_ORIGIN}/join/family?token=${encodeURIComponent(token)}`,
              )
            }
          >
            {t("calendar.open_mail")}
          </button>
        )}
      </div>
    </div>
  );
}
