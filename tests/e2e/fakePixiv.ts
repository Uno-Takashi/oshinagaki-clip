import type { BrowserContext } from "@playwright/test";

import { flatPicture, type Paint } from "./picture.ts";

/**
 * 拡張機能が頼っている pixiv の作りだけを写した、架空のページ（specs/002-pixiv-and-budget/research.md の R2）。
 * 人も作品も架空。ページを読み込み直さない移動も、URL → 中身 → canonical の順に変わるところまで真似る。
 */
export interface FakeUser {
  id: string;
  name: string;
  bio?: string;
}

export interface FakeWork {
  id: string;
  title: string;
  author: FakeUser;
  caption?: string;
  tags?: string[];
  /** 2 枚以上なら、画像の上に枚数が出る。 */
  pages?: number;
}

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const avatar = (user: FakeUser) =>
  `<a href="/users/${user.id}" data-gtm-value="${user.id}"><div role="img" class="avatar"></div></a>`;

/** 1 件を囲む要素は、ログインしているかどうかで違う。 */
const thumbnail = ({ id, title, author, pages = 1 }: FakeWork, signedIn: boolean) => `
  <${signedIn ? `div data-ga4-label="thumbnail" data-ga4-entity-id="illust/${id}"` : "li"}><div><div>
    <div><a href="/artworks/${id}" data-gtm-value="${id}"><div class="thumb">${pages > 1 ? `<span>${pages}</span>` : ""}</div></a></div>
    <div><a href="/artworks/${id}" class="title">${escape(title)}</a></div>
    <div><div class="author"><div>${avatar(author)}</div><a href="/users/${author.id}" data-gtm-value="${author.id}"><span>${escape(author.name)}</span></a></div></div>
  </div></div></${signedIn ? "div" : "li"}>`;

const authorHeading = (user: FakeUser) =>
  `<h2><div class="author">${avatar(user)}<div><a href="/users/${user.id}" data-gtm-value="${user.id}"><div>${escape(user.name)}</div></a></div></div></h2>`;

const artwork = ({ title, author, caption = "", tags = [] }: FakeWork) => `
  <div class="artwork"><main><section><figure><div class="picture"></div></figure>
    <figcaption><div><h1>${escape(title)}</h1><p>${escape(caption)}</p><footer><ul>${tags.map((tag) => `<li><a href="/tags/${tag}">${tag}</a></li>`).join("")}</ul></footer><time datetime="2026-12-28T03:00:00.000Z">2026年12月28日</time></div></figcaption>
    ${authorHeading(author)}</section></main>
    <aside><section>${authorHeading(author)}</section></aside></div>`;

const profile = ({ name }: FakeUser) =>
  `<div class="profile"><div class="avatar big"></div><div class="heading"><div class="grid"><h1>${escape(name)}</h1></div></div></div>`;

const page = (head: string, content: string, dark: boolean, routes: Record<string, unknown>) =>
  `<!doctype html><html lang="ja" data-theme="${dark ? "dark" : "light"}"><head><meta charset="utf-8"><title>pixiv</title>${head}<style>
  * { box-sizing: border-box } html { --bg: rgb(255,255,255); color: #1f1f1f } html[data-theme=dark] { --bg: rgb(31,31,31); color: #f5f5f5 }
  body { margin: 0; padding: 24px; font: 14px/22px system-ui, sans-serif; background-color: var(--bg) } a { color: inherit; text-decoration: none } h1, h2 { margin: 0; font-size: 14px }
  .works { display: flex; flex-wrap: wrap; gap: 24px; list-style: none; padding: 0 } .works > * { width: 184px } .thumb { width: 184px; height: 184px; border-radius: 8px; background: #8884 } .title { font-weight: 700 }
  .author { display: flex; align-items: center; gap: 6px } .avatar { width: 24px; height: 24px; border-radius: 50%; background: #8886 } .big { width: 64px; height: 64px }
  .artwork { display: flex; gap: 24px } .picture { width: 480px; height: 320px; background: #8883 } figure { margin: 0 } aside section { display: grid; width: 288px }
  .profile { display: flex; gap: 16px } .profile .grid { display: grid; grid-auto-flow: column; gap: 8px } .profile h1 { font-size: 20px; line-height: 28px }
</style></head><body><div id="root">${content}</div><script>
  const routes = ${JSON.stringify(routes).replaceAll("<", "\\u003c")};
  window.go = async (path) => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    history.pushState(null, "", path); await wait(150);
    document.getElementById("root").innerHTML = routes[path].content; await wait(300);
    document.querySelector("link[rel=canonical]").href = "https://www.pixiv.net" + path;
    document.querySelector("meta[property='og:description']").content = routes[path].bio;
  };
</script></body></html>`;

export interface FakePixivOptions {
  works?: FakeWork[];
  users?: FakeUser[];
  dark?: boolean;
  signedIn?: boolean;
  paint?: Paint;
}

/** pixiv への通信を、すべて架空のページに差し替える。 */
export async function serveFakePixiv(
  context: BrowserContext,
  { works = [], users = [], dark = false, signedIn = false, paint = flatPicture }: FakePixivOptions,
): Promise<void> {
  const routes: Record<string, { content: string; bio: string }> = {
    ...Object.fromEntries(
      works.map((work) => [
        `/artworks/${work.id}`,
        { content: artwork(work), bio: work.caption ?? "" },
      ]),
    ),
    ...Object.fromEntries(
      users.map((user) => [`/users/${user.id}`, { content: profile(user), bio: user.bio ?? "" }]),
    ),
  };
  const list = {
    content: (signedIn ? ["<div class=works>", "</div>"] : ["<ul class=works>", "</ul>"]).join(
      works.map((work) => thumbnail(work, signedIn)).join(""),
    ),
    bio: "",
  };
  await context.route("https://www.pixiv.net/**", (route) => {
    const { pathname, origin } = new URL(route.request().url());
    const { content, bio } = routes[pathname] ?? list;
    const head = `<link rel="canonical" href="${origin}${pathname}"><meta property="og:description" content="${escape(bio)}">`;
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: page(head, content, dark, routes),
    });
  });
  // 本物と同じく、読み取りの許可（CORS）は付けない。
  await context.route("https://embed.pixiv.net/**", async (route) =>
    route.fulfill({
      contentType: "image/png",
      body: await paint(new URL(route.request().url()).searchParams.get("illust_id") ?? ""),
    }),
  );
}
