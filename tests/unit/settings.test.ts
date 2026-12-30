import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { toCsv, toEntries, toHtml, toText } from "@/domain/circle";
import { MESSAGES } from "@/domain/i18n";
import { DEFAULT_SETTINGS, LANGUAGES, type LanguageSetting, toSettings } from "@/domain/settings";

import manifest from "../../public/manifest.json";
import { circle, placement } from "../support/circles";
import { leftovers } from "../support/leftovers";

const ALL = Object.keys(LANGUAGES) as LanguageSetting[];
const TRANSLATED = ALL.filter((language) => language !== "ja");

describe("設定", () => {
  it("初めは日本語", () => {
    expect(DEFAULT_SETTINGS.language).toBe("ja");
  });
  it.each([undefined, null, "dark", {}, { theme: "blue", language: "toString" }])(
    "読めないもの（%j）は、初めの値にする",
    (value) => {
      expect(toSettings(value)).toEqual(DEFAULT_SETTINGS);
    },
  );
  it("0.0.3 までの「自動」は日本語にし、ほかの項目は残す", () => {
    expect(toSettings({ theme: "dark", language: "auto" })).toEqual({
      theme: "dark",
      language: "ja",
    });
  });
  it.each(ALL)("%s を選べる", (language) => {
    expect(toSettings({ language }).language).toBe(language);
    expect(MESSAGES[language].lang).toBe(language);
  });
});

/** 引数を取らない文言を、`form.name` のような道筋と一緒に取り出す。 */
function* texts(value: unknown, path = ""): Generator<[string, string]> {
  if (typeof value === "string") yield [path, value];
  if (typeof value !== "object" || value === null) return;
  for (const [key, child] of Object.entries(value)) yield* texts(child, `${path}.${key}`);
}

describe.each(TRANSLATED)("%s の文言", (language) => {
  const t = MESSAGES[language];

  it("日本語のままのものが無い", () => {
    const left = [...texts(t)].filter(([, text]) => leftovers(language, text).length > 0);
    expect(left).toEqual([]);
  });

  it("エクスポートに日本語の文言が残らない。ブロックのかなは会場の表示なので残す", () => {
    const entries = toEntries([
      circle({
        name: "Neko",
        circleName: "Nekomanma",
        placements: [
          placement({ consigned: true, amount: 1500 }),
          placement({ day: 1, area: "西", hall: 1, done: true }),
          placement({ day: 2, area: "南", hall: 2, amount: 10_000 }),
        ],
      }),
    ]);
    const page = new DOMParser().parseFromString(toHtml(entries, t), "text/html");
    expect(page.documentElement.lang).toBe(language);
    expect(page.querySelectorAll("li")).toHaveLength(3);
    page.querySelector("script")?.remove();
    const html = [
      page.title,
      page.documentElement.dataset["progress"],
      ...[...page.querySelectorAll("body *")].flatMap((e) =>
        [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent),
      ),
    ].join("\n");
    for (const text of [toText(entries, t), toCsv(entries, t), html]) {
      expect(leftovers(language, text)).toEqual([]);
    }
  });
});

it.each([
  ["ja", "12/31(木)", "東2ホール", "10,000円"],
  ["en", "12/31 (Thu)", "East Hall 2", "¥10,000"],
  ["zh-CN", "12/31 周四", "东2馆", "10,000 日元"],
  ["ko", "12/31(목)", "동2홀", "10,000엔"],
  ["de", "31.12. (Do)", "Osthalle 2", "10.000\u00A0¥"],
] as const)("%s の日付・ホール・金額の書き方", (language, date, hall, yen) => {
  const t = MESSAGES[language];
  expect([t.date("12-31", "木"), t.hallHeading("東", 2), t.yen(10_000)]).toEqual([date, hall, yen]);
});

describe("拡張機能の名前と説明（_locales）", () => {
  const directory = "public/_locales";
  const read = (locale: string) =>
    JSON.parse(readFileSync(`${directory}/${locale}/messages.json`, "utf8")) as Record<
      "name" | "shortName" | "description" | "openList",
      { message: string }
    >;

  it("選べる言語と同じだけあり、無い言語のブラウザには日本語を出す", () => {
    expect(readdirSync(directory).toSorted()).toEqual(
      ALL.map((language) => language.replace("-", "_")).toSorted(),
    );
    expect(manifest.default_locale).toBe(DEFAULT_SETTINGS.language);
  });
  it.each(ALL)("%s は、項目が揃い、長さの上限に収まる", (language) => {
    const locale = read(language.replace("-", "_"));
    expect(Object.keys(locale)).toEqual(Object.keys(read("ja")));
    expect(locale.name.message.length).toBeLessThanOrEqual(75);
    expect(locale.shortName.message.length).toBeLessThanOrEqual(12 * 2);
    expect(locale.description.message.length).toBeLessThanOrEqual(132);
  });
  it.each(TRANSLATED)("%s に、日本語のままのものが無い", (language) => {
    const all = Object.values(read(language.replace("-", "_"))).map(({ message }) => message);
    expect(leftovers(language, all.join("\n"))).toEqual([]);
  });
});
