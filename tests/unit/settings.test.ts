import { describe, expect, it } from "vitest";

import { messagesFor } from "@/domain/i18n";
import { DEFAULT_SETTINGS, toSettings } from "@/domain/settings";

import enLocale from "../../public/_locales/en/messages.json";
import jaLocale from "../../public/_locales/ja/messages.json";

describe("設定", () => {
  it.each([undefined, null, "dark", {}, { theme: "blue", language: "toString" }])(
    "読めないもの（%j）は、初めの値にする",
    (value) => {
      expect(toSettings(value)).toEqual(DEFAULT_SETTINGS);
    },
  );
  it("読める項目は残す", () => {
    expect(toSettings({ theme: "dark", language: "xx" })).toEqual({
      theme: "dark",
      language: "auto",
    });
  });
});

describe("言語", () => {
  it.each([
    ["auto", "ja-JP", "ja"],
    ["auto", "ja", "ja"],
    ["auto", "en-US", "en"],
    ["auto", "ko-KR", "en"],
    ["auto", "jam", "en"],
    ["ja", "en-US", "ja"],
    ["en", "ja-JP", "en"],
  ] as const)("設定が %s、ブラウザが %s なら %s", (setting, browser, expected) => {
    expect(messagesFor(setting, browser).lang).toBe(expected);
  });
  it("拡張機能の名前と説明は、どの言語にも同じ項目があり、長さの上限に収まる", () => {
    expect(Object.keys(enLocale)).toEqual(Object.keys(jaLocale));
    for (const locale of [enLocale, jaLocale]) {
      expect(locale.name.message.length).toBeLessThanOrEqual(75);
      expect(locale.shortName.message.length).toBeLessThanOrEqual(12 * 2);
      expect(locale.description.message.length).toBeLessThanOrEqual(132);
    }
  });
});
