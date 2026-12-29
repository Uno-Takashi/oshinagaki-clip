import type { Area, ComiketEvent, Day, Hall } from "./types";

/** ブロックと番号のあるホール。配置表に無ければ `null`。 */
export function hallOf(
  event: ComiketEvent,
  area: Area,
  block: string,
  number: number,
): Hall | null {
  return (
    event.halls.find(
      (hall) =>
        hall.area === area &&
        hall.ranges.some(
          (range) =>
            range.blocks.includes(block) &&
            number >= (range.from ?? 1) &&
            number <= (range.to ?? Number.POSITIVE_INFINITY),
        ),
    ) ?? null
  );
}

/** そのホールのブロックを、並び順に。 */
export function blocksOf(event: ComiketEvent, area: Area, hall: number): string[] {
  const found = event.halls.find((h) => h.area === area && h.hall === hall);
  return found ? found.ranges.flatMap((range) => [...range.blocks]) : [];
}

export function hallIndex(event: ComiketEvent, area: Area, hall: number): number {
  const index = event.halls.findIndex((h) => h.area === area && h.hall === hall);
  return index === -1 ? event.halls.length : index;
}

/** 例: "3日目" */
export function dayLabel(day: Day): string {
  return `${day}日目`;
}

/** 例: "12/31(木)" */
export function dateLabel(event: ComiketEvent, day: Day): string {
  const found = event.days.find((d) => d.day === day);
  return found ? `${found.monthDay.replace("-", "/")}(${found.weekday})` : "";
}
