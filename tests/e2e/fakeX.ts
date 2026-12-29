import type { BrowserContext } from "@playwright/test";

/**
 * 拡張機能が頼っている X の作りだけを写した、架空のページ（specs/001-circle-list/research.md の R4）。
 * 人もポストも架空。ポストのクリックでの移動、1 文字のショートカット、セルの transform も真似る。
 */
export interface FakePost {
  id: string;
  handle: string;
  name: string;
  text: string;
  images?: number;
  quote?: Omit<FakePost, "quote">;
}

export interface FakeProfile {
  handle: string;
  name: string;
  bio: string;
}

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
/** X は絵文字を画像にする。 */
const rich = (text: string) =>
  escape(text).replace(
    /\p{Extended_Pictographic}\uFE0F?/gu,
    (emoji) => `<img alt="${emoji}" src="/emoji.svg">`,
  );

function header(post: Omit<FakePost, "quote">, link: boolean): string {
  const name = `<div class="name"><span><span>${rich(post.name)}</span></span></div>`;
  const id = `<div><span>@${post.handle}</span></div>`;
  const time = `<time datetime="2026-12-28T03:00:00.000Z">12月28日</time>`;
  return link
    ? `<div data-testid="User-Name" class="row"><div class="shrink"><a role="link" href="/${post.handle}">${name}</a></div>
       <div class="row"><a role="link" href="/${post.handle}">${id}</a><span>·</span><a role="link" href="/${post.handle}/status/${post.id}">${time}</a></div></div>`
    : `<div data-testid="User-Name" class="row">${name}${id}${time}</div>`;
}

const photos = (post: Omit<FakePost, "quote">) =>
  Array.from(
    { length: post.images ?? 0 },
    (_, i) =>
      `<a href="/${post.handle}/status/${post.id}/photo/${i + 1}"><div data-testid="tweetPhoto"><img alt="画像" src="https://pbs.twimg.com/media/${post.id}-${i + 1}?format=jpg&amp;name=small"></div></a>`,
  ).join("");
const body = (post: Omit<FakePost, "quote">) =>
  `<div data-testid="tweetText">${rich(post.text)}</div><div class="photos">${photos(post)}</div>`;

const article = (post: FakePost) => `
  <div data-testid="cellInnerDiv" class="cell">
    <article data-testid="tweet" tabindex="0">
      <div class="avatar"></div>
      <div class="main">
        <div class="row between"><div class="row shrink">${header(post, true)}</div><button data-testid="caret" aria-label="もっと見る">…</button></div>
        ${body(post)}
        ${post.quote ? `<div role="link" tabindex="0" class="quote">${header(post.quote, false)}${body(post.quote)}</div>` : ""}
      </div>
    </article>
  </div>`;

const profileHeader = (profile: FakeProfile) => `
  <div class="column profile">
    <div data-testid="UserName" class="row"><div class="column"><div class="name big"><span>${rich(profile.name)}</span></div><div><span>@${profile.handle}</span></div></div></div>
    <div data-testid="UserDescription">${rich(profile.bio)}</div>
  </div>`;

const page = (
  content: string,
  background: string,
) => `<!doctype html><html lang="ja" style="font-size:15px"><head><meta charset="utf-8"><title>X</title><style>
  * { box-sizing: border-box } body { margin: 0; font: 15px/20px system-ui, sans-serif; background-color: ${background}; color: ${background === "rgb(255, 255, 255)" ? "#0f1419" : "#e7e9ea"} }
  a { color: inherit; text-decoration: none } button { font: inherit; background: none; border: 0; color: inherit }
  [data-testid=primaryColumn] { width: 600px; margin: auto; border-inline: 1px solid #8884; min-height: 100vh }
  .row { display: flex; gap: 4px; min-width: 0 } .shrink { min-width: 0; flex-shrink: 1 } .between { justify-content: space-between } .column { display: flex; flex-direction: column }
  .name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 700 } .name img, [data-testid=tweetText] img, [data-testid=UserDescription] img { height: 1.1em; vertical-align: -0.2em } .big { font-size: 20px; line-height: 24px }
  .cell { transform: translateY(0); border-bottom: 1px solid #8884 } article { display: flex; gap: 8px; padding: 12px 16px; cursor: pointer } .main { flex: 1; min-width: 0 }
  .avatar { width: 40px; height: 40px; border-radius: 50%; background: #8886; flex: none } [data-testid=tweetText], [data-testid=UserDescription] { white-space: pre-wrap; margin-block: 4px }
  .photos { display: flex; gap: 4px } .photos img { width: 160px; height: 200px; object-fit: cover; border-radius: 12px } .quote { border: 1px solid #8886; border-radius: 12px; padding: 8px } .profile { padding: 16px }
</style></head><body><div id="react-root"><main data-testid="primaryColumn">${content}</main></div><script>
  window.visited = []; window.shortcuts = [];
  document.getElementById("react-root").addEventListener("click", (event) => { if (event.target.closest("a")) event.preventDefault(); if (event.target.closest("article")) window.visited.push("post"); });
  document.addEventListener("keydown", (event) => { if (!event.target.closest("input, textarea")) window.shortcuts.push(event.key); });
</script></body></html>`;

/** お品書きの代わりの絵。色はポストごとに変える。 */
export function picture(id: string): string {
  const hue = [...id].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360;
  const rows = [0, 1, 2]
    .map(
      (i) =>
        `<rect x="60" y="${330 + i * 180}" width="150" height="150" rx="8" fill="hsl(${hue + i * 40} 55% 72%)"/><rect x="240" y="${350 + i * 180}" width="280" height="22" rx="4" fill="#5b4a3f"/><rect x="240" y="${395 + i * 180}" width="180" height="18" rx="4" fill="#b9a897"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900"><rect width="600" height="900" fill="#fffaf2"/><rect width="600" height="280" fill="hsl(${hue} 60% 62%)"/><text x="300" y="165" font-size="72" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui, sans-serif">お品書き</text>${rows}</svg>`;
}

export const LIGHT = "rgb(255, 255, 255)";
export const DARK = "rgb(0, 0, 0)";

export interface FakeXOptions {
  posts?: FakePost[];
  profiles?: FakeProfile[];
  background?: string;
}

/** x.com への通信を、すべて架空のページに差し替える。 */
export async function serveFakeX(context: BrowserContext, options: FakeXOptions): Promise<void> {
  const { posts = [], profiles = [], background = LIGHT } = options;
  await context.route("https://x.com/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/emoji.svg") {
      return route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.5" fill="#f5b83d"/></svg>',
      });
    }
    const profile = profiles.find((p) => `/${p.handle}` === pathname);
    const shown = profile ? posts.filter((post) => post.handle === profile.handle) : posts;
    const content = (profile ? profileHeader(profile) : "") + shown.map(article).join("");
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: page(content, background),
    });
  });
  await context.route("https://pbs.twimg.com/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: picture(new URL(route.request().url()).pathname.replace(/-\d+$/, "")),
    }),
  );
}
