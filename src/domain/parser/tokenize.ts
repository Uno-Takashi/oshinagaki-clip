import type { Area, ComiketEvent, Day, Side } from "../event";

interface Span {
  start: number;
  end: number;
}

export interface EventToken extends Span {
  type: "event";
  /** 番号が無ければ `null`（「冬コミ」「コミケ」）。 */
  number: number | null;
}

/** ほかのイベントの名前。続く場所は、このイベントのものなので読まない。 */
export interface ForeignToken extends Span {
  type: "foreign";
}

export interface DayToken extends Span {
  type: "day";
  kind: "nth" | "weekday" | "date";
  days: Day[];
}

export interface SpaceToken extends Span {
  type: "space";
  area: Area | null;
  hall: number | null;
  /** 書かれたままの文字。 */
  block: string | null;
  number: number;
  side: Side;
  consigned: boolean;
}

export type Token = EventToken | ForeignToken | DayToken | SpaceToken;

/** 項目の間に入りうるもの: 空白・改行・記号・括弧・絵文字を 4 文字まで。長音は区切りの代わりによく使われる。 */
const SEP = String.raw`(?:[^\p{L}\p{N}]|ー){0,4}`;
const AREA_WORD = String.raw`(?:東|西|南|east|west|south)`;
const KANA = "[ぁ-んァ-ヶ]";
/** カタカナと見分けのつかない漢字。変換の間違いで混ざる（「二58b」）。 */
const LOOKALIKE: Record<string, string> = {
  二: "ニ",
  八: "ハ",
  力: "カ",
  工: "エ",
  夕: "タ",
  卜: "ト",
  千: "チ",
};
const SIDE = String.raw`[-_・\s]?(a\s?[-・,/&+]?\s?b|a|b)(?![a-z0-9])`;
/** 「西へ10分」のような、場所ではない数え方。 */
const COUNTER = String.raw`(?!\s?(?:分|歩|k?m(?![a-z])|時|年|人|円|日|月|回|個|冊|枚|本|部|周|位|度|代|番|%|件|種))`;
const HALL_WORD = String.raw`(?:ホール|hall)`;
const HALL = String.raw`(?:([1-8])(?!\d)\s?(?:階|F(?![a-z]))?\s?${HALL_WORD}?)`;
const AREA = String.raw`(東|西|南|east|west|south)(?:地区|展示棟|館|棟|\s?${HALL_WORD})?`;
const BLOCK_WORD = String.raw`(?:ブロック|block)`;

const sticky = (source: string) => new RegExp(source, "iuy");

const EVENT = sticky(
  String.raw`(?:C\s?(1\d\d|[4-9]\d)|(?:コミックマーケット|コミケット|コミケ|comiket|comic\s?market)\s?(1\d\d|[4-9]\d)?(?!\d?周年)|冬コミケ?)`,
);
const FOREIGN = sticky(
  String.raw`(?:こみトレ|コミトレ|コミティア|comitia|例大祭|文学フリマ|文フリ|紅楼夢|スパコミ|コミックシティ|(?:super\s?)?comic\s?city|サンクリ|サンシャインクリエイション|砲雷撃戦|とら祭り?|歌姫庭園|ボーマス|M3(?![a-z0-9])|FF\s?\d{1,2}(?!\d)|夏コミ|エアコミケ|\d号館|[月金土日]曜)`,
);

const DAY_WORDS = "[1-3一二三]";
const NTH = sticky(
  String.raw`第?(${DAY_WORDS}(?:(?:日目)?\s?[・,、&/+と~〜-]\s?${DAY_WORDS})*)\s?日目`,
);
const NTH_SHORT = sticky(
  String.raw`([1-3])日(?=${SEP}(?:${AREA_WORD}|[火水木][曜)]))|day\s?([1-3])(?!\d)|([1-3])(?:st|nd|rd)\s?day|([1-3])일차|第([1-3一二三])天`,
);
const FIRST_DAY = sticky("初日");
const LAST_DAY = sticky("最終日|大晦日");
const ALL_DAYS = sticky("全日程?|3日間|三日間");

const WEEKDAY_FULL = sticky(String.raw`([火水木](?:[・,/&][火水木])*)曜日?`);
const WEEKDAY_BRACKET = sticky(
  String.raw`[(\[【〔<「『]([火水木](?:[・,/&]?[火水木])*)[)\]】〕>」』]`,
);
const WEEKDAY_BARE = sticky(
  String.raw`([火水木](?:[・,/&]?[火水木])*)(?=${SEP}(?:${AREA_WORD}|(?:${KANA}|[a-z])[^\p{L}\p{N}]{0,2}\d{2}))`,
);
const WEEKDAY_ENGLISH = sticky(String.raw`(tue|wed|thu)(?:s|nes|r|rs)?(?:day)?(?![a-z])`);

