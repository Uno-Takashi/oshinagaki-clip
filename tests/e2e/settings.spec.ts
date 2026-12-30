import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";

import { MESSAGES } from "@/domain/i18n";
import { LANGUAGES, type LanguageSetting } from "@/domain/settings";

import { circle, placement } from "../support/circles";
import { leftovers } from "../support/leftovers";

import { expect, test } from "./extension";
import { serveFakePixiv } from "./fakePixiv";
import { serveFakeX } from "./fakeX";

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

const expectTranslated = async (root: Locator, language: LanguageSetting) => {
  expect(leftovers(language, await textsOf(root))).toEqual([]);
};

const LATIN_CIRCLE = circle({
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

for (const language of ["en", "zh-CN", "ko", "de"] as const) {
  const t = MESSAGES[language];

  test(`${LANGUAGES[language]}にすると、リストのどこにも日本語の文言が残らず、狭い画面でもはみ出さない`, async ({
    openList,
  }) => {
    const page = await openList([LATIN_CIRCLE]);
    // サイドパネルの一番狭い幅。
    await page.setViewportSize({ width: 360, height: 800 });
    const body = page.locator("body");
    const check = async () => {
      await expectTranslated(body, language);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    };
    const press = (name: string) => page.getByRole("button", { name, exact: true }).click();

    await press("設定");
    await page.getByRole("menuitemradio", { name: LANGUAGES[language] }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page).toHaveTitle("Oshinagaki Clip");
    await check();
    // 開いたメニューは `body` 直下に出るので、ランドマークの外になる。
    const menu = new AxeBuilder({ page }).include("[role=menu]").disableRules("region");
    expect((await menu.analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await expect(page.getByRole("heading", { name: t.hallHeading("東", 2) })).toBeVisible();
    await press(t.export.title);
    await check();
    await page.keyboard.press("Escape");
    await press(`${t.total} ${t.yen(1500)}`);
    await check();
    await page.keyboard.press("Escape");
    await press(t.screen.editOf("Neko"));
    await press(t.form.addPlace);
    await press(t.save);
    await expect(page.getByRole("alert")).toBeVisible();
    await check();
    await page.keyboard.press("Escape");
    await press(t.screen.showMenu("Neko"));
    await expect(page.getByRole("dialog")).toBeVisible();
    await check();
    await page.keyboard.press("Escape");
    await page.getByRole("tab", { name: t.day(2) }).click();
    await expect(page.getByText(t.screen.emptyTitle(2))).toBeVisible();
    await check();

    // どの言語の書き方でも探せる。
    await page.getByRole("tab", { name: t.day(3) }).click();
    for (const query of [t.hall("東", 2), "東2", "East 2"]) {
      // oxlint-disable-next-line no-await-in-loop
      await page.getByRole("searchbox").fill(query);
      // oxlint-disable-next-line no-await-in-loop
      await expect(page.getByRole("listitem")).toHaveCount(1);
    }
  });
}

test.describe("英語のブラウザ", () => {
  test.use({ locale: "en-US" });

  test("ブラウザの言語に関わらず、初めは日本語。選択肢は 5 つの言語だけ", async ({ openList }) => {
    const page = await openList([circle()]);
    expect(await page.evaluate(() => navigator.language)).toBe("en-US");
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    await page.getByRole("button", { name: "設定" }).click();
    await expect(page.getByRole("menuitemradio")).toHaveText([
      "システムに合わせる",
      "ライト",
      "ダーク",
      ...Object.values(LANGUAGES),
    ]);
    await expect(page.getByRole("menuitemradio", { name: "日本語" })).toBeChecked();
  });
});

for (const language of ["en", "zh-CN", "ko", "de"] as const) {
  const t = MESSAGES[language];

  test(`${LANGUAGES[language]}は、開いている X のボタンにもすぐ届く`, async ({
    context,
    page,
    openList,
  }) => {
    await serveFakeX(context, {
      posts: [
        { id: "1", handle: "neko_yama", name: "Neko@C109 3日目東2ネ03a", text: "hi" },
        { id: "2", handle: "kujira", name: "Kujira@C109 3日目", text: "hi" },
      ],
    });
    await page.goto("https://x.com/home");
    const buttons = page.locator("oshinagaki-clip-button").getByRole("button");
    await expect(buttons).toHaveText(["3日目 東2 ネ03a", "3日目 場所を入れる"]);

    const list = await openList();
    await list.getByRole("button", { name: "設定" }).click();
    await list.getByRole("menuitemradio", { name: LANGUAGES[language] }).click();
    await expect(buttons).toHaveText([
      `${t.day(3)} ${t.hall("東", 2)} ネ03a`,
      t.button.fillIn([3]),
    ]);
    await page.bringToFront();
    await buttons.last().click();
    const form = page.getByRole("dialog");
    await expect(form).toBeVisible();
    await expectTranslated(form, language);
    for (const button of await buttons.all()) {
      // oxlint-disable-next-line no-await-in-loop
      const label = (await button.getAttribute("aria-label")) ?? "";
      expect(leftovers(language, label.replace("ネ03a", ""))).toEqual([]);
    }
  });
}
