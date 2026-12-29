import { type Placement } from "@/domain/circle";
import { type Area, CURRENT_EVENT, type Day, hallOf, type Side } from "@/domain/event";
import type { Messages } from "@/domain/i18n";
import type { ParsedPlacement } from "@/domain/parser";

/** 入力の途中の配置。 */
export interface PlacementDraft {
  id: string;
  day: Day | null;
  /** 例: "東2"。選んでいなければ空。 */
  hall: string;
  block: string;
  number: string;
  side: Side;
  consigned: boolean;
  amount: number;
}

let count = 0;
const nextId = () => `placement-${(count += 1)}`;

export const HALLS = CURRENT_EVENT.halls.map((h) => ({ ...h, label: `${h.area}${h.hall}` }));

export function toDraft(
  p: Partial<Placement | ParsedPlacement>,
  day: Day | null = null,
): PlacementDraft {
  const hall = HALLS.find((h) => h.area === p.area && h.hall === p.hall);
  return {
    id: nextId(),
    day: p.day ?? day,
    hall: hall?.label ?? "",
    block: (hall && p.block) ?? "",
    number: p.number === undefined ? "" : String(p.number).padStart(2, "0"),
    side: p.side ?? "",
    consigned: p.consigned ?? false,
    amount: "amount" in p ? (p.amount ?? 0) : 0,
  };
}

function parts(draft: PlacementDraft): { area: Area; hall: number; number: number } | null {
  const hall = HALLS.find((h) => h.label === draft.hall);
  const number = Number(draft.number.normalize("NFKC"));
  if (!hall || draft.block === "" || !Number.isInteger(number) || number < 1 || number > 99)
    return null;
  return { area: hall.area, hall: hall.hall, number };
}

/** 足りない項目があれば `null`。 */
export function fromDraft(draft: PlacementDraft): Placement | null {
  const known = parts(draft);
  if (!known || draft.day === null) return null;
  const { block, side, consigned, day, amount } = draft;
  return { ...known, day, block, side, consigned, amount, done: false };
}

/** 公式の配置表と合わないときの一言。保存は止めない。 */
export function layoutHint(draft: PlacementDraft, t: Messages): string | null {
  const known = parts(draft);
  if (!known) return null;
  const expected = hallOf(CURRENT_EVENT, known.area, draft.block, known.number);
  if (!expected) return t.form.notOnLayout;
  return expected.hall === known.hall
    ? null
    : t.form.layoutSays(`${draft.block}${known.number}`, t.hall(expected.area, expected.hall));
}
