import { type Candidate, type Menu, readCandidate } from "@/domain/circle";

/** ボタンを出す 1 か所。 */
export interface Target {
  kind: "post" | "profile";
  handle: string;
  candidate: Candidate;
  /** お品書きになる、画像付きのポストか作品。 */
  menu: Menu | null;
  /** この要素のすぐ後ろにボタンを置く。 */
  anchor: Element;
}

/** ボタンを出すサイトの、画面の作り。 */
export interface Site {
  /** ページに出ている人とお品書きから、ボタンを出す場所を集める。 */
  find: (root: ParentNode, path: string) => Target[];
  /** 要素の増減のほかに、変わったら読み直す属性。 */
  attributes: string[];
  /** ボタンの入れ物を、前の要素に対してどう置くか。 */
  layout: Record<Target["kind"], string>;
}

/** 同じ文字列を、画面が動くたびに読み直さない。 */
const CACHE_LIMIT = 500;
const cache = new Map<string, Candidate>();
export function readCached(name: string, body: string): Candidate {
  const key = `${name}\u0000${body}`;
  const known = cache.get(key);
  if (known) return known;
  if (cache.size >= CACHE_LIMIT) cache.clear();
  const candidate = readCandidate(name, body);
  cache.set(key, candidate);
  return candidate;
}
