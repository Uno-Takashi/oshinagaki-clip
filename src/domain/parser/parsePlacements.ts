import { type Area, type ComiketEvent, CURRENT_EVENT, type Day, hallOf } from "../event";

import { cleanName } from "./cleanName";
import { normalize } from "./normalize";
import { type DayToken, type SpaceToken, type Token, tokenize } from "./tokenize";
import type { ParsedPlacement, ParseResult, Warning } from "./types";

const KANA_OFFSET = 0x60;
const isHiragana = (char: string) => /[ぁ-ゖ]/u.test(char);
const isKatakana = (char: string) => /[ァ-ヶ]/u.test(char);
const toKatakana = (char: string) =>
  isHiragana(char) ? String.fromCharCode(char.charCodeAt(0) + KANA_OFFSET) : char;
const toHiragana = (char: string) =>
  isKatakana(char) ? String.fromCharCode(char.charCodeAt(0) - KANA_OFFSET) : char;

/** 地区で使う文字に揃える。「南S44」は小文字、「西ヘ02」はひらがな。 */
export function canonicalBlock(area: Area, block: string): string {
  if (area === "東") return toKatakana(block).toUpperCase();
  if (area === "西") return toHiragana(block);
  return block.toLowerCase();
}

/** 文字の種類から決まる地区。 */
function areaOf(block: string): Area {
  if (isHiragana(block)) return "西";
  if (isKatakana(block)) return "東";
  return block === block.toUpperCase() ? "東" : "南";
}

interface DayGroup {
  days: Day[];
  conflict: boolean;
}

/** 続いている日付を 1 組にする。違う書き方は言い換え、同じ書き方は複数日。 */
function toGroup(tokens: DayToken[]): DayGroup {
  const byKind = new Map<DayToken["kind"], Set<Day>>();
  for (const token of tokens) {
    const days = byKind.get(token.kind) ?? new Set<Day>();
    for (const day of token.days) days.add(day);
    byKind.set(token.kind, days);
  }
  const sets = [...byKind.values()].map((days) => [...days].toSorted((a, b) => a - b));
  const key = (days: Day[] | undefined) => (days ?? []).join();
  const nth = byKind.get("nth");
  const days = nth ? [...nth].toSorted((a, b) => a - b) : (sets[0] ?? []);
  return { days, conflict: sets.some((set) => key(set) !== key(days)) };
}

type Run = { group: DayGroup } | { spaces: SpaceToken[] };

/** 日付の組と、場所の並びが、交互になるようにまとめる。 */
function toRuns(tokens: (DayToken | SpaceToken)[]): Run[] {
  const runs: Run[] = [];
  let days: DayToken[] = [];
  const flush = () => {
    if (days.length > 0) runs.push({ group: toGroup(days) });
    days = [];
  };
  for (const token of tokens) {
    if (token.type === "day") {
      days.push(token);
      continue;
    }
    flush();
    const last = runs.at(-1);
    if (last && "spaces" in last) last.spaces.push(token);
    else runs.push({ spaces: [token] });
  }
  flush();
  return runs;
}

/**
 * ほかのイベント（「こみトレ4号館Ａ40ab」）や、ほかの回の場所を外す。ほかのイベントは次の日付か今回の開催まで、
 * ほかの回は今回の開催まで。
 */
function keepCurrent(tokens: Token[], event: ComiketEvent): (DayToken | SpaceToken)[] {
  const isCurrent = (token: Token) =>
    token.type === "event" && (token.number === null || token.number === event.number);
  const hasCurrent = tokens.some(isCurrent);
  let skipping: "foreign" | "event" | null = null;
  const kept: (DayToken | SpaceToken)[] = [];
  for (const token of tokens) {
    if (token.type === "event") {
      skipping = isCurrent(token) || !hasCurrent ? null : "event";
    } else if (token.type === "foreign") {
      skipping ??= "foreign";
    } else {
      if (token.type === "day" && skipping === "foreign") skipping = null;
      if (skipping === null) kept.push(token);
    }
  }
  return kept;
}

