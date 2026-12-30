import { readFile } from "node:fs/promises";

import AxeBuilder from "@axe-core/playwright";

import { circle, placement, SAMPLES } from "../support/circles";

import { expect, test } from "./extension";
import { serveFakePixiv } from "./fakePixiv";
import { serveFakeX } from "./fakeX";

test.beforeEach(async ({ context }) => {
  await serveFakeX(context, {});
  await serveFakePixiv(context, {});
});

test("日ごとに分け、歩く順に並べる", async ({ openList }) => {
  const page = await openList(SAMPLES);
  await expect(page.getByRole("tab")).toHaveText([
    /1日目.*12\/29\(火\) 1件/,
    /2日目.*1件/,
    /3日目.*5件/,
  ]);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([/東1/, /東2/, /東7/, /西1/]);
  await expect(page.getByRole("listitem").locator("p").first()).toHaveText("ア19ab");
  await expect(page.getByRole("region", { name: "東2" }).getByRole("link")).toHaveText([
    /きつねうどん部/,
    /ねこやま/,
  ]);
});

test("回った印・優先は、開き直しても残る", async ({ openList, stored }) => {
  const page = await openList([circle()]);
  await page.getByRole("checkbox", { name: "ねこやまを回った" }).click();
  await page.getByRole("button", { name: "ねこやまを優先" }).click();
  await expect.poll(stored).toMatchObject([{ starred: true, placements: [{ done: true }] }]);
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "ねこやまを回った" })).toBeChecked();
  await expect(page.getByRole("button", { name: "ねこやまを優先" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("名前・場所・メモで探し、まだのものだけにできる", async ({ openList }) => {
  const page = await openList(SAMPLES);
  const search = page.getByRole("searchbox");
  await search.fill("ア４７");
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await search.fill("売り切れ");
  await expect(page.getByRole("link", { name: /ねこやま/ })).toBeVisible();
  await search.fill("");
  await page.getByRole("checkbox", { name: "まだのみ" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(4);
});

test("お品書きを大きく見て、めくり、削除できる", async ({ openList, stored }) => {
  const page = await openList([SAMPLES[0] ?? circle()]);
  await page.getByRole("button", { name: /お品書きを見る/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("1 / 3")).toBeVisible();
  await dialog.getByRole("button", { name: "次の画像" }).click();
  await expect(dialog.getByText("2 / 3")).toBeVisible();
  await expect(dialog.getByRole("link", { name: "ポストを開く" })).toHaveAttribute(
    "href",
    "https://x.com/neko_yama/status/2000000000000000001",
  );
  await dialog.getByRole("button", { name: "このお品書きを削除" }).click();
  await expect.poll(stored).toMatchObject([{ menus: [{ postId: "1999999999999999999" }] }]);
});

test("編集で、場所を増やせる", async ({ openList, stored }) => {
  const page = await openList([circle({ placements: [placement({ done: true })] })]);
  await page.getByRole("button", { name: "ねこやまを編集" }).click();
  await page.getByRole("button", { name: "場所を増やす" }).click();
  const second = page.getByRole("group", { name: "場所 2" });
  await second.getByRole("button", { name: "1日目(火)" }).click();
  await second.getByLabel("ホール").selectOption("西1");
  await second.getByLabel("ブロック").selectOption("め");
  await second.getByLabel("番号").fill("35");
  await page.getByRole("button", { name: "保存" }).click();
  await expect.poll(stored).toMatchObject([
    {
      placements: [
        { day: 1, block: "め", done: false },
        { day: 3, block: "ネ", done: true },
      ],
    },
  ]);
});

test("サークル名を足せる。削除は、アイコンを 2 回押す", async ({ openList, stored }) => {
  const page = await openList([circle()]);
  await page.getByRole("button", { name: "ねこやまを編集" }).click();
  await expect(page.getByLabel("作者")).toHaveValue("ねこやま");
  await page.getByLabel("サークル名").fill("ねこまんま");
  await page.getByRole("button", { name: "保存" }).click();
  await expect(page.getByRole("listitem")).toContainText("ねこまんま");
  await page.getByRole("searchbox").fill("まんま");
  await expect(page.getByRole("listitem")).toHaveCount(1);

  await page.getByRole("button", { name: "ねこやまを編集" }).click();
  const remove = page.getByRole("button", { name: "リストから削除" });
  await expect(remove).toHaveText("");
  await remove.click();
  expect(await stored()).toHaveLength(1);
  await page.getByRole("button", { name: "本当に削除" }).click();
  await expect.poll(stored).toEqual([]);
});

test("金額を入れると合計が出て、押すとおつりの出ない枚数が分かる", async ({ openList, stored }) => {
  const page = await openList([
    circle(),
    circle({ handle: "kujira", name: "くじら", placements: [placement({ number: 4 })] }),
    circle({ handle: "tanuki", name: "たぬき", placements: [placement({ number: 5 })] }),
    circle({ handle: "usagi", name: "うさぎ", placements: [placement({ day: 1, amount: 700 })] }),
  ]);
  const amount = (name: string) => page.getByRole("combobox", { name: `${name}の金額（円）` });
  await amount("ねこやま").fill("1500");
  await expect(page.getByRole("button", { name: "合計 1,500円" })).toBeVisible();
  await amount("くじら").fill("８００");
  await amount("たぬき").fill("500円");
  await expect(amount("ねこやま")).toHaveValue("1,500");
  await page.getByRole("button", { name: "合計 2,800円" }).click();
  await expect(page.getByRole("dialog").getByRole("row")).toHaveText([
    /3日目\s*全日/,
    /千円札\s*1枚\s*1枚/,
    /500円玉\s*3枚\s*4枚/,
    /100円玉\s*3枚\s*5枚/,
    /合計\s*2,800円\s*3,500円/,
  ]);
  await page.keyboard.press("Escape");

  await amount("たぬき").fill("たくさん");
  await expect(amount("たぬき")).toHaveAttribute("aria-invalid", "true");
  await page.reload();
  await expect(amount("たぬき")).toHaveValue("500");
  await amount("たぬき").fill("");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "合計 2,300円" })).toBeVisible();
  expect(await stored()).toHaveLength(4);
});

test("金額の欄に入ると、よくある金額から選べる。ほかの金額も打てる", async ({
  openList,
  stored,
}) => {
  const page = await openList([circle()]);
  const field = page.getByRole("combobox", { name: "ねこやまの金額（円）" });
  const choices = page.getByRole("option");
  const saved = () =>
    stored().then(([c]) => (c as { placements: { amount: number }[] }).placements[0]?.amount);
  await expect(field).toHaveValue("");
  await expect(field).toHaveAttribute("placeholder", "0");
  await expect(choices).toHaveCount(0);

  await field.click();
  await expect(choices).toHaveText(["500円", "1,000円", "1,500円", "2,000円", "5,000円"]);
  // 開いた候補は `body` 直下に出るので、ランドマークの外になる。
  const list = new AxeBuilder({ page }).include("[role=listbox]").disableRules("region");
  expect((await list.analyze()).violations).toEqual([]);
  await choices.filter({ hasText: "1,000円" }).click();
  await expect(field).toHaveValue("1,000");
  await expect(choices).toHaveCount(0);
  await expect.poll(saved).toBe(1000);

  // 打ち始めると閉じて、空にするとまた出る。
  await field.fill("");
  await expect(choices).toHaveCount(5);
  await field.fill("1230");
  await expect(choices).toHaveCount(0);
  await expect.poll(saved).toBe(1230);
  // Esc は候補を閉じるだけで、もう一度押しても金額は消えない。
  await field.click();
  await expect(choices).toHaveCount(5);
  await page.keyboard.press("Escape");
  await expect(choices).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(field).toHaveValue("1230");

  // キーボードだけでも選べる。
  await page.getByRole("button", { name: "ねこやまを編集" }).focus();
  await page.keyboard.press("Tab");
  await expect(choices).toHaveCount(5);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue("1,000");
  await expect.poll(saved).toBe(1000);
});

test("お品書きを見ながら金額を入れられる", async ({ openList }) => {
  const page = await openList(SAMPLES);
  await page.getByRole("button", { name: "ねこやま🐾のお品書きを見る" }).click();
  const field = page.getByRole("dialog").getByRole("combobox");
  await expect(field).toHaveValue("1,500");
  await field.click();
  await page.getByRole("option", { name: "2,000円" }).click();
  await expect(field).toHaveValue("2,000");
  // 1 回目の Esc は候補を閉じるだけ。
  await field.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("option")).toHaveCount(0);
  await expect(field).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const inRow = page.getByRole("combobox", { name: "ねこやま🐾の金額（円）" });
  await expect(inRow).toHaveValue("2,000");

  // Tab で入ると全部が選ばれているので、そのまま打ち直せる。
  await page.getByRole("button", { name: "ねこやま🐾を編集" }).focus();
  await page.keyboard.press("Tab");
  await expect(inRow).toBeFocused();
  await page.keyboard.type("1200");
  await expect(inRow).toHaveValue("1200");
  await page.keyboard.press("Tab");
  await expect(inRow).toHaveValue("1,200");
});

test("保存した HTML は、それだけで開けて、印が残る", async ({ context, openList }, testInfo) => {
  const list = await openList(SAMPLES);
  await list.getByRole("button", { name: "エクスポート" }).click();
  const [file] = await Promise.all([
    list.waitForEvent("download"),
    list.getByRole("menuitem", { name: "HTMLで保存" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("お品書き-C109.html");
  const path = testInfo.outputPath("list.html");
  await file.saveAs(path);

  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`file://${path}`);
  await page.getByRole("radio", { name: /3日目/ }).check();
  await expect(page.getByRole("listitem")).toHaveCount(5);
  await expect(page.getByText("5件中 1件まわった")).toBeVisible();
  await page.getByRole("checkbox", { name: /ねこやま/ }).check();
  await page.getByRole("checkbox", { name: /くじら/ }).uncheck();
  await page.reload();
  await page.getByRole("radio", { name: /3日目/ }).check();
  await expect(page.getByRole("checkbox", { name: /ねこやま/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /くじら/ })).not.toBeChecked();
  await page.getByRole("checkbox", { name: "まだのみ" }).check();
  await expect(page.getByRole("listitem")).toHaveCount(4);
  await page.getByText("合計 2,800円").click();
  await expect(page.getByRole("row", { name: "500円玉 3枚" })).toBeVisible();
  await expect(page.getByText("印を保存できません")).toBeHidden();
  for (const colorScheme of ["light", "dark"] as const) {
    // oxlint-disable-next-line no-await-in-loop
    await page.emulateMedia({ colorScheme });
    // oxlint-disable-next-line no-await-in-loop
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test("別のタブで足したものが、すぐ現れる", async ({ context, openList }) => {
  const page = await openList();
  await expect(page.getByText("3日目のサークルは、まだありません")).toBeVisible();
  await context
    .serviceWorkers()[0]
    ?.evaluate((added) => chrome.storage.local.set({ "circle:C109:neko_yama": added }), circle());
  await expect(page.getByRole("link", { name: /ねこやま/ })).toBeVisible();
});

test("保存した JSON が読み込める", async ({ openList, stored }) => {
  const page = await openList(SAMPLES);
  const before = await stored();
  const save = async (item: string) => {
    await page.getByRole("button", { name: "エクスポート" }).click();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: item }).click(),
    ]);
    return readFile(await file.path(), "utf8");
  };
  const csv = await save("CSVで保存");
  expect(csv.split("\r\n")).toHaveLength(SAMPLES.length + 3);
  const backup = await save("JSONで保存");

  await page.evaluate(() => chrome.storage.local.clear());
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await page.getByLabel("JSON のファイル").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(backup),
  });
  await expect(page.getByText(`${SAMPLES.length}件を読み込みました。`)).toBeVisible();
  expect(await stored()).toEqual(before);

  await page.getByLabel("JSON のファイル").setInputFiles({
    name: "other.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"a":1}'),
  });
  await expect(
    page.getByText("このファイルは、お品書きクリップで保存した JSON ではありません。"),
  ).toBeVisible();
  expect(await stored()).toEqual(before);
});

test("開催中はその日を、閉会の後は次の日を開く", async ({ openList }) => {
  const selected = async (now: string) =>
    (await openList(SAMPLES, now)).getByRole("tab", { selected: true });
  await expect(await selected("2026-12-20T12:00:00+09:00")).toHaveText(/1日目/);
  await expect(await selected("2026-12-30T10:00:00+09:00")).toHaveText(/2日目/);
  await expect(await selected("2026-12-30T16:30:00+09:00")).toHaveText(/3日目/);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`axe の違反が無い（${colorScheme}）`, async ({ openList }) => {
    const page = await openList(SAMPLES);
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const violations = async () => (await new AxeBuilder({ page }).analyze()).violations;
    expect(await violations()).toEqual([]);
    await page.getByRole("button", { name: "ねこやま🐾を編集" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await violations()).toEqual([]);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "ねこやま🐾のお品書きを見る" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await violations()).toEqual([]);
  });
}
