import { type ComiketEvent, CURRENT_EVENT, hallIndex } from "../event";
import type { Messages } from "../i18n";
import type { ParsedPlacement } from "../parser";

import { circleId, isPixiv } from "./account";
import type { Circle, Menu, Placement } from "./types";

/** 例: "ネ03a"。会場の表示と同じなので、どの言語でも変えない。 */
export const boothLabel = (p: Pick<Placement, "block" | "number" | "side">): string =>
  `${p.block}${String(p.number).padStart(2, "0")}${p.side}`;

/** 例: "東2 ネ03a" */
export function spaceLabel(
  p: Pick<Placement, "area" | "hall" | "block" | "number" | "side">,
  t: Messages,
): string {
  return `${t.hall(p.area, p.hall)} ${boothLabel(p)}`;
}

/** 例: "3日目 東2 ネ03a" */
export const placementLabel = (p: Placement, t: Messages): string =>
  `${t.day(p.day)} ${spaceLabel(p, t)}`;

export const placementKey = (p: Placement): string =>
  [p.day, p.area, p.hall, p.block, p.number].join("-");

/** 読み取った配置が、日もホールもブロックも揃っていれば、保存できる形にする。 */
export function toPlacement(p: ParsedPlacement): Placement | null {
  const { day, area, hall, block, number, side, consigned } = p;
  if (day === null || area === null || hall === null || block === null) return null;
  return { day, area, hall, block, number, side, consigned, done: false, amount: 0 };
}

/** 歩く順: 日 → ホール → ブロック → 番号 → a/b。 */
export function comparePlacements(
  a: Placement,
  b: Placement,
  event: ComiketEvent = CURRENT_EVENT,
): number {
  return (
    a.day - b.day ||
    hallIndex(event, a.area, a.hall) - hallIndex(event, b.area, b.hall) ||
    (a.block < b.block ? -1 : a.block > b.block ? 1 : 0) ||
    a.number - b.number ||
    (a.side < b.side ? -1 : a.side > b.side ? 1 : 0)
  );
}

/** 同じスペースか。a と b は別の人だが、書かれていないものや ab は重なる。 */
const sharesSpace = (a: Placement, b: Placement): boolean =>
  placementKey(a) === placementKey(b) && (a.side.includes(b.side) || b.side.includes(a.side));

/**
 * リストにある、同じサークル。X と pixiv の ID を結ぶ情報は無いので、別のサイトのものとはスペースで見分ける。
 */
export function findCircle(
  circles: Circle[],
  handle: string,
  placements: Placement[],
): Circle | null {
  const id = circleId(handle);
  return (
    circles.find((circle) => circleId(circle.handle) === id) ??
    circles.find(
      (circle) =>
        isPixiv(circle.handle) !== isPixiv(handle) &&
        circle.placements.some((known) => placements.some((p) => sharesSpace(known, p))),
    ) ??
    null
  );
}

/** 同じ場所を 1 つにまとめて並べる。`done`・金額・a/b は失わない。 */
export function mergePlacements(known: Placement[], added: Placement[]): Placement[] {
  const merged = new Map(known.map((p) => [placementKey(p), p]));
  for (const p of added) {
    const same = merged.get(placementKey(p));
    merged.set(
      placementKey(p),
      same
        ? {
            ...same,
            side: p.side.length > same.side.length ? p.side : same.side,
            done: same.done || p.done,
            amount: same.amount || p.amount,
          }
        : p,
    );
  }
  return [...merged.values()].toSorted((a, b) => comparePlacements(a, b));
}

/** ID は時刻順に増える。桁が多いので数値にはしない。大きく見られる X の画像を先にする。 */
const compareMenus = (a: Menu, b: Menu) =>
  Number(isPixiv(a.postId)) - Number(isPixiv(b.postId)) ||
  b.postId.length - a.postId.length ||
  (a.postId < b.postId ? 1 : a.postId > b.postId ? -1 : 0);

export function mergeMenus(known: Menu[], added: Menu[]): Menu[] {
  const merged = new Map(known.map((menu) => [menu.postId, menu]));
  for (const menu of added) merged.set(menu.postId, menu);
  return [...merged.values()].toSorted(compareMenus);
}

export interface Registration {
  handle: string;
  name: string;
  placements: Placement[];
  menu: Menu | null;
  /** 無ければ、今のものを残す。 */
  circleName?: string;
  memo?: string;
}

/** 新しく登録するか、登録済みのものに足す。印・メモ・優先は残す。 */
export function register(known: Circle | null, added: Registration, now: string): Circle {
  return {
    handle: added.handle,
    event: CURRENT_EVENT.id,
    name: added.name || known?.name || added.handle,
    circleName: added.circleName ?? known?.circleName ?? "",
    placements: mergePlacements(known?.placements ?? [], added.placements),
    menus: mergeMenus(known?.menus ?? [], added.menu ? [added.menu] : []),
    memo: added.memo ?? known?.memo ?? "",
    starred: known?.starred ?? false,
    addedAt: known?.addedAt ?? now,
    updatedAt: now,
  };
}

/** 控えを読み込んだとき、同じサークルを 1 件にまとめる。メモ・サークル名・金額は、手元に無いときだけ控えのものを使う。 */
export function mergeCircles(known: Circle, imported: Circle): Circle {
  return {
    ...known,
    placements: mergePlacements(known.placements, imported.placements),
    menus: mergeMenus(imported.menus, known.menus),
    circleName: known.circleName || imported.circleName,
    memo: known.memo || imported.memo,
    starred: known.starred || imported.starred,
    addedAt: known.addedAt < imported.addedAt ? known.addedAt : imported.addedAt,
  };
}
