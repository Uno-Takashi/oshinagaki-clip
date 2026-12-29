import { type ComiketEvent, CURRENT_EVENT, dateLabel, type Day } from "../event";
import type { Messages } from "../i18n";

import { accountLabel, IMAGE_ORIGIN, postUrl, profileUrl } from "./account";
import { boothLabel } from "./circle";
import { type Entry, groupByHall } from "./list";
import { cashFor, cashRows, sum } from "./money";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
/** 名前とメモは、ほかの人が書いたもの。HTML として働かせない。 */
const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char);

const STYLE = `
:root { color-scheme: light dark; --bg: #fdfbf9; --card: #fff; --text: #211c18; --muted: #6b6058; --line: #ddd6cf; --main: #b8321a }
@media (prefers-color-scheme: dark) { :root { --bg: #171310; --card: #211c18; --text: #f5f1ed; --muted: #b3a89f; --line: #453d37; --main: #ff8562 } }
* { box-sizing: border-box; margin: 0 }
body { background: var(--bg); color: var(--text); font: 16px/1.5 system-ui, sans-serif; padding-bottom: 3rem }
header, main { max-width: 48rem; margin: auto; padding-inline: 12px }
header { position: sticky; top: 0; z-index: 1; background: var(--bg); border-bottom: 1px solid var(--line); padding-block: 10px }
h1 { font-size: 1rem } h2 { font-size: 1.125rem } h3 { font-size: .9rem; margin: 16px 0 6px } small, .muted { color: var(--muted); font-size: .8rem; font-weight: 400 }
fieldset { border: 0; padding: 0; display: flex; gap: 6px; margin-block: 8px } legend { position: absolute; clip-path: inset(50%) }
fieldset label { flex: 1; border: 1px solid var(--line); border-radius: 8px; text-align: center; line-height: 1.25; padding: 6px 4px; position: relative; cursor: pointer }
fieldset input { position: absolute; inset: 0; opacity: 0; cursor: pointer } fieldset small { display: block }
fieldset label:has(:checked) { border-color: var(--main); box-shadow: inset 0 0 0 1px var(--main); font-weight: 700 }
fieldset label:has(:focus-visible), summary:focus-visible, a:focus-visible { outline: 2px solid var(--main); outline-offset: 2px }
input { accent-color: var(--main) } a { color: inherit }
section { padding-top: 14px } details { margin-top: 6px } summary { cursor: pointer; font-weight: 700; width: fit-content; padding-block: 4px }
table { border-collapse: collapse; margin-block: 4px } th { text-align: start; font-weight: 400 } td { text-align: end; padding-inline-start: 24px; font-weight: 700 }
ul { list-style: none; padding: 0; display: grid; gap: 8px }
li { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px }
li label { display: flex; gap: 12px; cursor: pointer; min-width: 0 } li label input { width: 26px; height: 26px; flex: none; margin-top: 2px }
li b { font-size: 1.25rem; display: block; line-height: 1.5 } li span { overflow-wrap: anywhere } .more { grid-column: 1; padding-inline-start: 38px; font-size: .875rem; overflow-wrap: anywhere }
.more p { white-space: pre-wrap } .menu { grid-column: 2; grid-row: 1 / span 2 } .menu img { width: 76px; height: 76px; object-fit: cover; object-position: top; border-radius: 6px; border: 1px solid var(--line); display: block; font-size: .7rem }
li:has(label :checked) { background: none } li:has(label :checked) b { text-decoration: line-through; color: var(--muted) }
body:has(#pending:checked) li:has(label :checked) { display: none }
@media print { header { position: static } }
`;

/** 印を、このファイルを開いたブラウザに保存する。日の切り替えと絞り込みは CSS だけで動く。 */
const SCRIPT = `
(() => {
  const root = document.documentElement;
  const key = root.dataset.key;
  const boxes = [...document.querySelectorAll("[data-mark]")];
  const lost = () => { document.getElementById("lost").hidden = false; };
  let marks = {};
  try { marks = JSON.parse(localStorage.getItem(key)) ?? {}; } catch { lost(); }
  for (const box of boxes) if (box.dataset.mark in marks) box.checked = marks[box.dataset.mark];
  const count = () => {
    for (const section of document.querySelectorAll("section")) {
      const all = section.querySelectorAll("[data-mark]");
      const done = section.querySelectorAll("[data-mark]:checked").length;
      section.querySelector("[data-count]").textContent = root.dataset.progress.replace("{all}", all.length).replace("{done}", done);
    }
  };
  document.addEventListener("change", ({ target }) => {
    if (!target.dataset.mark) return;
    marks[target.dataset.mark] = target.checked;
    try { localStorage.setItem(key, JSON.stringify(marks)); } catch { lost(); }
    count();
  });
  count();
  const today = new Intl.DateTimeFormat("sv", { timeZone: "Asia/Tokyo" }).format();
  const day = document.querySelector('[data-date="' + today + '"]');
  if (day) day.checked = true;
})();
`;

