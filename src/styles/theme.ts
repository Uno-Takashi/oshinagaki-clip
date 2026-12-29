export type Theme = "light" | "dark";

/** 背景色（`rgb(…)`）が暗いか。X の「ダークブルー」「ブラック」はどちらも暗い。 */
export function themeOf(backgroundColor: string): Theme {
  const [r = 255, g = 255, b = 255] = (backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128 ? "dark" : "light";
}

/** リストの画面を、OS の配色に合わせ続ける。 */
export function followSystemTheme(root: HTMLElement): void {
  const query = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => root.classList.toggle("dark", query.matches);
  query.addEventListener("change", apply);
  apply();
}
