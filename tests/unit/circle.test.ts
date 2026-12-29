import { describe, expect, it } from "vitest";

import { createCircleList } from "@/application/circleList";
import {
  cashFor,
  DENOMINATIONS,
  findCircle,
  fromJson,
  parseAmount,
  readCandidate,
  toCircle,
  toCsv,
  toEntries,
  toHtml,
  toJson,
  toText,
} from "@/domain/circle";

import { en } from "@/domain/i18n/en";
import { ja } from "@/domain/i18n/ja";

import { circle, placement, SAMPLES } from "../support/circles";
import { memoryRepository } from "../support/memoryRepository";

const NOW = "2026-12-29T00:00:00.000Z";

describe("候補の読み取り", () => {
  it("名前を優先し、無ければ本文を使う", () => {
    expect(readCandidate("ねこ@C109 3日目東2ネ03a", "C109 1日目東ア01a").ready).toMatchObject([
      { day: 3, block: "ネ" },
    ]);
    expect(readCandidate("ねこ", "C109 1日目東ア01a").ready).toMatchObject([
      { day: 1, block: "ア" },
    ]);
  });

  it("片方に日付、もう片方に場所しか無ければ合わせる", () => {
    expect(readCandidate("ねこ@C109 3日目", "場所は 東2ネ03a です").ready).toMatchObject([
      { day: 3, block: "ネ" },
    ]);
    expect(readCandidate("ねこ@冬コミ 東2ネ03a", "12/31に参加します").ready).toMatchObject([
      { day: 3, block: "ネ" },
    ]);
  });

  it("揃っていなければ、分かる分だけを下書きにする", () => {
    expect(readCandidate("ねこ@C109-2日目南29ab", "")).toMatchObject({
      ready: [],
      draft: { day: 2, area: "南", number: 29 },
    });
    expect(readCandidate("ねこ@C109 3日目", "")).toMatchObject({
      ready: [],
      draft: null,
      days: [3],
      related: true,
    });
  });

  it("コミケの話でなければ、関係無いとする", () => {
    expect(readCandidate("ねこ", "今日の夕飯").related).toBe(false);
    expect(readCandidate("ねこ", "コミケ楽しかった！").related).toBe(false);
    expect(readCandidate("ねこ@C107 西1ふ29a", "").related).toBe(false);
    expect(readCandidate("ねこ", "C109 のお品書きです").related).toBe(true);
    expect(readCandidate("ねこ@C109", "おはよう").related).toBe(true);
  });
});

describe("リスト", () => {
  it("同じサークルは 1 件にまとめ、印・メモ・優先を残す", async () => {
    const known = circle({ memo: "メモ", starred: true, placements: [placement({ done: true })] });
    const repository = memoryRepository([known]);
    const list = createCircleList(repository, () => NOW);
    const menu = { postId: "2", images: [], postedAt: null };
    await list.add({
      handle: "NEKO_yama",
      name: "ねこ改",
      placements: [placement({ side: "ab" }), placement({ day: 1 })],
      menu,
    });
    expect(await repository.list()).toMatchObject([
      {
        name: "ねこ改",
        memo: "メモ",
        starred: true,
        addedAt: known.addedAt,
        updatedAt: NOW,
        placements: [
          { day: 1, done: false },
          { day: 3, side: "ab", done: true },
        ],
        menus: [menu],
      },
    ]);
  });

  it("お品書きは同じポストを重ねず、新しい順に並べる", async () => {
    const repository = memoryRepository();
    const list = createCircleList(repository, () => NOW);
    for (const postId of ["999", "1000", "999"]) {
      // oxlint-disable-next-line no-await-in-loop
      await list.add({
        handle: "neko",
        name: "ねこ",
        placements: [placement()],
        menu: { postId, images: [], postedAt: null },
      });
    }
    expect((await repository.list())[0]?.menus.map((m) => m.postId)).toEqual(["1000", "999"]);
  });

  it("編集で a/b を狭められ、変えない場所の印は残る", async () => {
    const repository = memoryRepository([
      circle({ placements: [placement({ side: "ab", done: true }), placement({ day: 1 })] }),
    ]);
    await createCircleList(repository).edit("neko_yama", {
      placements: [placement({ side: "b" })],
    });
    expect((await repository.list())[0]?.placements).toEqual([
      placement({ side: "b", done: true }),
    ]);
  });

  it("歩く順に並べる", () => {
    const order = [
      placement({ day: 1, area: "南", hall: 2, block: "b", number: 1 }),
      placement({ day: 2, hall: 1, block: "ア", number: 9 }),
      placement({ day: 2, hall: 1, block: "ア", number: 10 }),
      placement({ day: 2, hall: 1, block: "イ", number: 1 }),
      placement({ day: 2, hall: 7, block: "A", number: 1 }),
      placement({ day: 2, area: "西", hall: 1, block: "つ", number: 1 }),
      placement({ day: 2, area: "西", hall: 2, block: "あ", number: 1 }),
      placement({ day: 2, area: "南", hall: 1, block: "a", number: 40 }),
    ];
    const entries = toEntries(
      order.toReversed().map((p, i) => circle({ handle: `c${i}`, placements: [p] })),
    );
    expect(entries.map((e) => e.placement)).toEqual(order);
  });
});

