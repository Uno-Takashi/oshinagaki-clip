import type { Area, Day, Side } from "../event";

export interface Placement {
  day: Day;
  area: Area;
  hall: number;
  block: string;
  number: number;
  side: Side;
  /** 委託。本人のスペースではない。 */
  consigned: boolean;
  /** 回った。 */
  done: boolean;
  /** 使う金額（円）。0 は、まだ入れていない。 */
  amount: number;
}

/** お品書きのポストか作品。 */
export interface Menu {
  /** X のポストの番号か、`pixiv:<作品の番号>`。 */
  postId: string;
  images: string[];
  postedAt: string | null;
}

export interface Circle {
  /** X の ID か、`pixiv:<番号>`。 */
  handle: string;
  event: string;
  /** 作者。表示名から配置の部分を除いたもの。 */
  name: string;
  /** サークル名。無ければ空。 */
  circleName: string;
  /** 1 つ以上。歩く順。 */
  placements: Placement[];
  /** 新しい順。 */
  menus: Menu[];
  memo: string;
  starred: boolean;
  addedAt: string;
  updatedAt: string;
}