const SPACE = sticky(
  `${AREA}${SEP}${HALL}?(?:${SEP}([火水木])(?:曜日?)?)?${SEP}` +
    `(${KANA}|[a-z]|[${Object.keys(LOOKALIKE).join("")}])${SEP}${BLOCK_WORD}?${SEP}` +
    String.raw`(\d{1,2})(?!\d)(?:${SIDE}|${COUNTER})`,
);
/** ブロックが抜けたもの（「南29ab」）。 */
const SPACE_WITHOUT_BLOCK = sticky(String.raw`${AREA}${SEP}(?:${HALL}${SEP})?(\d{2})(?!\d)${SIDE}`);
/** 地区が無いもの（「ウ17ab」）。紛らわしいので、2 桁の番号と a/b を求める。 */
const SPACE_WITHOUT_AREA = sticky(
  String.raw`(${KANA}|[a-z])(?:[^\p{L}\p{N}]|ー){0,2}(\d{2})(?!\d)${SIDE}`,
);
const CONSIGNED_AFTER = sticky(String.raw`[^\p{N}\p{L}]{0,3}委託`);

const AREA_BY_WORD: Record<string, Area> = {
  東: "東",
  西: "西",
  南: "南",
  east: "東",
  west: "西",
  south: "南",
};

const isLetter = (char: string | undefined) => char !== undefined && /[\p{L}\p{N}]/u.test(char);
const isDigit = (char: string | undefined) => char !== undefined && /\d/.test(char);
const isLatin = (char: string | undefined) => char !== undefined && /[a-z]/i.test(char);

function toSide(raw: string | undefined): Side {
  const letters = (raw ?? "").toLowerCase().replace(/[^ab]/g, "");
  return letters === "a" || letters === "b" || letters === "ab" ? letters : "";
}

/** 「1・3」は 1 と 3、「1〜3」は 1 から 3。 */
function toDays(list: string): Day[] {
  const numbers = [...list]
    .map((char) => ("一二三".includes(char) ? "一二三".indexOf(char) + 1 : Number(char)))
    .filter((n): n is Day => n === 1 || n === 2 || n === 3);
  const [first, last] = [numbers[0], numbers.at(-1)];
  if (first !== undefined && last !== undefined && /[~〜-]/.test(list)) {
    return numbers.length === 2
      ? ([1, 2, 3] as const).filter((day) => day >= first && day <= last)
      : numbers;
  }
  return numbers;
}

