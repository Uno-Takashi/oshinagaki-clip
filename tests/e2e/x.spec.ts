import AxeBuilder from "@axe-core/playwright";

import { expect, test } from "./extension";
import { DARK, type FakePost, LIGHT, serveFakeX } from "./fakeX";

const post = (over: Partial<FakePost> = {}): FakePost => ({
  id: "2000000000000000001",
  handle: "neko_yama",
  name: "ねこやま🐾@C109 3日目東2ネ03a",
  text: "お品書きです！よろしくお願いします",
  images: 2,
  ...over,
});

test.describe("ポスト", () => {
  test("1 回押すと、お品書きと一緒にリストに入る", async ({ context, page, stored }) => {
    await serveFakeX(context, { posts: [post()] });
    await page.goto("https://x.com/search");
    const button = page.getByRole("button", { name: /ねこやま🐾をお品書きリストに追加/ });
    await expect(button).toHaveText("3日目 東2 ネ03a");
    await button.click();

    await expect(page.getByRole("button", { name: /リスト済み/ })).toBeVisible();
    expect(await stored()).toMatchObject([
      {
        handle: "neko_yama",
        name: "ねこやま🐾",
        placements: [{ day: 3, area: "東", hall: 2, block: "ネ", number: 3, side: "a" }],
        menus: [
          {
            postId: "2000000000000000001",
            images: [
              "https://pbs.twimg.com/media/2000000000000000001-1?format=jpg&name=large",
              "https://pbs.twimg.com/media/2000000000000000001-2?format=jpg&name=large",
            ],
          },
        ],
      },
    ]);
    // ポスト全体のクリック（詳細への移動）は起きていない。
    expect(await page.evaluate("visited")).toEqual([]);
  });

  test("追加済みのサークルの別のポストは、お品書きに足す", async ({ context, page, stored }) => {
    const second = post({ id: "2000000000000000002", text: "追加のお知らせ", images: 1 });
    await serveFakeX(context, { posts: [post(), second] });
    await page.goto("https://x.com/search");
    await page
      .getByRole("button", { name: /お品書きリストに追加/ })
      .first()
      .click();
    await page.getByRole("button", { name: /のお品書きに追加/ }).click();

    await expect(page.getByRole("button", { name: /リスト済み/ })).toHaveCount(2);
    const [circle] = await stored();
    expect(circle?.["menus"]).toMatchObject([{ postId: second.id }, { postId: post().id }]);
  });

  test("名前に無ければ本文から読み、関係の無いポストには何も出さない", async ({
    context,
    page,
  }) => {
    await serveFakeX(context, {
      posts: [
        post({
          handle: "honbun",
          name: "くじら🐋",
          text: "#C109 お品書き\n12/31（木）3日目\n“西１ホール め35ab”",
        }),
        post({
          handle: "kankei_nai",
          name: "東くじら",
          text: "今日は火曜日。西へ10分歩いた",
          images: 1,
        }),
        post({ handle: "mukashi", name: "むかし@C107 西1ふ29a", text: "昔の写真", images: 1 }),
      ],
    });
    await page.goto("https://x.com/home");
    await expect(page.getByRole("button", { name: /お品書きリスト/ })).toHaveCount(1);
    await expect(page.getByRole("button", { name: /くじら🐋を/ })).toHaveText("3日目 西1 め35ab");
  });

  test("引用されたポストの人や画像を、投稿者のものと取り違えない", async ({
    context,
    page,
    stored,
  }) => {
    await serveFakeX(context, {
      posts: [
        post({
          text: "委託先です",
          images: 0,
          quote: post({ handle: "other", name: "ほか@C109 1日目東1ア01a", id: "3" }),
        }),
      ],
    });
    await page.goto("https://x.com/home");
    const buttons = page.getByRole("button", { name: /お品書きリスト/ });
    await expect(buttons).toHaveCount(1);
    await buttons.click();
    await expect.poll(stored).toMatchObject([{ handle: "neko_yama", menus: [] }]);
  });

  test("後から現れたポストと、書き変わった名前にも付いていく", async ({ context, page }) => {
    await serveFakeX(context, { posts: [post()] });
    await page.goto("https://x.com/home");
    await expect(page.getByRole("button", { name: /お品書きリスト/ })).toHaveCount(1);
    await page.evaluate(() => {
      const cell = document.querySelector('[data-testid="cellInnerDiv"]');
      const copy = cell?.cloneNode(true) as Element;
      copy.querySelector("oshinagaki-clip-button")?.remove();
      for (const link of copy.querySelectorAll("a")) {
        link.setAttribute("href", (link.getAttribute("href") ?? "").replace("neko_yama", "kujira"));
      }
      const name = copy.querySelector(".name span span");
      if (name) name.textContent = "くじら C109木曜 西さ-19a";
      cell?.after(copy);
    });
    const added = page.getByRole("button", { name: /くじらをお品書きリストに追加/ });
    await expect(added).toHaveText("3日目 西2 さ19a");
    await page.evaluate(() => {
      const name = document.querySelectorAll('[data-testid="User-Name"] .name span span')[1];
      if (name) name.textContent = "くじら C109水曜 西さ-19a";
    });
    await expect(added).toHaveText("2日目 西2 さ19a");
  });

  test("配置表と合わないときは、そのまま追加せずに確かめてもらう", async ({
    context,
    page,
    stored,
  }) => {
    await serveFakeX(context, { posts: [post({ name: "ねこ@C109 3日目 東2ア19a" })] });
    await page.goto("https://x.com/home");
    await page.getByRole("button", { name: /お品書きリストに追加/ }).click();
    await expect(page.getByText("公式の配置表では ア19 は 東1 です。")).toBeVisible();
    expect(await stored()).toEqual([]);
    await page.getByLabel("ホール").selectOption("東1");
    await page.getByRole("button", { name: "追加", exact: true }).click();
    await expect
      .poll(stored)
      .toMatchObject([{ placements: [{ hall: 1, block: "ア", number: 19 }] }]);
  });

  test("書かれたホールに無いブロックも見え、ホールを直しても残る", async ({ context, page }) => {
    await serveFakeX(context, { posts: [post({ name: "ねこ@C109 3日目 東1ネ03a" })] });
    await page.goto("https://x.com/home");
    await page.getByRole("button", { name: /お品書きリストに追加/ }).click();
    await expect(page.getByLabel("ブロック")).toHaveValue("ネ");
    await page.getByLabel("ホール").selectOption("東2");
    await expect(page.getByLabel("ブロック")).toHaveValue("ネ");
  });
});

