import type { Area, Day } from "../event";
import { MESSAGES } from "../i18n";

import { comparePlacements, placementKey, spaceLabel } from "./circle";
import type { Circle, Placement } from "./types";

/** リストの 1 行。2 か所に出るサークルは 2 行になる。 */
export interface Entry {
  key: string;
  circle: Circle;
  placement: Placement;
}

export interface Filter {
  query: string;
  /** まだ回っていないものだけ。 */
  pendingOnly: boolean;
}

export function toEntries(circles: Circle[]): Entry[] {
  return circles
    .flatMap((circle) =>
      circle.placements.map((placement) => ({
        key: `${circle.handle}:${placementKey(placement)}`,
        circle,
        placement,
      })),
    )
    .toSorted(
      (a, b) =>
        comparePlacements(a.placement, b.placement) ||
        a.circle.handle.localeCompare(b.circle.handle),
    );
}

const fold = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");

export function filterEntries(entries: Entry[], { query, pendingOnly }: Filter): Entry[] {
  const needle = fold(query);
  return entries.filter(
    ({ circle, placement }) =>
      (!pendingOnly || !placement.done) &&
      (needle === "" ||
        [
          circle.name,
          circle.circleName,
          circle.handle,
          circle.memo,
          // どの言語の画面でも、「東2」でも「East 2」でも探せる。
          ...Object.values(MESSAGES).map((t) => spaceLabel(placement, t)),
        ].some((text) => fold(text).includes(needle))),
  );
}

export interface HallGroup {
  area: Area;
  hall: number;
  entries: Entry[];
}

/** 1 日分を、ホールごとに分ける。`entries` は歩く順に並んでいること。 */
export function groupByHall(entries: Entry[], day: Day): HallGroup[] {
  const groups: HallGroup[] = [];
  for (const entry of entries) {
    const { placement } = entry;
    if (placement.day !== day) continue;
    const { area, hall } = placement;
    const last = groups.at(-1);
    if (last?.area === area && last.hall === hall) last.entries.push(entry);
    else groups.push({ area, hall, entries: [entry] });
  }
  return groups;
}