function locate(
  event: ComiketEvent,
  space: SpaceToken,
  previousArea: Area | null,
): Omit<ParsedPlacement, "day"> {
  const inferred: ParsedPlacement["inferred"] = [];
  const warnings: Warning[] = [];
  let { area } = space;
  let block = space.block;
  if (area === null && block !== null) {
    inferred.push("area");
    // 「西1ふ29a_へ02a」: 続く場所は、文字が合えば前と同じ地区。
    const inherited =
      previousArea !== null &&
      hallOf(event, previousArea, canonicalBlock(previousArea, block), space.number) !== null;
    area = inherited ? previousArea : areaOf(block);
  }
  let { hall } = space;
  if (area !== null && block !== null) {
    block = canonicalBlock(area, block);
    const expected = hallOf(event, area, block, space.number);
    if (expected === null) warnings.push("not-on-layout");
    else if (hall === null) {
      hall = expected.hall;
      inferred.push("hall");
    } else if (hall !== expected.hall) warnings.push("hall-mismatch");
  }
  const { number, side, consigned } = space;
  return { area, hall, block, number, side, consigned, inferred, warnings };
}

/**
 * 名前や本文から、コミケの配置を読み取る。規則は specs/001-circle-list/contracts/parser.md。
 */
export function parsePlacements(input: string, event: ComiketEvent = CURRENT_EVENT): ParseResult {
  const normalized = normalize(input);
  const all = tokenize(normalized.text, event);
  const numbers = all.filter((t) => t.type === "event").map((t) => t.number);
  const mentioned = numbers.some((n) => n === null || n === event.number);
  const pastEvent = mentioned ? null : (numbers.find((n) => n !== null) ?? null);

  const kept = keepCurrent(all, event);
  const hasContext = mentioned || pastEvent !== null || kept.some((t) => t.type === "day");
  const isTrusted = (token: DayToken | SpaceToken) =>
    token.type === "day" ||
    token.area !== null ||
    (hasContext && locate(event, token, null).warnings.length === 0);
  const tokens = kept.filter(isTrusted);

  const runs = toRuns(tokens);
  const dayFirst = runs[0] !== undefined && "group" in runs[0];
  const placements: ParsedPlacement[] = [];
  for (const [i, run] of runs.entries()) {
    if (!("spaces" in run)) continue;
    const [near, far] = dayFirst ? [runs[i - 1], runs[i + 1]] : [runs[i + 1], runs[i - 1]];
    const neighbour = near ?? far;
    const group: DayGroup | null = neighbour && "group" in neighbour ? neighbour.group : null;
    let previousArea: Area | null = null;
    for (const space of run.spaces) {
      const place = locate(event, space, previousArea);
      previousArea = place.area;
      for (const day of group?.days ?? [null]) {
        const warnings: Warning[] = group?.conflict
          ? ["day-conflict", ...place.warnings]
          : place.warnings;
        placements.push({ ...place, warnings, day });
      }
    }
  }

  const days = new Set(runs.flatMap((run) => ("group" in run ? run.group.days : [])));
  const isPlacementName = placements.length > 0 || (mentioned && days.size > 0);
  return {
    mentioned,
    pastEvent,
    placements: dedupe(placements),
    days: [...days].toSorted((a, b) => a - b),
    name: isPlacementName ? cleanName(input, normalized, all) : input.trim(),
  };
}

function dedupe(placements: ParsedPlacement[]): ParsedPlacement[] {
  const seen = new Map<string, ParsedPlacement>();
  for (const p of placements) {
    const key = [p.day, p.area, p.hall, p.block, p.number].join();
    const known = seen.get(key);
    if (!known) seen.set(key, p);
    else if (known.side.length < p.side.length) seen.set(key, { ...known, side: p.side });
  }
  return [...seen.values()];
}
