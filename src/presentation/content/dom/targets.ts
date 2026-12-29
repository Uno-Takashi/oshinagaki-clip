import { type Candidate, IMAGE_ORIGIN, isHandle, type Menu, readCandidate } from "@/domain/circle";

/** ボタンを出す 1 か所。 */
export interface Target {
  kind: "post" | "profile";
  handle: string;
  candidate: Candidate;
  /** お品書きになる、画像付きのポスト。 */
  menu: Menu | null;
  /** この要素のすぐ後ろにボタンを置く。 */
  anchor: Element;
}

/** 同じ文字列を、画面が動くたびに読み直さない。 */
const CACHE_LIMIT = 500;
const cache = new Map<string, Candidate>();
function readCached(name: string, body: string): Candidate {
  const key = `${name}\u0000${body}`;
  const known = cache.get(key);
  if (known) return known;
  if (cache.size >= CACHE_LIMIT) cache.clear();
  const candidate = readCandidate(name, body);
  cache.set(key, candidate);
  return candidate;
}

const testId = (id: string) => `[data-testid="${id}"]`;

/** 絵文字は `<img alt>` で入っているので、文字に戻して読む。 */
export function textOf(node: Node | null): string {
  if (!node) return "";
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
  if (node instanceof HTMLImageElement) return node.alt;
  if (node instanceof HTMLBRElement) return "\n";
  return Array.from(node.childNodes, textOf).join("");
}

/** 一覧の画像は縮小版なので、大きいものの URL にする。 */
export function largeImage(src: string): string | null {
  if (!src.startsWith(`${IMAGE_ORIGIN}media/`)) return null;
  const url = new URL(src);
  url.searchParams.set("name", "large");
  return url.href;
}

function readPost(article: Element): Target | null {
  const names = [...article.querySelectorAll(testId("User-Name"))];
  const anchor = names[0];
  const profileLink = anchor?.querySelector<HTMLAnchorElement>('a[href^="/"]');
  const handle = profileLink?.getAttribute("href")?.slice(1);
  if (!anchor || !profileLink || !isHandle(handle)) return null;

  // 引用されたポストは、別の人のもの。
  const quoted = names[1]?.closest('[role="link"]') ?? null;
  const own = <E extends Element>(selector: string) =>
    [...article.querySelectorAll<E>(selector)].filter((element) => !quoted?.contains(element));

  const text = own(testId("tweetText")).map(textOf).join("\n");
  const images = own<HTMLImageElement>(`${testId("tweetPhoto")} img`)
    .map((image) => largeImage(image.src))
    .filter((url) => url !== null);
  const time = own("a time")[0];
  const [, author, postId] =
    /^\/(\w+)\/status\/(\d+)/.exec(time?.closest("a")?.getAttribute("href") ?? "") ?? [];
  const isOwnPost = author?.toLowerCase() === handle.toLowerCase();
  return {
    kind: "post",
    handle,
    candidate: readCached(textOf(profileLink), text),
    menu:
      isOwnPost && postId && images.length > 0
        ? {
            postId,
            images: [...new Set(images)].slice(0, 4),
            postedAt: time?.getAttribute("datetime") ?? null,
          }
        : null,
    anchor,
  };
}

function readProfile(root: ParentNode, path: string): Target | null {
  const column = root.querySelector(testId("primaryColumn"));
  const anchor = column?.querySelector(testId("UserName"));
  const handle = path.split("/")[1];
  if (!column || !anchor || !isHandle(handle)) return null;
  // 「名前 @ID」と並ぶ。別のプロフィールへ移る途中は、URL と表示がまだ合わない。
  const text = textOf(anchor);
  const at = text.toLowerCase().lastIndexOf(`@${handle.toLowerCase()}`);
  if (at === -1) return null;
  return {
    kind: "profile",
    handle: text.slice(at + 1, at + 1 + handle.length),
    candidate: readCached(
      text.slice(0, at),
      textOf(column.querySelector(testId("UserDescription"))),
    ),
    menu: null,
    anchor,
  };
}

/** 画面に出ているポストとプロフィールから、ボタンを出す場所を集める。 */
export function findTargets(root: ParentNode, path: string): Target[] {
  const posts = [...root.querySelectorAll(`article${testId("tweet")}`)]
    .map(readPost)
    .filter((target) => target !== null)
    .filter((target) => target.candidate.related);
  const profile = readProfile(root, path);
  return profile ? [profile, ...posts] : posts;
}
