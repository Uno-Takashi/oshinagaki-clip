import { stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import type { BrowserContext, Page } from "@playwright/test";

import { circle, placement } from "../support/circles";

import { expect, test } from "./extension";
import { serveFakePixiv } from "./fakePixiv";
import { serveFakeX } from "./fakeX";

const X_IMAGE = "https://pbs.twimg.com/media/neko-1?format=jpg&name=large";
const X_IMAGE_2 = "https://pbs.twimg.com/media/neko-2?format=jpg&name=large";
const CARD = "https://embed.pixiv.net/artwork.php?illust_id=20000001";
const CIRCLES = [
  circle({
    menus: [{ postId: "2000000000000000001", images: [X_IMAGE, X_IMAGE_2], postedAt: null }],
  }),
  circle({
    handle: "pixiv:10000001",
    name: "ひつじ",
    placements: [placement({ number: 9 })],
    menus: [{ postId: "pixiv:20000001", images: [CARD], postedAt: null }],
  }),
];

/** 手元に保存されている画像の URL。 */
const savedImages = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const opening = indexedDB.open("oshinagaki-clip-images");
        opening.addEventListener("error", () => reject(new Error("IndexedDB")));
        opening.addEventListener("success", () => {
          const keys = opening.result.transaction("full").objectStore("full").getAllKeys();
          keys.addEventListener("success", () => {
            opening.result.close();
            resolve(keys.result.map(String));
          });
        });
      }),
  );

/** 元の画像を読めなくする。読みに行ったものを返す。 */
async function goOffline(context: BrowserContext): Promise<string[]> {
  await context.unrouteAll();
  const asked: string[] = [];
  await context.route(/^https?:/, (route) => {
    asked.push(route.request().url());
    return route.abort();
  });
  return asked;
}

const goOnline = async (context: BrowserContext) => {
  await context.unrouteAll();
  await serveFakeX(context, {});
  await serveFakePixiv(context, {});
};

test("お品書きの画像を手元に保存し、元が消えても見られる", async ({ context, openList }) => {
  await goOnline(context);
  const page = await openList(CIRCLES);
  await expect.poll(() => savedImages(page)).toEqual([CARD, X_IMAGE, X_IMAGE_2]);

  const asked = await goOffline(context);
  await page.reload();
  const pictures = page.getByRole("listitem").getByRole("img");
  await expect(pictures).toHaveCount(2);
  for (const picture of await pictures.all()) {
    // oxlint-disable-next-line no-await-in-loop
    await expect(picture).toHaveAttribute("src", /^blob:/);
    // oxlint-disable-next-line no-await-in-loop
    await expect(picture).toHaveJSProperty("naturalWidth", 240);
  }
  await page.getByRole("button", { name: "ねこやまのお品書きを見る" }).click();
  const large = page.getByRole("dialog").getByRole("img");
  await expect(large).toHaveJSProperty("naturalWidth", 600);
  await page.getByRole("button", { name: "次の画像" }).click();
  await expect(large).toHaveAccessibleName("ねこやまのお品書き 2枚目");
  await expect(large).toHaveJSProperty("naturalWidth", 600);
  expect(asked).toEqual([]);

  await page.getByRole("button", { name: "このお品書きを削除" }).click();
  await expect.poll(() => savedImages(page)).toEqual([CARD]);
});

test("取れなかった画像は、次にリストを開いたときに取り直す", async ({ context, openList }) => {
  const asked = await goOffline(context);
  const page = await openList(CIRCLES);
  await expect.poll(() => new Set(asked).size).toBeGreaterThanOrEqual(3);
  expect(await savedImages(page)).toEqual([]);

  await goOnline(context);
  await page.reload();
  await expect.poll(() => savedImages(page)).toEqual([CARD, X_IMAGE, X_IMAGE_2]);
  await expect(page.getByRole("img", { name: "ねこやまのお品書きを見る" })).toHaveAttribute(
    "src",
    /^blob:/,
  );
});

test("画像の無いサークルと、読めなかった画像には「画像なし」と出す", async ({
  context,
  openList,
}, testInfo) => {
  await goOffline(context);
  const page = await openList([
    ...CIRCLES,
    circle({ handle: "usagi", name: "うさぎ", placements: [placement({ number: 5 })] }),
  ]);
  const none = (root: Page, name: string) =>
    root.getByRole("listitem").filter({ hasText: name }).getByText("画像なし");
  await expect(none(page, "うさぎ")).toBeVisible();
  await expect(none(page, "ねこやま")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // 読めなくても、開いて元のポストへ行ける。
  await page.getByRole("button", { name: /ねこやまのお品書きを見る/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("画像なし")).toBeVisible();
  await expect(dialog.getByRole("link", { name: "ポストを開く" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "エクスポート" }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name: "HTMLで保存" }).click(),
  ]);
  const path = testInfo.outputPath("list.html");
  await file.saveAs(path);
  const saved = await context.newPage();
  await saved.goto(pathToFileURL(path).href);
  await expect(none(saved, "うさぎ")).toBeVisible();
  await expect(none(saved, "ねこやま").first()).toBeVisible();
  expect((await new AxeBuilder({ page: saved }).analyze()).violations).toEqual([]);
});

test("100 件の画像を HTML に入れて、電波の無い所で開ける", async ({
  context,
  openList,
}, testInfo) => {
  // 200 枚を書き込むので、遅いディスクでは時間がかかる。
  test.slow();
  await goOnline(context);
  const many = Array.from({ length: 100 }, (_, i) =>
    circle({
      handle: `circle_${i}`,
      name: `サークル${i}`,
      placements: [placement({ block: i < 50 ? "ネ" : "ノ", number: (i % 50) + 1 })],
      menus: [
        {
          postId: String(i + 1),
          images: [
            X_IMAGE.replace("neko-1", `many${i}-1`),
            X_IMAGE.replace("neko-1", `many${i}-2`),
          ],
          postedAt: null,
        },
      ],
    }),
  );
  const list = await openList(many);
  await expect.poll(async () => (await savedImages(list)).length, { timeout: 30_000 }).toBe(200);

  const asked = await goOffline(context);
  await list.getByRole("button", { name: "エクスポート" }).click();
  const [file] = await Promise.all([
    list.waitForEvent("download"),
    list.getByRole("menuitem", { name: "HTMLで保存" }).click(),
  ]);
  await expect(list.getByText("HTMLを保存しました。")).toBeVisible();
  const path = testInfo.outputPath("list.html");
  await file.saveAs(path);
  expect((await stat(path)).size).toBeGreaterThan(200 * 1000);

  const page = await context.newPage();
  await page.goto(pathToFileURL(path).href);
  const row = page.getByRole("listitem").filter({ hasText: "サークル42" });
  const first = row.getByRole("img", { name: "サークル42のお品書き", exact: true });
  const second = row.getByRole("img", { name: "サークル42のお品書き 2枚目" });
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveJSProperty("naturalWidth", 600);
  await expect(second).toBeHidden();
  await expect(row.getByText("2 枚")).toBeVisible();
  await first.click();
  await expect(second).toBeVisible();
  await expect(second).toHaveJSProperty("naturalWidth", 600);
  expect((await first.boundingBox())?.width).toBeGreaterThan(300);
  // 画像を開いても、印は付かない。
  await expect(row.getByRole("checkbox")).not.toBeChecked();
  expect(asked).toEqual([]);
});
