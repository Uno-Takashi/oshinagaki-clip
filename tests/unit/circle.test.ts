import { describe, expect, it } from "vitest";

import { createCircleList } from "@/application/circleList";
import {
  findCircle,
  fromJson,
  readCandidate,
  toCircle,
  toCsv,
  toEntries,
  toJson,
  toText,
} from "@/domain/circle";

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

describe("書き出し", () => {
  it("テキストは、日とホールごとに見出しを付ける", () => {
    expect(toText(toEntries(SAMPLES))).toMatchInlineSnapshot(`
      "■ C109 1日目 12/29(火)
      【南2】
      ☐ 南2 c34b くじら商会（海辺同好会）

      ■ C109 2日目 12/30(水)
      【西2】
      ☐ 西2 あ73a うさぎ

      ■ C109 3日目 12/31(木)
      【東1】
      ☑ 東1 ア19ab くじら商会（海辺同好会）
      【東2】
      ☐ 東2 ア47ab きつねうどん部
      ☐ 東2 ネ03a ★ねこやま🐾
          新刊セット 1500円 / 売り切れ注意
      【東7】
      ☐ 東7 A26a たぬき印刷所
      【西1】
      ☐ 西1 め35ab ひつじ（委託）
          既刊だけ
      "
    `);
  });

  it("CSV は、数式と区切り文字を無害にする", () => {
    const csv = toCsv(toEntries([circle({ name: '=HYPERLINK("x")', memo: "a,b\nc" })]));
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

describe("保存されたものの検査", () => {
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
