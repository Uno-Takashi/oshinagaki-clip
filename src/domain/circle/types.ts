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
}

/** お品書きのポスト。 */
export interface Menu {
  postId: string;
  images: string[];
  postedAt: string | null;
}

export interface Circle {
  handle: string;
  event: string;
  name: string;
  /** 1 つ以上。歩く順。 */
  placements: Placement[];
  /** 新しい順。 */
  menus: Menu[];
  memo: string;
  starred: boolean;
  addedAt: string;
  updatedAt: string;
}
