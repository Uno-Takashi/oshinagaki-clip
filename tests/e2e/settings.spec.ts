import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { circle, placement } from "../support/circles";

import { expect, test } from "./extension";
import { serveFakePixiv } from "./fakePixiv";
import { serveFakeX } from "./fakeX";

const JAPANESE = /[ぁ-んァ-ヶ一-龠、。（）]/;
/** 日本語が残ってよいもの: ブロックのかなと、言語の選択肢。 */
const KEPT = /ネ\d\d\w*|ネ(?=\n|$)|日本語|言語/g;

const isDark = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).colorScheme === "dark");

/** 見えている文字と、読み上げる名前・説明・入力の例。 */
const textsOf = (root: Locator) =>
  root.evaluate((element) => {
    const found = [(element as HTMLElement).innerText];
    for (const node of [element, ...element.querySelectorAll("*")]) {
      for (const name of ["aria-label", "title", "alt", "placeholder"]) {
        const value = node.getAttribute(name);
        if (value) found.push(value);
      }
    }
    return found.join("\n");
  });

const expectEnglish = async (root: Locator) => {
  // かなだけの選択肢（ブロック）は、会場の表示と同じなので訳さない。
  const lines = (await textsOf(root)).replace(KEPT, "").split("\n");
  expect(lines.filter((line) => JAPANESE.test(line) && !/^\s*[ぁ-んァ-ヶ]\s*$/.test(line))).toEqual(
    [],
  );
};

const ENGLISH_CIRCLE = circle({
  name: "Neko",
  circleName: "Nekomanma",
  memo: "New book",
  placements: [placement({ amount: 1500 }), placement({ day: 1, consigned: true })],
  menus: [
    {
      postId: "2000000000000000001",
      images: ["https://pbs.twimg.com/media/a?format=jpg&name=large"],
      postedAt: "2026-12-27T12:00:00.000Z",
    },
  ],
});

test.beforeEach(async ({ context }) => {
  await serveFakeX(context, {});
  await serveFakePixiv(context, {});
});

test("配色を選べて、開き直しても残る。システムに合わせることもできる", async ({ openList }) => {
  const page = await openList([circle()]);
  await page.emulateMedia({ colorScheme: "light" });
  const choose = async (name: string) => {
    await page.getByRole("button", { name: "設定" }).click();
    await page.getByRole("menuitemradio", { name }).click();
    await page.keyboard.press("Escape");
  };
  expect(await isDark(page)).toBe(false);
  await choose("ダーク");
  await expect.poll(() => isDark(page)).toBe(true);
  await page.reload();
  await expect.poll(() => isDark(page)).toBe(true);

  await page.emulateMedia({ colorScheme: "dark" });
  await choose("ライト");
  await expect.poll(() => isDark(page)).toBe(false);

  await choose("システムに合わせる");
  await expect.poll(() => isDark(page)).toBe(true);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => isDark(page)).toBe(false);
});

test("英語にすると、リストのどこにも日本語の文言が残らない", async ({ openList }) => {
  const page = await openList([ENGLISH_CIRCLE]);
  const body = page.locator("body");
  await page.getByRole("button", { name: "設定" }).click();
  await page.getByRole("menuitemradio", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("Oshinagaki Clip");
  await expectEnglish(body);
  // 開いたメニューは `body` 直下に出るので、ランドマークの外になる。
  const menu = new AxeBuilder({ page }).include("[role=menu]").disableRules("region");
  expect((await menu.analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await expect(page.getByRole("heading", { name: /East Hall 2/ })).toBeVisible();
  await page.getByRole("button", { name: "Export" }).click();
  await expectEnglish(body);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Total ¥1,500" }).click();
  await expectEnglish(body);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Edit Neko" }).click();
  await page.getByRole("button", { name: "Add another space" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expectEnglish(body);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Show the menu of Neko" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectEnglish(body);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /Day 2/ }).click();
  await expect(page.getByText("No circles for Day 2 yet")).toBeVisible();
  await expectEnglish(body);

  // どちらの言語の書き方でも探せる。
  await page.getByRole("tab", { name: /Day 3/ }).click();
  for (const query of ["East 2", "東2"]) {
    // oxlint-disable-next-line no-await-in-loop
    await page.getByRole("searchbox").fill(query);
    // oxlint-disable-next-line no-await-in-loop
    await expect(page.getByRole("listitem")).toHaveCount(1);
  }
});

test("言語は、開いている X のボタンにもすぐ届く", async ({ context, page, openList }) => {
  await serveFakeX(context, {
    posts: [
      { id: "1", handle: "neko_yama", name: "Neko@C109 3日目東2ネ03a", text: "hi" },
      { id: "2", handle: "kujira", name: "Kujira@C109 3日目", text: "hi" },
    ],
  });
  await page.goto("https://x.com/home");
  await expect(page.getByRole("button", { name: /リストに追加/ })).toHaveText([
    "3日目 東2 ネ03a",
    "3日目 場所を入れる",
  ]);

  const list = await openList();
  await list.getByRole("button", { name: "設定" }).click();
  await list.getByRole("menuitemradio", { name: "English" }).click();
  await expect(page.locator("oshinagaki-clip-button").getByRole("button")).toHaveText([
    "Day 3 East 2 ネ03a",
    "Day 3: add space",
  ]);
  await page.bringToFront();
  await page.getByRole("button", { name: /enter the space of Kujira/ }).click();
  const form = page.getByRole("dialog");
  await expect(form).toBeVisible();
  await expectEnglish(form);
});
