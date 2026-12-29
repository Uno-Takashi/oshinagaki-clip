import type { Area, Day, Side } from "../event";

/**
 * - `day-conflict`: 日付の言い換えが食い違う（「3日目(水)」）
 * - `not-on-layout`: 配置表に無いブロックか番号
 * - `hall-mismatch`: 書かれたホールが、配置表のホールと違う
 */
export type Warning = "day-conflict" | "not-on-layout" | "hall-mismatch";

export interface ParsedPlacement {
  day: Day | null;
  area: Area | null;
  hall: number | null;
  block: string | null;
  number: number;
  side: Side;
  consigned: boolean;
  /** 書かれておらず、配置表から補った項目。 */
  inferred: ("area" | "hall")[];
  warnings: Warning[];
}

export interface ParseResult {
  /** 今回のコミケへの言及がある。 */
  mentioned: boolean;
  /** 今回への言及は無く、ほかの回の番号だけが書かれている。 */
  pastEvent: number | null;
  placements: ParsedPlacement[];
  /** 書かれている日。場所と結び付かなかったものも含む。 */
  days: Day[];
  /** 配置の部分を除いた名前。 */
  name: string;
}