/** 揃えた文字列（`normalize`）から、開催・日付・場所の印を左から順に取り出す。 */
export function tokenize(text: string, event: ComiketEvent): Token[] {
  const tokens: Token[] = [];
  const allDays = event.days.map((d) => d.day);
  const byWeekday = (chars: string): Day[] =>
    event.days.filter((d) => chars.includes(d.weekday)).map((d) => d.day);
  const byDate = (date: string | undefined): Day[] =>
    event.days.filter((d) => d.monthDay === `12-${date}`).map((d) => d.day);

  const dates = event.days.map((d) => d.monthDay.slice(3)).join("|");
  const DATE = sticky(
    String.raw`(?:(?:20)?\d\d\s?[/.年-]\s?)?12\s?[/.月-]\s?(${dates})(?!\d)日?(?:\s?([-~〜・,&/])\s?(?:12\s?[/.月]\s?)?(${dates})(?!\d)日?)?`,
  );
  const DATE_SHORT = sticky(String.raw`(${dates})(?:日(?!間)|(?=\s?[(【\[][火水木]))`);

  let index = 0;
  let lastEnd = 0;

  const match = (pattern: RegExp): RegExpExecArray | null => {
    pattern.lastIndex = index;
    return pattern.exec(text);
  };
  const lastToken = () => (index === lastEnd ? tokens.at(-1) : undefined);

  const readEvent = (): Token | null => {
    // "C" と "M3" は、英単語の途中から読まない。
    if (isLatin(text[index]) && isLatin(text[index - 1])) return null;
    const foreign = match(FOREIGN);
    if (foreign) return { type: "foreign", start: index, end: index + foreign[0].length };
    const found = match(EVENT);
    if (!found) return null;
    const number = found[1] ?? found[2];
    return {
      type: "event",
      number: number === undefined ? null : Number(number),
      start: index,
      end: index + found[0].length,
    };
  };

  const readDay = (): Token | null => {
    const token = (kind: DayToken["kind"], days: Day[], length: number): Token | null =>
      days.length > 0 ? { type: "day", kind, days, start: index, end: index + length } : null;
    const previous = text[index - 1];
    // 「C1092日目」は、開催の番号の直後なら続きの数字ではない。
    const freshDigit = index === lastEnd || !isDigit(previous);

    if (freshDigit) {
      const nth = match(NTH);
      if (nth) return token("nth", toDays(nth[1] ?? ""), nth[0].length);
      const date = match(DATE);
      if (date) {
        const [from] = byDate(date[1]);
        const [to] = byDate(date[3]);
        const isRange = date[2] !== undefined && /[-~〜]/.test(date[2]);
        const days =
          from !== undefined && to !== undefined && isRange
            ? allDays.filter((day) => day >= from && day <= to)
            : [from, to].filter((day) => day !== undefined);
        return token("date", days, date[0].length);
      }
      // 「11月30日」の 30日 は 12 月ではない。
      if (!/[月/.]/.test(previous ?? "")) {
        const short = match(DATE_SHORT);
        if (short) return token("date", byDate(short[1]), short[0].length);
      }
      const all = match(ALL_DAYS);
      if (all) return token("nth", allDays, all[0].length);
    }
    if (freshDigit && !(isLatin(text[index]) && isLatin(previous))) {
      const short = match(NTH_SHORT);
      if (short) {
        const value = short.slice(1).find((group) => group !== undefined) ?? "";
        return token("nth", toDays(value), short[0].length);
      }
      const english = match(WEEKDAY_ENGLISH);
      if (english) {
        const weekday = { tue: "火", wed: "水", thu: "木" }[(english[1] ?? "").toLowerCase()];
        return token("weekday", byWeekday(weekday ?? ""), english[0].length);
      }
    }
    const first = match(FIRST_DAY);
    if (first) return token("nth", allDays.slice(0, 1), first[0].length);
    const last = match(LAST_DAY);
    if (last) return token("nth", allDays.slice(-1), last[0].length);

    const weekday = match(WEEKDAY_FULL) ?? match(WEEKDAY_BRACKET);
    if (weekday) return token("weekday", byWeekday(weekday[1] ?? ""), weekday[0].length);
    // 名前の中の「火」「木」と取り違えないよう、前が文字のときは開催か日付の直後だけにする。
    const before = lastToken()?.type;
    if (!isLetter(previous) || before === "event" || before === "day") {
      const bare = match(WEEKDAY_BARE);
      if (bare) return token("weekday", byWeekday(bare[1] ?? ""), bare[0].length);
    }
    return null;
  };

  const readSpace = (): Token[] | null => {
    const previous = text[index - 1];
    if (!(isLatin(text[index]) && isLatin(previous))) {
      const full = match(SPACE);
      if (full) {
        const [all, area, hall, weekday, block, number, side] = full;
        const space: SpaceToken = {
          type: "space",
          area: AREA_BY_WORD[(area ?? "").toLowerCase()] ?? null,
          hall: hall === undefined ? null : Number(hall),
          block: LOOKALIKE[block ?? ""] ?? block ?? null,
          number: Number(number),
          side: toSide(side),
          consigned: false,
          start: index,
          end: index + all.length,
        };
        const days = byWeekday(weekday ?? "");
        // 「西1火ふ29a」: 曜日が場所の中に挟まっている。
        return weekday === undefined || days.length === 0
          ? [space]
          : [{ type: "day", kind: "weekday", days, start: index, end: index }, space];
      }
      const partial = match(SPACE_WITHOUT_BLOCK);
      if (partial) {
        const [all, area, hall, number, side] = partial;
        return [
          {
            type: "space",
            area: AREA_BY_WORD[(area ?? "").toLowerCase()] ?? null,
            hall: hall === undefined ? null : Number(hall),
            block: null,
            number: Number(number),
            side: toSide(side),
            consigned: false,
            start: index,
            end: index + all.length,
          },
        ];
      }
    }
    const gap = text.slice(lastEnd, index);
    const fresh =
      index === lastEnd || !(isLetter(previous) || previous === "ー") || /^[のはに]$/u.test(gap);
    if (fresh) {
      const bare = match(SPACE_WITHOUT_AREA);
      if (bare) {
        return [
          {
            type: "space",
            area: null,
            hall: null,
            block: bare[1] ?? null,
            number: Number(bare[2]),
            side: toSide(bare[3]),
            consigned: false,
            start: index,
            end: index + bare[0].length,
          },
        ];
      }
    }
    return null;
  };

  const readConsigned = (space: SpaceToken): void => {
    const lead = text.slice(Math.max(lastEnd, space.start - 5), space.start);
    CONSIGNED_AFTER.lastIndex = space.end;
    const after = CONSIGNED_AFTER.exec(text);
    if (after) {
      space.consigned = true;
      space.end += after[0].length;
    }
    if (lead.includes("委託")) space.consigned = true;
  };

  while (index < text.length) {
    const event = readEvent();
    const found = event ? [event] : (readSpace() ?? [readDay()].filter((token) => token !== null));
    const space = found.at(-1);
    if (space?.type === "space") readConsigned(space);
    if (found.length === 0) {
      index += 1;
      continue;
    }
    tokens.push(...found);
    index = found.at(-1)?.end ?? index + 1;
    lastEnd = index;
  }
  return tokens;
}
