import type { LanguageSetting } from "@/domain/settings";

const JAPANESE = /[ぁ-んァ-ヶ一-龠、。（）]/;
/** 中国語でも漢字と「、。（）」は使う。かなと、簡体字では使わない形の漢字（`ja.ts` にあるもの）で見分ける。 */
const NOT_CHINESE = /[ぁ-んァ-ヶ円図検閉続覧読込編済託選場絵開広確認録時動設語東書択報経紙]/;

/** 日本語が残ってよいもの: ブロックのかなと、言語の選択肢。 */
const KEPT = /ネ\d\d\w*|ネ(?=\n|$)|日本語|言語|简体中文/g;

/** 日本語のままになっている行。かなだけの行（ブロックの選択肢）は、会場の表示と同じなので訳さない。 */
export function leftovers(language: LanguageSetting, text: string): string[] {
  const japanese = language === "zh-CN" ? NOT_CHINESE : JAPANESE;
  return text
    .replace(KEPT, "")
    .split("\n")
    .filter((line) => japanese.test(line) && !/^\s*[ぁ-んァ-ヶ]\s*$/.test(line));
}
