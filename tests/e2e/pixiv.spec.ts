import AxeBuilder from "@axe-core/playwright";

import { circle, placement } from "../support/circles";

import { expect, test } from "./extension";
import { type FakeUser, serveFakePixiv } from "./fakePixiv";

const NEKO: FakeUser = { id: "10000001", name: "ねこやま＠三日目東２ネ03a" };
const KUJIRA: FakeUser = { id: "10000002", name: "くじら" };
const USAGI: FakeUser = { id: "10000003", name: "うさぎ C109 2日目西あ73a", bio: "絵を描きます" };
const MENU = { id: "20000001", title: "【C109】お品書き", author: NEKO };

for (const signedIn of [false, true]) {
  test(`作品の一覧で、配置を書いた作者にだけ出す（${signedIn ? "ログイン中" : "未ログイン"}）`, async ({
    context,
    page,
    stored,
  }) => {
    await serveFakePixiv(context, {
      signedIn,
      works: [
        { ...MENU, pages: 2 },
        { id: "20000002", title: "ふつうの絵", author: NEKO },
        { id: "20000003", title: "夕焼け", author: KUJIRA },
      ],
    });
    await page.goto("https://www.pixiv.net/tags/C109");
    const buttons = page.getByRole("button", { name: /ねこやまをお品書きリストに追加/ });
    await expect(buttons).toHaveText(["3日目 東2 ネ03a", "3日目 東2 ネ03a"]);
    await expect(page.getByRole("button")).toHaveCount(2);

    // お品書きでない作品からは、場所だけが入る。
    await buttons.nth(1).click();
    await expect.poll(stored).toMatchObject([{ handle: "pixiv:10000001", menus: [] }]);
    await page.getByRole("button", { name: /お品書きを追加/ }).click();
    await expect.poll(stored).toMatchObject([
      {
        name: "ねこやま",
        placements: [{ day: 3, area: "東", hall: 2, block: "ネ", number: 3, side: "a" }],
        menus: [
          {
            postId: "pixiv:20000001",
            images: ["https://embed.pixiv.net/artwork.php?illust_id=20000001"],
          },
        ],
      },
    ]);
    await expect(page.getByRole("button", { name: /リスト済み/ })).toHaveCount(2);
  });
}

test("作品のページでは、説明とタグからも読む", async ({ context, page, stored }) => {
  await serveFakePixiv(context, {
    works: [
      {
        ...MENU,
        author: KUJIRA,
        caption: "3日目 東2 ネ03a でお待ちしています",
        tags: ["C109", "お品書き"],
      },
    ],
  });
  await page.goto("https://www.pixiv.net/artworks/20000001");
  const button = page.getByRole("button", { name: /くじらをお品書きリストに追加/ });
  await expect(button).toHaveCount(1);
  await button.click();
  await expect.poll(stored).toMatchObject([
    {
      handle: "pixiv:10000002",
      menus: [{ postId: "pixiv:20000001", postedAt: "2026-12-28T03:00:00.000Z" }],
    },
  ]);
});

test("プロフィールには、いつも出す", async ({ context, page, stored }) => {
  await serveFakePixiv(context, { users: [KUJIRA] });
  await page.goto("https://www.pixiv.net/users/10000002");
  await page.getByRole("button", { name: /くじらの場所を入れて/ }).click();
  await page.getByRole("button", { name: "2日目(水)" }).click();
  await page.getByLabel("ホール").selectOption("西2");
  await page.getByLabel("ブロック").selectOption("あ");
  await page.getByLabel("番号").fill("73");
  await page.getByRole("combobox", { name: "金額" }).click();
  const choice = page.getByRole("option", { name: "1,500円" });
  // ページに差し込むものにも、枠と影が付く。
  await expect(page.locator("[data-slot=autocomplete-content]")).not.toHaveCSS(
    "box-shadow",
    "none",
  );
  await choice.click();
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await expect
    .poll(stored)
    .toMatchObject([
      { handle: "pixiv:10000002", name: "くじら", placements: [{ block: "あ", amount: 1500 }] },
    ]);
});

test("読み込み直さずに移っても、前の人の名前を使わない", async ({ context, page }) => {
  await serveFakePixiv(context, { users: [NEKO, USAGI] });
  await page.goto("https://www.pixiv.net/users/10000001");
  await expect(page.getByRole("button")).toHaveText("3日目 東2 ネ03a");
  const seen = await page.evaluate(async () => {
    const texts = new Set<string>();
    const look = () => {
      const button = document
        .querySelector("oshinagaki-clip-button")
        ?.shadowRoot?.querySelector("button");
      if (location.pathname === "/users/10000003") texts.add(button?.textContent ?? "");
    };
    const timer = setInterval(look, 10);
    await (window as unknown as { go: (path: string) => Promise<void> }).go("/users/10000003");
    await new Promise((resolve) => setTimeout(resolve, 300));
    clearInterval(timer);
    return [...texts];
  });
  expect(seen.filter((text) => text !== "").at(-1)).toBe("2日目 西2 あ73a");
  await expect(page.getByRole("button")).toHaveText("2日目 西2 あ73a");
});

test("X で追加したサークルは、同じスペースなら 1 件にまとめる", async ({
  context,
  page,
  openList,
  stored,
}) => {
  await serveFakePixiv(context, { works: [MENU] });
  const list = await openList([circle({ placements: [placement({ side: "ab" })] })]);
  await page.goto("https://www.pixiv.net/artworks/20000001");
  await page.getByRole("button", { name: /お品書きを追加: ねこやまの/ }).click();
  await expect
    .poll(stored)
    .toMatchObject([{ handle: "neko_yama", menus: [{ postId: "pixiv:20000001" }] }]);
  await expect(page.getByRole("button", { name: /リスト済み/ })).toBeVisible();
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await list.getByRole("button", { name: /お品書きを見る/ }).click();
  await expect(list.getByRole("link", { name: "作品を開く" })).toHaveAttribute(
    "href",
    "https://www.pixiv.net/artworks/20000001",
  );
});

for (const dark of [false, true]) {
  test(`axe の違反が無い（${dark ? "暗い" : "明るい"}配色）`, async ({ context, page }) => {
    await serveFakePixiv(context, { dark, users: [KUJIRA] });
    await page.goto("https://www.pixiv.net/users/10000002");
    await page.getByRole("button", { name: /くじらの場所を入れて/ }).click();
    const popup = page.getByRole("dialog");
    await expect(popup).toBeVisible();
    expect(await popup.evaluate((e) => getComputedStyle(e).colorScheme)).toBe(
      dark ? "dark" : "light",
    );
    await page.waitForTimeout(300);
    const { violations } = await new AxeBuilder({ page })
      .include("oshinagaki-clip-overlay")
      .include("oshinagaki-clip-button")
      .analyze();
    expect(violations).toEqual([]);
  });
}
