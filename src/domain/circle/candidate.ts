import type { Day } from "../event";
import { type ParsedPlacement, type ParseResult, parsePlacements } from "../parser";

import { toPlacement } from "./circle";
import type { Placement } from "./types";

/** ポストやプロフィールから読み取った、リストに入れる候補。 */
export interface Candidate {
  name: string;
  /** すべて揃っていて、そのまま保存できる配置。 */
  ready: Placement[];
  /** 揃っていないときに、フォームの初めの値にするもの。 */
  draft: ParsedPlacement | null;
  /** 書かれている日。フォームの初めの値にする。 */
  days: Day[];
  /** 地区かホールを配置表から補った。 */
  inferred: boolean;
  warnings: ParsedPlacement["warnings"];
  /** コミケの話をしている。ポストでは、これが偽ならボタンを出さない。 */
  related: boolean;
}

const EMPTY: ParseResult = {
  mentioned: false,
  pastEvent: null,
  placements: [],
  days: [],
  name: "",
};
/** お品書きの知らせに使われる言葉。 */
export const announcesMenu = (text: string): boolean => /お?品書|おしながき|新刊|頒布/.test(text);
const isReady = (p: ParsedPlacement) => toPlacement(p) !== null;
const current = (result: ParseResult): ParseResult =>
  result.pastEvent === null ? result : { ...EMPTY, name: result.name };

/** 片方に日付だけ、もう片方に場所だけが書かれているとき、合わせる。 */
function combine(name: ParseResult, body: ParseResult): ParsedPlacement[] {
  const spaces = name.placements.length > 0 ? name.placements : body.placements;
  const days = name.days.length > 0 ? name.days : body.days;
  return spaces.flatMap((space) =>
    space.day !== null || days.length === 0 ? [space] : days.map((day) => ({ ...space, day })),
  );
}

/**
 * 名前を先に読み、足りなければ本文（プロフィールでは自己紹介）で補う。
 * 過去の開催の配置（「C107西1ふ29a」）は使わない。
 */
export function readCandidate(nameText: string, bodyText: string): Candidate {
  const name = current(parsePlacements(nameText));
  const body = current(parsePlacements(bodyText));
  const placements =
    [name.placements, body.placements].find((list) => list.some(isReady)) ?? combine(name, body);

  const ready = placements.map(toPlacement).filter((p) => p !== null);
  const draft = ready.length > 0 ? null : (placements[0] ?? null);
  const used = ready.length > 0 ? placements.filter(isReady) : placements.slice(0, 1);
  const announces = body.mentioned && announcesMenu(bodyText);
  return {
    name: name.name,
    ready,
    draft,
    days: name.days.length > 0 ? name.days : body.days,
    inferred: used.some((p) => p.inferred.length > 0),
    warnings: [...new Set(used.flatMap((p) => p.warnings))],
    related: placements.length > 0 || name.mentioned || announces,
  };
}
