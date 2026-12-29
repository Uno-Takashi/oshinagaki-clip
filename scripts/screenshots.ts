/**
 * README の画像を撮る。`pnpm build` の後に `node scripts/screenshots.ts`。人もポストも作品も架空。
 * 日本語のフォントの無い環境では、FONTCONFIG_FILE などで用意してから使う。
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { chromium } from "@playwright/test";

import { type FakeWork, serveFakePixiv } from "../tests/e2e/fakePixiv.ts";
import { DARK, type FakePost, LIGHT, serveFakeX } from "../tests/e2e/fakeX.ts";
import { pictureSvg } from "../tests/e2e/picture.ts";
import { SAMPLES } from "../tests/support/circles.ts";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const shot = (name: string) => path.join(root, "docs/images", `${name}.png`);

const posts: FakePost[] = [
  {
    id: "2000000000000000011",
    handle: "neko_yama",
    name: "ねこやま🐾@C109 3日目東2ネ03a",
    text: "お品書きです！よろしくお願いします",
    images: 2,
  },
  {
    id: "2000000000000000013",
    handle: "kujira_b",
    name: "くじら商会🐋",
    text: "#C109 お品書き\n12/31（木）コミケ3日目\n“西１ホール め35ab”",
    images: 1,
  },
  {
    id: "2000000000000000015",
    handle: "tanuki_d",
    name: "たぬき印刷所＠C109木曜東A26a",
    text: "新刊のサンプルです",
    images: 1,
  },
  { id: "2000000000000000017", handle: "usagi_u", name: "うさぎ", text: "今日の夕飯はうどん" },
];
const profiles = [
  { handle: "kitsune_k", name: "きつねうどん部🦊@C109 3日目", bio: "うどんの本を作っています。" },
];

const works: FakeWork[] = [
  {
    id: "20000001",
    title: "【C109】お品書き",
    author: { id: "10000001", name: "ひつじ＠三日目西あ73a" },
  },
  {
    id: "20000002",
    title: "C109新刊サンプル",
    author: { id: "10000002", name: "かもめ🌊3日目南2a20ab" },
  },
  { id: "20000003", title: "夕焼け", author: { id: "10000003", name: "うさぎ" } },
];

// 文字の入ったお品書きの絵。拡張機能は SVG を縮められないので、先に PNG にする。
const painter = await (await chromium.launch()).newPage({ viewport: { width: 600, height: 900 } });
const painted = new Map<string, Promise<Buffer>>();
let last: Promise<unknown> = Promise.resolve();
const paint = (id: string): Promise<Buffer> => {
  const known = painted.get(id);
  if (known) return known;
  const next = last.then(async () => {
    await painter.setContent(`<style>body { margin: 0 }</style>${pictureSvg(id)}`);
    return painter.screenshot();
  });
  last = next;
  painted.set(id, next);
  return next;
};

const context = await chromium.launchPersistentContext("", {
  channel: "chromium",
  locale: "ja-JP",
  deviceScaleFactor: 2,
  viewport: { width: 640, height: 940 },
  args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
});
const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
const list = `chrome-extension://${new URL(worker.url()).host}/list.html`;
const page = await context.newPage();

for (const [name, background] of [
  ["x-light", LIGHT],
  ["x-dark", DARK],
] as const) {
  await context.unrouteAll();
  await serveFakeX(context, { posts, profiles, background, paint });
  await page.goto("https://x.com/home");
  await page.getByRole("button", { name: /ねこやま.*リストに追加/ }).click();
  await page.getByRole("button", { name: /リスト済み/ }).waitFor();
  await page.mouse.move(0, 0);
  await page.screenshot({ path: shot(name) });
  await worker.evaluate(() => chrome.storage.local.clear());
}

await serveFakePixiv(context, { works, paint });
await page.setViewportSize({ width: 660, height: 330 });
await page.goto("https://www.pixiv.net/tags/C109");
await page.getByRole("button", { name: /ひつじ.*リストに追加/ }).click();
await page.getByRole("button", { name: /リスト済み/ }).waitFor();
await page.mouse.move(0, 0);
await page.screenshot({ path: shot("pixiv-light") });
await worker.evaluate(() => chrome.storage.local.clear());

await page.goto("https://x.com/kitsune_k");
await page.setViewportSize({ width: 640, height: 640 });
await page.getByRole("button", { name: /リストに追加/ }).click();
await page.getByRole("dialog").waitFor();
await page.waitForTimeout(300);
await page.screenshot({ path: shot("profile-dark") });

await worker.evaluate(
  (items) => chrome.storage.local.set(items),
  Object.fromEntries(SAMPLES.map((c) => [`circle:C109:${c.handle}`, c])),
);
/** 見えている画像が、どれも手元に保存されるまで待つ。 */
const saved = () =>
  page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLImageElement>("li img")].every(
      (image) => image.src.startsWith("blob:") && image.complete,
    ),
  );
await page.clock.setFixedTime("2026-12-31T09:00:00+09:00");
await page.setViewportSize({ width: 400, height: 860 });
for (const colorScheme of ["light", "dark"] as const) {
  await page.emulateMedia({ colorScheme });
  await page.goto(list);
  await page.getByRole("listitem").first().waitFor();
  await saved();
  await page.screenshot({ path: shot(`list-${colorScheme}`) });
}
await page.emulateMedia({ colorScheme: "light" });
await page.getByRole("button", { name: /^合計/ }).click();
await page.getByRole("dialog").waitFor();
await page.waitForTimeout(300);
await page.screenshot({ path: shot("total") });
await page.keyboard.press("Escape");

// 保存した HTML。スマートフォンの幅で見る。
await page.getByRole("button", { name: "エクスポート" }).click();
const [file] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("menuitem", { name: "HTMLで保存" }).click(),
]);
const html = await readFile(await file.path(), "utf8");
await context.route("https://checklist.test/", (route) =>
  route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
);
await page.setViewportSize({ width: 400, height: 860 });
for (const colorScheme of ["light", "dark"] as const) {
  await page.emulateMedia({ colorScheme });
  await page.goto("https://checklist.test/");
  await page.getByRole("radio", { name: /3日目/ }).check();
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: shot(`checklist-${colorScheme}`) });
}
await page.emulateMedia({ colorScheme: "light" });
await page.setViewportSize({ width: 1120, height: 720 });
await page.goto("about:blank");
await page.goto(`${list}#tab`);
await page.getByRole("listitem").first().waitFor();
await saved();
await page.screenshot({ path: shot("list-wide") });
await context.close();
await painter.context().browser()?.close();
