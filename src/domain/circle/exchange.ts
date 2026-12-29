import { type ComiketEvent, CURRENT_EVENT, dateLabel, dayLabel } from "../event";

import { postUrl, profileUrl } from "./account";
import { spaceLabel } from "./circle";
import { type Entry, groupByHall } from "./list";
import { sum, yen } from "./money";
import type { Circle } from "./types";
import { toCircle } from "./validate";

const FORMAT = "oshinagaki-clip";

/** メモ帳やチャットに貼る、日とホールごとの一覧。 */
export function toText(entries: Entry[], event: ComiketEvent = CURRENT_EVENT): string {
  const days = event.days.flatMap(({ day }) => {
    const halls = groupByHall(entries, day);
    if (halls.length === 0) return [];
    const total = sum(halls.flatMap((h) => h.entries.map((e) => e.placement.amount)));
    const body = halls.map(({ hall, entries: rows }) =>
      [
        `【${hall}】`,
        ...rows.map(({ circle, placement }) => {
          const mark = placement.done ? "☑" : "☐";
          const star = circle.starred ? "★" : "";
          const circleName = circle.circleName && `（${circle.circleName}）`;
          const amount = placement.amount > 0 ? ` ${yen(placement.amount)}` : "";
          const consigned = placement.consigned ? "（委託）" : "";
          const memo = circle.memo ? `\n    ${circle.memo.replace(/\n+/g, " / ")}` : "";
          return `${mark} ${spaceLabel(placement)} ${star}${circle.name}${circleName}${consigned}${amount}${memo}`;
        }),
      ].join("\n"),
    );
    const heading = `■ ${event.id} ${dayLabel(day)} ${dateLabel(event, day)}`;
    return [`${heading}${total > 0 ? ` 合計 ${yen(total)}` : ""}\n${body.join("\n")}`];
  });
  return `${days.join("\n\n")}\n`;
}

/** `=` などで始まる値は、表計算ソフトが数式として実行しないように `'` を付ける。 */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

const COLUMNS = [
  "日",
  "日付",
  "ホール",
  "スペース",
  "作者",
  "サークル名",
  "ID",
  "優先",
  "済",
  "委託",
  "金額",
  "メモ",
  "プロフィール",
  "お品書き",
];

export function toCsv(entries: Entry[], event: ComiketEvent = CURRENT_EVENT): string {
  const rows = entries.map(({ circle, placement: p }) => [
    dayLabel(p.day),
    dateLabel(event, p.day),
    `${p.area}${p.hall}`,
    `${p.block}${String(p.number).padStart(2, "0")}${p.side}`,
    circle.name,
    circle.circleName,
    circle.handle,
    circle.starred ? "★" : "",
    p.done ? "済" : "",
    p.consigned ? "委託" : "",
    p.amount > 0 ? String(p.amount) : "",
    circle.memo,
    profileUrl(circle.handle),
    circle.menus.map((menu) => postUrl(circle.handle, menu.postId)).join(" "),
  ]);
  // Excel は BOM が無いと UTF-8 と分からない。
  return `\uFEFF${[COLUMNS, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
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
