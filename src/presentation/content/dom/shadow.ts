import css from "@/styles/content.css?inline";

/**
 * Shadow DOM の中では `@property` が効かず、Tailwind の変数に初めの値が無いままになる。同じ値を普通の宣言で与える。
 * 長さの `0px` は圧縮で `0` になるが、普通の宣言では `calc(1px + 0)` が無効になり、枠と影が消える。単位を戻す。
 */
function propertyDefaults(source: string): string {
  const values = [...source.matchAll(/@property\s+(--[\w-]+)\s*\{([^}]*)\}/g)].flatMap(
    ([, name, body]) => {
      const value = /initial-value:\s*([^;]+)/.exec(body ?? "")?.[1];
      if (value === undefined) return [];
      const isBareZero = value.trim() === "0" && /syntax:\s*"<length>"/.test(body ?? "");
      return [`${name}:${isBareZero ? "0px" : value.trim()}`];
    },
  );
  return `@layer properties{*,::before,::after,::backdrop{${values.join(";")}}}`;
}

let sheets: CSSStyleSheet[] | null = null;
function sharedSheets(): CSSStyleSheet[] {
  sheets ??= [propertyDefaults(css), css].map((text) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return sheet;
  });
  return sheets;
}

/** X はポスト全体のクリックで詳細へ移り、`n` などの 1 文字をショートカットにしている。 */
const KEPT_INSIDE = ["click", "auxclick", "dblclick", "keydown", "keypress", "keyup"];

export interface ShadowMount {
  host: HTMLElement;
  /** React が描く場所。 */
  root: HTMLElement;
}

/** X のページに差し込む要素。見た目も入力も、中と外で混ざらない。 */
export function createShadowMount(tag: string): ShadowMount {
  const host = document.createElement(tag);
  const shadow = host.attachShadow({ mode: "open" });
  shadow.adoptedStyleSheets = sharedSheets();
  const root = document.createElement("div");
  shadow.append(root);
  for (const type of KEPT_INSIDE) host.addEventListener(type, (event) => event.stopPropagation());
  return { host, root };
}
