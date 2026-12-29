import type { Normalized } from "./normalize";
import type { Token } from "./tokenize";

const MARKS = String.raw`\s@＠/／|｜_＿:：;；,、・･■□◆◇●○▶►➡→⇒*＊+＋~〜\-‐–—✧✦☆★`;
/** 前の部分の終わりからは開き括弧を、後ろの部分の始まりからは閉じ括弧を除く。 */
const TRAILING = new RegExp(String.raw`[${MARKS}「『【〔〚(（[<＜《]+$`, "u");
const LEADING = new RegExp(String.raw`^[${MARKS}」』】〕〛)）\]>＞》]+`, "u");
const PARENTHESIZED = /^\s*[(（【「『[](.+?)[)）】」』\]]\s*$/u;

const hasText = (value: string) => /[\p{L}\p{N}]/u.test(value);

/**
 * 名前から、配置の書かれた部分を除く。「紺野@C109 2日目西1ほ16a（島寿司同好会）」は「紺野（島寿司同好会）」。
 * 配置が無ければ、そのまま返す。
 */
export function cleanName(input: string, { text, origin }: Normalized, tokens: Token[]): string {
  const whole = input.trim();
  const first = tokens.findIndex((token) => token.type === "day" || token.type === "space");
  if (first === -1) return whole;

  // 直前に記号だけを挟んで続く開催名も、配置の一部。
  let from = first;
  for (let i = first - 1; i >= 0; i--) {
    const [token, next] = [tokens[i], tokens[from]];
    if (!token || !next || hasText(text.slice(token.end, next.start))) break;
    from = i;
  }
  const start = origin[tokens[from]?.start ?? 0] ?? 0;
  const end = origin[tokens.at(-1)?.end ?? text.length] ?? input.length;

  const before = input.slice(0, start).replace(TRAILING, "").trimStart();
  const after = input.slice(end);
  const circle = PARENTHESIZED.exec(after)?.[1];
  if (hasText(before)) return circle && hasText(circle) ? `${before}（${circle.trim()}）` : before;
  const rest = after.replace(LEADING, "").trimEnd();
  return hasText(rest) ? rest : whole;
}