describe("金額", () => {
  it.each([
    ["1500", 1500],
    ["１，５００円", 1500],
    ["¥ 1,500", 1500],
    ["", 0],
    ["1500.5", null],
    ["-100", null],
    ["千円", null],
    ["1000000", null],
  ])("%s を読む", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it("枚数は、合計ではなく 1 件ずつ崩して足す", () => {
    expect(cashFor([1500, 800, 500])).toEqual([1, 3, 3, 0, 0, 0, 0]);
    expect(cashFor([2800])).toEqual([2, 1, 3, 0, 0, 0, 0]);
    expect(cashFor([])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it("枚数の金額は、いつも合計と一致する", () => {
    const amounts = Array.from({ length: 200 }, (_, i) => (i * 7919) % 20_000);
    const paid = cashFor(amounts).reduce(
      (total, count, i) => total + count * (DENOMINATIONS[i] ?? 0),
      0,
    );
    expect(paid).toBe(amounts.reduce((a, b) => a + b, 0));
  });

  it("追加や読み込みで、手元の金額を失わない", async () => {
    const repository = memoryRepository([circle({ placements: [placement({ amount: 500 })] })]);
    const list = createCircleList(repository, () => NOW);
    await list.add({ handle: "neko_yama", name: "ねこ", placements: [placement()], menu: null });
    await list.importJson(
      toJson([circle({ circleName: "控え", placements: [placement({ amount: 900 })] })], NOW),
    );
    expect(await repository.list()).toMatchObject([
      { circleName: "控え", placements: [{ amount: 500 }] },
    ]);
    await list.edit("neko_yama", { placements: [placement({ amount: 0 })] });
    expect(await repository.list()).toMatchObject([{ placements: [{ amount: 0 }] }]);
  });
});

describe("X と pixiv の同じサークル", () => {
  const saved = [circle({ placements: [placement({ side: "ab" })] })];
  it("別のサイトなら、スペースが重なれば同じとみなす", () => {
    expect(findCircle(saved, "pixiv:1", [placement({ side: "a" })])).toBe(saved[0]);
    expect(findCircle(saved, "pixiv:1", [placement({ day: 1 })])).toBeNull();
    expect(
      findCircle([circle({ placements: [placement({ side: "b" })] })], "pixiv:1", [placement()]),
    ).toBeNull();
  });
  it("同じサイトなら、ID だけで見分ける", () => {
    expect(findCircle(saved, "kujira_b", [placement({ side: "a" })])).toBeNull();
    expect(findCircle(saved, "NEKO_YAMA", [])).toBe(saved[0]);
  });
});

describe("HTML", () => {
  const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

  it("日とホールごとに並べ、印と金額を写す", () => {
    const page = parse(toHtml(toEntries(SAMPLES), ja));
    expect([...page.querySelectorAll("section h2")].map((e) => e.textContent)).toEqual([
      "1日目 12/29(火)",
      "2日目 12/30(水)",
      "3日目 12/31(木)",
    ]);
    const third = page.querySelector('[data-day="3"]');
    expect([...(third?.querySelectorAll("li b") ?? [])].map((e) => e.textContent)).toEqual([
      "ア19ab",
      "ア47ab",
      "ネ03a",
      "A26a",
      "め35ab",
    ]);
    expect(third?.querySelectorAll("[data-mark][checked]")).toHaveLength(1);
    expect(third?.querySelector("summary")?.textContent).toBe("合計 2,800円");
    expect([...(third?.querySelectorAll("tr") ?? [])].map((e) => e.textContent)).toEqual([
      "千円札1枚",
      "500円玉3枚",
      "100円玉3枚",
    ]);
  });

  it("名前とメモの HTML は、文字のまま出す", () => {
    const evil = "<img src=x onerror=alert(1)>\"'&</script>";
    const page = parse(
      toHtml(toEntries([circle({ name: evil, circleName: evil, memo: evil })]), ja),
    );
    expect(page.querySelectorAll("img")).toHaveLength(0);
    expect(page.querySelectorAll("script")).toHaveLength(1);
    expect(page.querySelector(".more p")?.textContent).toBe(evil);
    expect(page.querySelector("li label")?.textContent).toContain(`${evil}（${evil}）`);
  });
});

describe("エクスポート", () => {
  it("テキストは、日とホールごとに見出しを付ける", () => {
    expect(toText(toEntries(SAMPLES), ja)).toMatchInlineSnapshot(`
      "■ C109 1日目 12/29(火) 合計 1,000円
      【南2】
      ☐ 南2 c34b くじら🐋（海辺同好会） 1,000円

      ■ C109 2日目 12/30(水)
      【西2】
      ☐ 西2 あ73a うさぎ

      ■ C109 3日目 12/31(木) 合計 2,800円
      【東1】
      ☑ 東1 ア19ab くじら🐋（海辺同好会）
      【東2】
      ☐ 東2 ア47ab きつねうどん部 500円
      ☐ 東2 ネ03a ★ねこやま🐾 1,500円
          新刊セット / 売り切れ注意
      【東7】
      ☐ 東7 A26a たぬき印刷所 800円
      【西1】
      ☐ 西1 め35ab ひつじ（委託）
          既刊だけ
      "
    `);
  });

  it("CSV は、数式と区切り文字を無害にする", () => {
    const csv = toCsv(toEntries([circle({ name: '=HYPERLINK("x")', memo: "a,b\nc" })]), ja);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain('"a,b\nc"');
    expect(csv.startsWith("\uFEFF日,")).toBe(true);
  });

  it("JSON は、読み込むと元に戻る", () => {
    expect(fromJson(toJson(SAMPLES, NOW))).toEqual(SAMPLES);
  });

  it("読み込むと、今のリストに足される", async () => {
    const repository = memoryRepository([
      circle({ memo: "手元", placements: [placement({ done: true })] }),
    ]);
    const imported = [
      circle({ memo: "控え", placements: [placement(), placement({ day: 1 })] }),
      circle({ handle: "kujira" }),
    ];
    expect(await createCircleList(repository).importJson(toJson(imported, NOW))).toBe(2);
    expect(await repository.list()).toMatchObject([
      { memo: "手元", placements: [{ day: 1 }, { day: 3, done: true }] },
      { handle: "kujira" },
    ]);
  });

  it.each([
    "",
    "{",
    "[]",
    "null",
    '{"format":"other","circles":[]}',
    '{"format":"oshinagaki-clip"}',
  ])("控えでないもの（%s）は読み込まない", (text) => {
    expect(fromJson(text)).toBeNull();
  });
});

describe("英語のエクスポート", () => {
  const entries = toEntries([
    circle({
      name: "Neko",
      circleName: "Nekomanma",
      placements: [placement({ consigned: true, amount: 1500 })],
    }),
  ]);
  it("テキスト", () => {
    expect(toText(entries, en)).toMatchInlineSnapshot(`
      "■ C109 Day 3 12/31 (Thu) Total ¥1,500
      [East Hall 2]
      ☐ East 2 ネ03a Neko (Nekomanma) (Consigned) ¥1,500
      "
    `);
  });
  it("CSV", () => {
    expect(toCsv(entries, en)).toMatchInlineSnapshot(`
      "﻿Day,Date,Hall,Space,Creator,Circle name,ID,Priority,Visited,Consigned,Amount,Notes,Profile,Menus
      Day 3,12/31 (Thu),East 2,ネ03a,Neko,Nekomanma,neko_yama,,,Consigned,1500,,https://x.com/neko_yama,
      "
    `);
  });
  it("HTML に日本語の文言が残らない。ブロックのかなは会場の表示なので残す", () => {
    const page = new DOMParser().parseFromString(toHtml(entries, en), "text/html");
    expect(page.documentElement.lang).toBe("en");
    page.querySelector("script")?.remove();
    const text = `${page.title} ${page.body.textContent}`.replaceAll("ネ03a", "");
    expect(text).toContain("Nekomanma");
    expect(text).not.toMatch(/[ぁ-んァ-ヶ一-龠、。（）]/);
  });
});

describe("保存されたものの検査", () => {
  it("金額とサークル名の無い、前の版のものも読む", () => {
    const { circleName: _, ...old } = circle();
    const placements = old.placements.map(({ amount: __, ...p }) => p);
    expect(toCircle({ ...old, placements })).toEqual(circle());
  });

  it.each([-1, 1.5, 1_000_000, "500", null])("金額が %s なら、入れていないものとする", (amount) => {
    expect(
      toCircle({ ...circle(), placements: [{ ...placement(), amount }] })?.placements[0]?.amount,
    ).toBe(0);
  });

  it.each([
    ["ID が不正", { handle: "../evil" }],
    ["ほかの開催", { event: "C107" }],
    ["配置が無い", { placements: [] }],
    ["配置が壊れている", { placements: [{ day: 9 }] }],
  ])("%s なら捨てる", (_, over) => {
    expect(toCircle({ ...circle(), ...over })).toBeNull();
  });

  it("X の画像でない URL は落とす", () => {
    const menus = [
      { postId: "1", images: ["https://example.com/a.png", "javascript:alert(1)"], postedAt: "x" },
    ];
    expect(toCircle({ ...circle(), menus })?.menus).toEqual([
      { postId: "1", images: [], postedAt: null },
    ]);
  });
});
