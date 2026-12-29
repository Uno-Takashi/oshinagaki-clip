export type Area = "東" | "西" | "南";
export type Day = 1 | 2 | 3;
export type Side = "a" | "b" | "ab" | "";
export type Weekday = "月" | "火" | "水" | "木" | "金" | "土" | "日";

export const AREAS: readonly Area[] = ["東", "西", "南"];

export interface EventDay {
  day: Day;
  /** 例: "12-31" */
  monthDay: string;
  weekday: Weekday;
}

/** 1 つのホールにある、続いたブロック。`from`〜`to` は、ブロックが 2 つのホールに分かれるときの番号の範囲。 */
export interface BlockRange {
  blocks: string;
  from?: number;
  to?: number;
}

export interface Hall {
  area: Area;
  hall: number;
  ranges: readonly BlockRange[];
}

/** 1 回の開催。開催ごとに違うことは、すべてここに書く（憲章 VII）。 */
export interface ComiketEvent {
  id: string;
  number: number;
  /** 例: "冬コミ" */
  nickname: string;
  year: number;
  hours: string;
  days: readonly EventDay[];
  /** 歩く順。 */
  halls: readonly Hall[];
}
