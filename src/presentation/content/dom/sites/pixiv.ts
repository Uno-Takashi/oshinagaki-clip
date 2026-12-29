import { announcesMenu, type Menu, pixivCard, pixivId } from "@/domain/circle";

import { readCached, type Site, type Target } from "../target";

const AUTHOR = 'a[data-gtm-value][href*="/users/"]';
const ARTWORK = 'a[href*="/artworks/"]';

interface Page {
  type: "users" | "artworks";
  number: string;
}

/** `/users/123`、`/en/artworks/456` など。 */
function pageOf(path: string | null | undefined): Page | null {
  const [, type, number] = /^(?:\/[a-z]{2})?\/(users|artworks)\/(\d+)/.exec(path ?? "") ?? [];
  return number && (type === "users" || type === "artworks") ? { type, number } : null;
}

const hrefPage = (link: Element | null) => pageOf(link?.getAttribute("href"));
const trimmed = (node: Element | null | undefined) => node?.textContent.trim() ?? "";

/** 段落やタグの切れ目を改行にする。つなげると、題名の末尾と次の数字が 1 つの場所に見えてしまう。 */
function linesOf(root: Element | null): string {
  if (!root) return "";
  const lines: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) lines.push(walker.currentNode.nodeValue ?? "");
  return lines.join("\n");
}

/** お品書きや新刊の知らせだけをお品書きにする。ふつうのイラストは入れない。 */
function menuOf(number: string, text: string, postedAt: string | null): Menu | null {
  if (!announcesMenu(text)) return null;
  return { postId: pixivId(number), images: [pixivCard(number)], postedAt };
}

function readProfile(root: ParentNode, number: string): Target | null {
  const anchor = root.querySelector("h1");
  const name = trimmed(anchor);
  if (!anchor || name === "") return null;
  // 画面の自己紹介は、途中で切れている。
  const bio = root.querySelector('meta[property="og:description"]')?.getAttribute("content") ?? "";
  return {
    kind: "profile",
    handle: pixivId(number),
    candidate: readCached(name, bio),
    menu: null,
    anchor,
  };
}

function readArtwork(root: ParentNode, number: string): Target | null {
  // 作者は 2 か所に出る。上に見えている方を使う。
  const anchor = root.querySelector("aside section h2") ?? root.querySelector("main section h2");
  const author = [...(anchor?.querySelectorAll(AUTHOR) ?? [])].find((link) => trimmed(link) !== "");
  const page = hrefPage(author ?? null);
  if (!anchor || !author || page?.type !== "users") return null;
  const caption = root.querySelector("figcaption");
  const text = linesOf(caption);
  return {
    kind: "post",
    handle: pixivId(page.number),
    candidate: readCached(trimmed(author), text),
    menu: menuOf(number, text, caption?.querySelector("time")?.getAttribute("datetime") ?? null),
    anchor,
  };
}

/**
 * 一覧の 1 件。画像・題名・作者が縦に並ぶので、作者の行の下に置く。
 * 1 件を囲む要素は、ログインしていれば `div`、していなければ `li` で当てにならない。作品へのリンクが 1 つの作品だけを
 * 指す、いちばん内側の要素を 1 件とみなす。
 */
function readThumbnail(author: Element): Target | null {
  const page = hrefPage(author);
  if (page?.type !== "users" || trimmed(author) === "" || author.closest("h2")) return null;
  let anchor = author;
  while (anchor.parentElement && !anchor.parentElement.querySelector(ARTWORK)) {
    anchor = anchor.parentElement;
  }
  const links = [...(anchor.parentElement?.querySelectorAll(ARTWORK) ?? [])];
  const numbers = new Set(links.map((link) => hrefPage(link)?.number));
  const [number] = numbers;
  if (!number || numbers.size !== 1) return null;
  // 画像のリンクにも、枚数や「R-18」の文字が入る。題名はその後に並ぶ。
  const title = trimmed(links.findLast((link) => trimmed(link) !== ""));
  return {
    kind: "post",
    handle: pixivId(page.number),
    candidate: readCached(trimmed(author), title),
    menu: menuOf(number, title, null),
    anchor,
  };
}

function find(root: ParentNode, path: string): Target[] {
  const page = pageOf(path);
  // ページを移る途中は、URL だけが先に変わる。最後に変わる canonical が揃うまで、前の人の名前を読まない。
  const canonical = root.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const shown = pageOf(canonical && new URL(canonical).pathname);
  const settled = page !== null && page.type === shown?.type && page.number === shown.number;

  const main = settled && page.type === "users" ? readProfile(root, page.number) : null;
  const artwork = settled && page.type === "artworks" ? readArtwork(root, page.number) : null;
  const posts = [artwork, ...[...root.querySelectorAll(AUTHOR)].map(readThumbnail)]
    .filter((target) => target !== null)
    .filter((target) => target.candidate.related);
  return main ? [main, ...posts] : posts;
}

export const pixiv: Site = {
  find,
  // 移動したときの canonical と自己紹介、配色の切り替え。
  attributes: ["href", "content", "data-theme"],
  layout: {
    post: "display:flex;justify-self:start;margin-block-start:6px;max-width:100%",
    profile: "display:flex;align-self:center;justify-self:start",
  },
};
