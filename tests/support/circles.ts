import type { Circle, Placement } from "@/domain/circle";

export const placement = (over: Partial<Placement> = {}): Placement => ({
  day: 3,
  area: "東",
  hall: 2,
  block: "ネ",
  number: 3,
  side: "a",
  consigned: false,
  done: false,
  amount: 0,
  ...over,
});

export const circle = (over: Partial<Circle> = {}): Circle => ({
  handle: "neko_yama",
  event: "C109",
  name: "ねこやま",
  circleName: "",
  placements: [placement()],
  menus: [],
  memo: "",
  starred: false,
  addedAt: "2026-12-28T00:00:00.000Z",
  updatedAt: "2026-12-28T00:00:00.000Z",
  ...over,
});

const menu = (postId: string, images = 1) => ({
  postId,
  images: Array.from(
    { length: images },
    (_, i) => `https://pbs.twimg.com/media/${postId}-${i + 1}?format=jpg&name=large`,
  ),
  postedAt: "2026-12-27T12:00:00.000Z",
});

/** 画面の確認に使う、架空のサークル。 */
export const SAMPLES: Circle[] = [
  circle({
    name: "ねこやま🐾",
    menus: [menu("2000000000000000001", 2), menu("1999999999999999999", 1)],
    placements: [placement({ amount: 1500 })],
    memo: "新刊セット\n売り切れ注意",
    starred: true,
  }),
  circle({
    handle: "kujira_b",
    name: "くじら🐋",
    circleName: "海辺同好会",
    placements: [
      placement({
        day: 1,
        area: "南",
        hall: 2,
        block: "c",
        number: 34,
        side: "b",
        amount: 1000,
      }),
      placement({ hall: 1, block: "ア", number: 19, side: "ab", done: true }),
    ],
    menus: [menu("2000000000000000003", 1)],
  }),
  circle({
    handle: "tanuki_d",
    name: "たぬき印刷所",
    placements: [placement({ area: "東", hall: 7, block: "A", number: 26, amount: 800 })],
    menus: [menu("2000000000000000005", 4)],
  }),
  circle({
    handle: "pixiv:10000001",
    name: "ひつじ",
    placements: [
      placement({ area: "西", hall: 1, block: "め", number: 35, side: "ab", consigned: true }),
    ],
    menus: [
      {
        postId: "pixiv:20000001",
        images: ["https://embed.pixiv.net/artwork.php?illust_id=20000001"],
        postedAt: "2026-12-27T12:00:00.000Z",
      },
    ],
    memo: "既刊だけ",
  }),
  circle({
    handle: "kitsune_k",
    name: "きつねうどん部",
    placements: [placement({ hall: 2, block: "ア", number: 47, side: "ab", amount: 500 })],
    menus: [menu("2000000000000000007", 1)],
  }),
  circle({
    handle: "usagi_u",
    name: "うさぎ",
    placements: [placement({ day: 2, area: "西", hall: 2, block: "あ", number: 73, side: "a" })],
    menus: [menu("2000000000000000009", 1)],
  }),
];
