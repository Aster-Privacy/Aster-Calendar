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
import { describe, expect, it } from "vitest";

const LOCALE_TERMS: Record<string, { confirm: string; setting: string }> = {
  en: { confirm: "confirm", setting: "encryption setting" },
  de: { confirm: "bestätigen", setting: "Verschlüsselungseinstellung" },
  es: { confirm: "confirmar", setting: "ajuste de cifrado" },
  fr: { confirm: "confirmer", setting: "réglage de chiffrement" },
  it: { confirm: "confermare", setting: "impostazione di crittografia" },
  nl: { confirm: "bevestigen", setting: "versleutelingsinstelling" },
  pl: { confirm: "potwierdzić", setting: "ustawienia szyfrowania" },
  "pt-BR": { confirm: "confirmar", setting: "configuração de criptografia" },
  pt: { confirm: "confirmar", setting: "definição de encriptação" },
  tr: { confirm: "doğrulayamadık", setting: "Şifreleme ayarınız" },
  ar: { confirm: "تأكيد", setting: "إعداد التشفير" },
  hi: { confirm: "पुष्टि", setting: "एन्क्रिप्शन सेटिंग" },
  ja: { confirm: "確認できませんでした", setting: "暗号化の設定" },
  ko: { confirm: "확인할 수 없습니다", setting: "암호화 설정" },
  ru: { confirm: "подтвердить", setting: "настройку шифрования" },
  "zh-CN": { confirm: "无法确认", setting: "加密设置" },
};

async function load_locale(
  code: string,
): Promise<Record<string, Record<string, string>>> {
  const module_exports = await import(`./translations/${code}.ts`);

  return Object.values(module_exports)[0] as Record<
    string,
    Record<string, string>
  >;
}

describe("invitation copy", () => {
  it("says delivery to the listed guests is unconfirmed", async () => {
    const { calendar } = await load_locale("en");

    expect(calendar.invite_unsent_guests).toBe(
      "We couldn't confirm that these guests got the message. To try again, select Send.",
    );
  });

  it.each(Object.keys(LOCALE_TERMS))(
    "%s does not claim the listed guests got nothing",
    async (code) => {
      const { calendar } = await load_locale(code);

      expect(calendar.invite_unsent_guests).toContain(
        LOCALE_TERMS[code].confirm,
      );
    },
  );

  it.each(Object.keys(LOCALE_TERMS))(
    "%s names the encryption setting when it cannot be loaded",
    async (code) => {
      const { errors } = await load_locale(code);

      expect(errors.encryption_setting_load_failed).toContain(
        LOCALE_TERMS[code].setting,
      );
      expect(errors.encryption_setting_load_failed).not.toBe(
        errors.key_trust_check_failed,
      );
    },
  );
});
