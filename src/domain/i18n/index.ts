import type { LanguageSetting } from "../settings";

import { en } from "./en";
import { ja } from "./ja";

export type Messages = typeof ja;

/** 言語を足すときは、`ja.ts` と同じ形のファイルを作り、ここと `settings.ts` の `LANGUAGES` に足す。 */
export const MESSAGES = { ja, en } satisfies Record<Exclude<LanguageSetting, "auto">, Messages>;

/** 選んだ言語の文言。`auto` なら、ブラウザの言語（"ja-JP" など）に合わせ、無い言語は英語にする。 */
export function messagesFor(setting: LanguageSetting, browserLanguage: string): Messages {
  if (setting !== "auto") return MESSAGES[setting];
  return /^ja\b/i.test(browserLanguage) ? ja : en;
}
