import type { LanguageSetting } from "../settings";

import { de } from "./de";
import { en } from "./en";
import { ja } from "./ja";
import { ko } from "./ko";
import { zhCN } from "./zh-CN";

export type Messages = typeof ja;

/** 言語を足すときは、`ja.ts` と同じ形のファイルを作り、ここと `settings.ts` の `LANGUAGES` に足す。 */
export const MESSAGES: Record<LanguageSetting, Messages> = { ja, en, "zh-CN": zhCN, ko, de };
