import { type ComiketEvent, CURRENT_EVENT, dateLabel } from "../event";
import type { Messages } from "../i18n";

import { postUrl, profileUrl } from "./account";
import { boothLabel, spaceLabel } from "./circle";
import { type Entry, groupByHall } from "./list";
import { sum } from "./money";
import type { Circle } from "./types";
import { toCircle } from "./validate";

const FORMAT = "oshinagaki-clip";

/** メモ帳やチャットに貼る、日とホールごとの一覧。 */
export function toText(entries: Entry[], t: Messages, event: ComiketEvent = CURRENT_EVENT): string {
  const days = event.days.flatMap(({ day }) => {
    const halls = groupByHall(entries, day);
    if (halls.length === 0) return [];
    const total = sum(halls.flatMap((h) => h.entries.map((e) => e.placement.amount)));
    const body = halls.map(({ area, hall, entries: rows }) =>
      [
        t.export.hallLine(area, hall),
        ...rows.map(({ circle, placement }) => {
          const mark = placement.done ? "☑" : "☐";
          const star = circle.starred ? "★" : "";
          const circleName = circle.circleName && t.aside(circle.circleName);
          const amount = placement.amount > 0 ? ` ${t.yen(placement.amount)}` : "";
          const consigned = placement.consigned ? t.aside(t.consigned) : "";
          const memo = circle.memo ? `\n    ${circle.memo.replace(/\n+/g, " / ")}` : "";
          return `${mark} ${spaceLabel(placement, t)} ${star}${circle.name}${circleName}${consigned}${amount}${memo}`;
        }),
      ].join("\n"),
    );
    const heading = `■ ${event.id} ${t.day(day)} ${dateLabel(event, day, t)}`;
    return [`${heading}${total > 0 ? ` ${t.total} ${t.yen(total)}` : ""}\n${body.join("\n")}`];
  });
  return `${days.join("\n\n")}\n`;
}

/** `=` などで始まる値は、表計算ソフトが数式として実行しないように `'` を付ける。 */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(entries: Entry[], t: Messages, event: ComiketEvent = CURRENT_EVENT): string {
  const { columns: c } = t.export;
  const header = [
    c.day,
    c.date,
    c.hall,
    c.space,
    c.name,
    c.circleName,
    c.id,
    c.starred,
    c.done,
    c.consigned,
    c.amount,
    c.memo,
    c.profile,
    c.menus,
  ];
  const rows = entries.map(({ circle, placement: p }) => [
    t.day(p.day),
    dateLabel(event, p.day, t),
    t.hall(p.area, p.hall),
    boothLabel(p),
    circle.name,
    circle.circleName,
    circle.handle,
    circle.starred ? "★" : "",
    p.done ? t.export.done : "",
    p.consigned ? t.consigned : "",
    p.amount > 0 ? String(p.amount) : "",
    circle.memo,
    profileUrl(circle.handle),
    circle.menus.map((menu) => postUrl(circle.handle, menu.postId)).join(" "),
  ]);
  // Excel は BOM が無いと UTF-8 と分からない。
  return `\uFEFF${[header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}

export function toJson(circles: Circle[], now: string): string {
  const data = { format: FORMAT, version: 1, event: CURRENT_EVENT.id, exportedAt: now, circles };
  return `${JSON.stringify(data, null, 2)}\n`;
}

/** この拡張機能の控えでなければ `null`。壊れた 1 件は飛ばす。 */
export function fromJson(text: string): Circle[] | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  if (!("format" in data) || data.format !== FORMAT) return null;
  if (!("circles" in data) || !Array.isArray(data.circles)) return null;
  return data.circles.map(toCircle).filter((circle) => circle !== null);
}
