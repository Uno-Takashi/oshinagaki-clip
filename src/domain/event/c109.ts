import type { ComiketEvent } from "./types";

/**
 * コミックマーケット109。
 * 日程: https://www.comiket.co.jp/info-a/C109/C109Info.html
 * ブロック: https://www.comiket.co.jp/info-c/C109/C109genre.html の「ホール別ジャンル配置」
 */
export const C109: ComiketEvent = {
  id: "C109",
  number: 109,
  nickname: "冬コミ",
  year: 2026,
  hours: "10:30〜16:00",
  days: [
    { day: 1, monthDay: "12-29", weekday: "火" },
    { day: 2, monthDay: "12-30", weekday: "水" },
    { day: 3, monthDay: "12-31", weekday: "木" },
  ],
  halls: [
    {
      area: "東",
      hall: 1,
      ranges: [{ blocks: "ア", from: 1, to: 39 }, { blocks: "イウエオカキクケコサシス" }],
    },
    {
      area: "東",
      hall: 2,
      ranges: [{ blocks: "ア", from: 40, to: 56 }, { blocks: "セソタチツテトナニヌネノハ" }],
    },
    {
      area: "東",
      hall: 3,
      ranges: [{ blocks: "ア", from: 57, to: 95 }, { blocks: "ヒフヘホマミムメモヤユヨ" }],
    },
    { area: "東", hall: 7, ranges: [{ blocks: "ABCDEFGHIJKLMNOPQRSTUVW" }] },
    { area: "西", hall: 1, ranges: [{ blocks: "つてとなにぬねのはひふへほまみむめ" }] },
    { area: "西", hall: 2, ranges: [{ blocks: "あいうえおかきくけこさしすせそたち" }] },
    { area: "南", hall: 1, ranges: [{ blocks: "a", from: 33, to: 54 }, { blocks: "klmnopqrst" }] },
    { area: "南", hall: 2, ranges: [{ blocks: "a", from: 1, to: 32 }, { blocks: "bcdefghij" }] },
  ],
};
