import { AREAS, CURRENT_EVENT } from "../event";

import { isAccount, isMenuImage, isPostId } from "./account";
import { mergeMenus, mergePlacements } from "./circle";
import { MAX_AMOUNT } from "./money";
import type { Circle, Menu, Placement } from "./types";

type Fields = Record<string, unknown>;
const isObject = (value: unknown): value is Fields =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/** 前の版で保存したものには無いので、読めなければ 0 にする。 */
const toAmount = (value: unknown): number =>
  typeof value === "number" && Number.isInteger(value) && value > 0 && value <= MAX_AMOUNT
    ? value
    : 0;

function toPlacement(value: unknown): Placement | null {
  if (!isObject(value)) return null;
  const day = CURRENT_EVENT.days.find((d) => d.day === value["day"])?.day;
  const area = AREAS.find((a) => a === value["area"]);
  const side = (["a", "b", "ab", ""] as const).find((s) => s === value["side"]);
  const { hall, block, number } = value;
  if (day === undefined || area === undefined || side === undefined) return null;
  if (typeof hall !== "number" || !Number.isInteger(hall) || hall < 1 || hall > 8) return null;
  if (typeof block !== "string" || !/^[ぁ-んァ-ヶA-Za-z]$/u.test(block)) return null;
  if (typeof number !== "number" || !Number.isInteger(number) || number < 1 || number > 99)
    return null;
  return {
    day,
    area,
    hall,
    block,
    number,
    side,
    consigned: value["consigned"] === true,
    done: value["done"] === true,
    amount: toAmount(value["amount"]),
  };
}

function toMenu(value: unknown): Menu | null {
  if (!isObject(value)) return null;
  const { postId, images, postedAt } = value;
  if (!isPostId(postId)) return null;
  return {
    postId,
    images: Array.isArray(images) ? images.filter(isMenuImage).slice(0, 4) : [],
    postedAt: isDate(postedAt) ? postedAt : null,
  };
}

const compact = <T>(values: (T | null)[]): T[] => values.filter((value) => value !== null);

/** 保存されていたものや、読み込んだファイルの 1 件を検査する。形が違えば `null`。 */
export function toCircle(value: unknown): Circle | null {
  if (!isObject(value)) return null;
  const { handle, name, circleName, placements, menus, memo, addedAt, updatedAt } = value;
  if (!isAccount(handle) || value["event"] !== CURRENT_EVENT.id) return null;
  if (typeof name !== "string" || !Array.isArray(placements)) return null;
  const valid = mergePlacements([], compact(placements.map(toPlacement)));
  if (valid.length === 0) return null;
  const now = new Date(0).toISOString();
  return {
    handle,
    event: CURRENT_EVENT.id,
    name,
    circleName: typeof circleName === "string" ? circleName : "",
    placements: valid,
    menus: mergeMenus([], Array.isArray(menus) ? compact(menus.map(toMenu)) : []),
    memo: typeof memo === "string" ? memo : "",
    starred: value["starred"] === true,
    addedAt: isDate(addedAt) ? addedAt : now,
    updatedAt: isDate(updatedAt) ? updatedAt : now,
  };
}