test.describe("プロフィール", () => {
  test("キーボードで開き、閉じるとボタンに戻る", async ({ context, page }) => {
    await serveFakeX(context, {
      profiles: [{ handle: "neko_yama", name: "ねこ@C109 3日目", bio: "" }],
    });
    await page.goto("https://x.com/neko_yama");
    const button = page.getByRole("button", { name: /お品書きリストに追加/ });
    await button.press("Enter");
    await expect(page.getByLabel("作者")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("名前から読めれば、押すだけで入る", async ({ context, page, stored }) => {
    await serveFakeX(context, {
      profiles: [
        {
          handle: "neko_yama",
          name: "ねこやま@C109 1日目東ヌ37ab／2日目南S44ab",
          bio: "絵を描きます",
        },
      ],
    });
    await page.goto("https://x.com/neko_yama");
    await expect(page.getByRole("button", { name: /お品書きリスト/ })).toHaveText(
      "1日目 東2 ヌ37ab ほか1",
    );
    await page.getByRole("button", { name: /お品書きリスト/ }).click();
    await expect.poll(stored).toMatchObject([
      {
        placements: [
          { day: 1, area: "東", hall: 2 },
          { day: 2, area: "南", hall: 1, block: "s" },
        ],
        menus: [],
      },
    ]);
  });

  test("自己紹介からも読む", async ({ context, page }) => {
    await serveFakeX(context, {
      profiles: [
        {
          handle: "kujira",
          name: "くじら🐋",
          bio: "漫画を描きます。\nC109 2日目(水) 西2「あ73a」",
        },
      ],
    });
    await page.goto("https://x.com/kujira");
    await expect(page.getByRole("button", { name: /お品書きリスト/ })).toHaveText(
      "2日目 西2 あ73a",
    );
  });

  test("場所が無ければ、分かる分を入れたフォームで追加する", async ({ context, page, stored }) => {
    await serveFakeX(context, {
      profiles: [{ handle: "kujira", name: "くじら@C109 3日目", bio: "" }],
    });
    await page.goto("https://x.com/kujira");
    await page.getByRole("button", { name: /お品書きリスト/ }).click();
    await expect(page.getByRole("button", { name: "3日目(木)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.getByRole("button", { name: "追加", exact: true }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    await page.getByLabel("ホール").selectOption("南2");
    await page.getByLabel("ブロック").selectOption("c");
    await page.getByLabel("番号").fill("34");
    await page.getByRole("button", { name: "b", exact: true }).click();
    // 「n」は X ではポストの作成になる。フォームの中で打った文字は、X に届かない。
    await page.getByLabel("メモ").pressSequentially("new n");
    await page.getByRole("button", { name: "追加", exact: true }).click();

    await expect(page.getByRole("button", { name: /リスト済み/ })).toBeVisible();
    expect(await stored()).toMatchObject([
      {
        name: "くじら",
        memo: "new n",
        placements: [{ day: 3, area: "南", hall: 2, block: "c", number: 34, side: "b" }],
      },
    ]);
    expect(await page.evaluate("shortcuts")).toEqual([]);
  });

  test("追加済みなら、直すことも削除することもできる", async ({ context, page, stored }) => {
    await serveFakeX(context, {
      profiles: [{ handle: "neko_yama", name: "ねこ@C109 3日目東2ネ03a", bio: "" }],
    });
    await page.goto("https://x.com/neko_yama");
    await page.getByRole("button", { name: /お品書きリストに追加/ }).click();
    const saved = page.getByRole("button", { name: /リスト済み/ });
    await saved.click();
    await page.getByLabel("メモ").fill("新刊セット");
    await page.getByRole("button", { name: "保存" }).click();
    await expect
      .poll(stored)
      .toMatchObject([{ memo: "新刊セット", placements: [{ block: "ネ" }] }]);

    await saved.click();
    await page.getByRole("button", { name: "リストから削除" }).click();
    await page.getByRole("button", { name: "本当に削除" }).click();
    await expect(page.getByRole("button", { name: /お品書きリストに追加/ })).toBeVisible();
    expect(await stored()).toEqual([]);
  });

  test("暗い配色の X では、暗い配色で出す", async ({ context, page }) => {
    await serveFakeX(context, {
      background: DARK,
      profiles: [{ handle: "neko_yama", name: "ねこ@C109 3日目", bio: "" }],
    });
    await page.goto("https://x.com/neko_yama");
    await page.getByRole("button", { name: /お品書きリスト/ }).click();
    const popup = page.getByRole("dialog");
    await expect(popup).toBeVisible();
    expect(await popup.evaluate((e) => getComputedStyle(e).colorScheme)).toBe("dark");
  });
});

for (const [name, background] of [
  ["明るい", LIGHT],
  ["暗い", DARK],
] as const) {
  test(`差し込んだボタンとフォームに、axe の違反が無い（${name}配色）`, async ({
    context,
    page,
  }) => {
    await serveFakeX(context, {
      background,
      posts: [post(), post({ id: "2000000000000000002", handle: "kujira_b", name: "くじら@C109" })],
    });
    await page.goto("https://x.com/home");
    await page.getByRole("button", { name: /くじら@C109の場所を入れて/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(300);
    const { violations } = await new AxeBuilder({ page })
      .include("oshinagaki-clip-overlay")
      .include("oshinagaki-clip-button")
      .analyze();
    expect(violations).toEqual([]);
  });
}
