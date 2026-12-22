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
function strip_raw_text(text: string, name: string): string {
  const opener = new RegExp(`<${name}\\b`, "gi");
  const closer = new RegExp(`</${name}\\b`, "gi");
  let result = "";
  let copied = 0;

  for (;;) {
    opener.lastIndex = copied;

    const open = opener.exec(text);

    if (!open || !text.includes(">", opener.lastIndex)) {
      return result + text.slice(copied);
    }

    result += `${text.slice(copied, open.index)} `;
    closer.lastIndex = opener.lastIndex;

    const close = closer.exec(text);
    const end = close ? text.indexOf(">", closer.lastIndex) : -1;

    if (end === -1) return result;

    copied = end + 1;
  }
}

function strip_tags(text: string): string {
  const end = text.lastIndexOf(">") + 1;

  return text.slice(0, end).replace(/<[^>]*>/g, " ") + text.slice(end);
}

export function degraded_text_html(html: string): string {
  if (typeof html !== "string") return "";

  return strip_tags(strip_raw_text(strip_raw_text(html, "style"), "script"))
    .replace(/\s+/g, " ")
    .trim()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
