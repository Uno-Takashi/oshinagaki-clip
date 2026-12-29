import { describe, expect, it } from "vitest";

import { type ParsedPlacement, parsePlacements } from "@/domain/parser";

import { NAMES, NOTHING } from "./corpus";

const compact = (p: ParsedPlacement) =>
  [
    p.day ?? "?",
    p.area ?? "?",
    p.hall ?? "?",
    p.block ?? "?",
    String(p.number).padStart(2, "0"),
    p.side,
    p.consigned ? "委" : "",
  ].join("");
const read = (text: string) => parsePlacements(text).placements.map(compact).join(" ");

describe("実際の書き方", () => {
  it.each(NAMES)("$text", ({ text, expected }) => {
    expect(read(text)).toBe(expected);
  });

  it.each(NAMES.filter((sample) => sample.name !== undefined))(
    "$text の名前は $name",
    ({ text, name }) => {
      expect(parsePlacements(text).name).toBe(name);
    },
  );

  it.each(NOTHING)("読み取らない: %s", (text) => {
    expect(read(text)).toBe("");
    expect(parsePlacements(text).name).toBe(text);
  });
});

describe("日付だけの名前", () => {
  it("場所が無くても、日付は分かる", () => {
    const text = "ねこ★【C109現地委託】固定ポスト見てね！１日目２日目３日目";
    expect(parsePlacements(text)).toMatchObject({ placements: [], days: [1, 2, 3] });
    expect(parsePlacements("ねこ@C109 3日目")).toMatchObject({ days: [3], name: "ねこ" });
  });
});

describe("本文", () => {
  it("改行と引用符で分かれた日付と場所を結び付ける", () => {
    const text =
      "【#C109 ねこのお品書き🍝】\n\n12/31（木）コミケ3日目\n“西１ホール め35ab”\n\n新刊は漫画です！";
    expect(read(text)).toBe("3西1め35ab");
  });

  it("値段やページ数を配置と取り違えない", () => {
    expect(read("C109 3日目 東2ネ03a 新刊 B5/40P 1,000円 A4 12枚 a5")).toBe("3東2ネ03a");
  });

  it("繰り返し書かれた同じ場所は 1 つにする", () => {
    expect(read("C109 3日目 東2ネ03 です。3日目(木) 東2 ネ-03ab でお待ちしています")).toBe(
      "3東2ネ03ab",
    );
  });
});

describe("日付", () => {
  const day = (text: string) =>
    parsePlacements(`ねこ@C109 ${text} 東ア01a`).placements.map((p) => p.day);

  it.each([
    "3日目",
    "３日目",
    "三日目",
    "第3日目",
    "③日目",
    "❸日目",
    "木曜",
    "木曜日",
    "(木)",
    "（木）",
    "【木】",
    "㈭",
    "木",
    "12/31",
    "12/31(木)",
    "12月31日",
    "31日",
    "31日(木)",
    "31(木)",
    "2026/12/31",
    "12.31",
    "最終日",
    "大晦日",
    "Day3",
    "DAY 3",
    "3rd day",
    "Thu",
    "Thursday",
    "3日",
  ])("%s は 3日目", (text) => {
    expect(day(text)).toEqual([3]);
  });

  it.each([
    ["1・3日目", [1, 3]],
    ["1日目・2日目", [1, 2]],
    ["1〜3日目", [1, 2, 3]],
    ["1-2日目", [1, 2]],
    ["12/29〜12/31", [1, 2, 3]],
    ["12/29・31", [1, 3]],
    ["火・木曜", [1, 3]],
    ["1日目(火)・3日目(木)", [1, 3]],
    ["全日", [1, 2, 3]],
    ["初日", [1]],
  ])("%s は %j", (text, expected) => {
    expect(day(text)).toEqual(expected);
  });

  it("ほかの月の 30 日は、2日目ではない", () => {
    expect(parsePlacements("11月30日発売 C109").days).toEqual([]);
    expect(parsePlacements("12/25発売 C109").days).toEqual([]);
  });

  it("n日目 と曜日が食い違えば、n日目 を採って知らせる", () => {
    const [placement] = parsePlacements("ねこ@C109 3日目(水) 東ア01a").placements;
    expect(placement?.day).toBe(3);
    expect(placement?.warnings).toEqual(["day-conflict"]);
  });
});

describe("配置表", () => {
  const first = (text: string) => parsePlacements(text).placements[0];

  it("書かれていない地区とホールを補い、補ったと示す", () => {
    expect(first("C109 3日目 ウ17ab")).toMatchObject({
      area: "東",
      hall: 1,
      inferred: ["area", "hall"],
    });
    expect(first("C109 3日目 東ウ17ab")).toMatchObject({ hall: 1, inferred: ["hall"] });
    expect(first("C109 3日目 東1ウ17ab")).toMatchObject({ inferred: [], warnings: [] });
  });

  it.each([
    ["東ア39a", 1],
    ["東ア40a", 2],
    ["東ア56a", 2],
    ["東ア57a", 3],
    ["東ア95a", 3],
    ["東ス01a", 1],
    ["東セ01a", 2],
    ["東ハ01a", 2],
    ["東ヒ01a", 3],
    ["東ヨ01a", 3],
    ["東W01a", 7],
    ["西ち01a", 2],
    ["西つ01a", 1],
    ["西め01a", 1],
    ["南a32a", 2],
    ["南a33a", 1],
    ["南j01a", 2],
    ["南k01a", 1],
    ["南t01a", 1],
  ])("%s は %i ホール", (text, hall) => {
    expect(first(`C109 3日目 ${text}`)?.hall).toBe(hall);
  });

  it("ホールが食い違えば、書かれたまま残して知らせる", () => {
    expect(first("C109 3日目 東2ア19a")).toMatchObject({ hall: 2, warnings: ["hall-mismatch"] });
  });

  it("配置表に無ければ知らせる", () => {
    expect(first("C109 3日目 東ア96a")).toMatchObject({ hall: null, warnings: ["not-on-layout"] });
    expect(first("C109 3日目 東4ア01a")).toMatchObject({ hall: 4, warnings: ["hall-mismatch"] });
  });
});

describe("開催", () => {
  it("過去の開催だけなら、そうと分かる", () => {
    expect(parsePlacements("ねこ/C107西1火ふ29a_へ02a")).toMatchObject({
      mentioned: false,
      pastEvent: 107,
    });
  });

  it.each([
    "C109",
    "Ｃ１０９",
    "c109",
    "冬コミ",
    "冬ｺﾐ",
    "コミケ",
    "コミックマーケット109",
    "コミケ109",
    "Comiket109",
  ])("%s は今回のコミケ", (text) => {
    expect(parsePlacements(`ねこ@${text}`)).toMatchObject({ mentioned: true, pastEvent: null });
  });

  it.each(["ねこ", "ABC109", "夏コミ", "C108"])("%s は今回のコミケではない", (text) => {
    expect(parsePlacements(text).mentioned).toBe(false);
  });
});