/** スクリプトと画像の読み込み先を絞る。外へは何も送れない。 */
const POLICY = `default-src 'none'; img-src ${IMAGE_ORIGIN} https://embed.pixiv.net/; style-src 'unsafe-inline'; script-src 'unsafe-inline'`;

function row({ key, circle, placement }: Entry, t: Messages): string {
  const space = boothLabel(placement);
  const image = circle.menus[0]?.images[0];
  const circleName = circle.circleName && escape(t.aside(circle.circleName));
  const links = [
    `<a href="${escape(profileUrl(circle.handle))}">${escape(accountLabel(circle.handle))}</a>`,
    ...circle.menus.map(
      (m, i) =>
        `<a href="${escape(postUrl(circle.handle, m.postId))}">${t.menu}${circle.menus.length > 1 ? ` ${i + 1}` : ""}</a>`,
    ),
  ];
  return `<li><label><input type="checkbox" data-mark="${escape(key)}"${placement.done ? " checked" : ""}><span><b>${escape(space)}</b>${circle.starred ? "★" : ""}${escape(circle.name)}${circleName}${placement.consigned ? t.aside(t.consigned) : ""}</span></label>
<div class="more">${placement.amount > 0 ? `<p><strong>${t.yen(placement.amount)}</strong></p>` : ""}${circle.memo && `<p>${escape(circle.memo)}</p>`}<p class="muted">${links.join(" ・ ")}</p></div>${
    image
      ? `\n<a class="menu" href="${escape(image)}"><img src="${escape(image.replace("name=large", "name=small"))}" alt="${escape(t.menuOf(circle.name))}" loading="lazy" referrerpolicy="no-referrer"></a>`
      : ""
  }</li>`;
}

function money(entries: Entry[], t: Messages): string {
  const amounts = entries.map((entry) => entry.placement.amount);
  const total = sum(amounts);
  if (total === 0) return "";
  const rows = cashRows(cashFor(amounts))
    .map(
      ({ value, count }) =>
        `<tr><th scope="row">${t.cash.names[value]}</th><td>${t.cash.count(count)}</td></tr>`,
    )
    .join("");
  return `<details><summary>${t.total} ${t.yen(total)}</summary><p class="muted">${t.cash.note}</p><table>${rows}</table></details>`;
}

/**
 * 会場で開いて、印だけを付けていくページ。このファイル 1 つで動く。
 * 印の鍵は開催ごとに同じなので、リストを直して保存し直しても、同じブラウザなら印は残る。
 */
export function toHtml(entries: Entry[], t: Messages, event: ComiketEvent = CURRENT_EVENT): string {
  const days = event.days
    .map((day) => ({ ...day, entries: entries.filter((e) => e.placement.day === day.day) }))
    .filter((day) => day.entries.length > 0);
  const title = t.checklist.title(event.id);
  const only = (day: Day) =>
    `body:has(#day${day}:checked) section:not([data-day="${day}"]) { display: none }`;
  const choices = days.map(
    ({ day, monthDay, entries: own }, index) =>
      `<label><input type="radio" name="day" id="day${day}" data-date="${event.year}-${monthDay}"${index === 0 ? " checked" : ""}>${t.day(day)}<small>${dateLabel(event, day, t)} ${t.circles(own.length)}</small></label>`,
  );
  const sections = days.map(({ day, entries: own }) => {
    const halls = groupByHall(own, day).map(
      ({ area, hall, entries: rows }) =>
        `<h3>${t.hallHeading(area, hall)}</h3>\n<ul>\n${rows.map((entry) => row(entry, t)).join("\n")}\n</ul>`,
    );
    return `<section data-day="${day}"><h2>${t.day(day)} ${dateLabel(event, day, t)}</h2><p class="muted" data-count>${t.circles(own.length)}</p>${money(own, t)}\n${halls.join("\n")}</section>`;
  });
  return `<!doctype html>
<html lang="${t.lang}" data-key="oshinagaki-clip:${event.id}" data-progress="${t.progress("{all}", "{done}")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${POLICY}">
<title>${title}</title>
<style>${STYLE}${days.map(({ day }) => only(day)).join("\n")}</style>
</head>
<body>
<header><h1>${title}</h1>
<fieldset><legend>${t.form.day}</legend>${choices.join("")}</fieldset>
<label><input type="checkbox" id="pending"> ${t.screen.pendingOnly}</label>
<p id="lost" class="muted" hidden>${t.checklist.notSaved}</p>
<noscript><p class="muted">${t.checklist.notSaved}</p></noscript>
</header>
<main>
${sections.join("\n")}
</main>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
