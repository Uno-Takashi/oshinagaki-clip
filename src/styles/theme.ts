import type { ThemeSetting } from "@/domain/settings";

export type Theme = "light" | "dark";

/** 背景色（`rgb(…)`）が暗いか。X の「ダークブルー」「ブラック」はどちらも暗い。 */
export function themeOf(backgroundColor: string): Theme {
  const [r = 255, g = 255, b = 255] = (backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128 ? "dark" : "light";
}

/** 選んだ配色を当てる。`system` なら、OS の配色が変わるたびに合わせる。戻り値でやめる。 */
export function followTheme(root: HTMLElement, setting: ThemeSetting): () => void {
  const query = matchMedia("(prefers-color-scheme: dark)");
  const apply = () =>
    root.classList.toggle("dark", setting === "system" ? query.matches : setting === "dark");
  query.addEventListener("change", apply);
  apply();
  return () => query.removeEventListener("change", apply);
}
