export const THEMES = ["system", "light", "dark"] as const;
export type ThemeSetting = (typeof THEMES)[number];

/** 選択肢に出す名前は、その言語で書く。`auto` はブラウザに合わせる。 */
export const LANGUAGES = { ja: "日本語", en: "English" } as const;
export type LanguageSetting = "auto" | keyof typeof LANGUAGES;

export interface Settings {
  theme: ThemeSetting;
  language: LanguageSetting;
}

export const DEFAULT_SETTINGS: Settings = { theme: "system", language: "auto" };

/** 保存されていたものを検査する。読めない項目は、初めの値にする。 */
export function toSettings(value: unknown): Settings {
  const { theme, language } = (typeof value === "object" && value !== null ? value : {}) as Record<
    string,
    unknown
  >;
  return {
    theme: THEMES.find((known) => known === theme) ?? DEFAULT_SETTINGS.theme,
    language:
      typeof language === "string" && Object.hasOwn(LANGUAGES, language)
        ? (language as LanguageSetting)
        : DEFAULT_SETTINGS.language,
  };
}
