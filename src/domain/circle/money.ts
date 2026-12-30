export const MAX_AMOUNT = 999_999;

/** 金額の欄で、打たずに選べる金額。 */
export const USUAL_AMOUNTS = [500, 1000, 1500, 2000, 5000] as const;

/**
 * 入力された金額を読む。空は 0（まだ入れていない）、数でなければ `null`。
 * 円に小数は無いので、ドイツ語の「1.500」のように 3 桁ごとに打たれた点は、桁の区切りとして読む。
 */
export function parseAmount(text: string): number | null {
  const digits = text
    .normalize("NFKC")
    .replace(/[\s,円¥\\]/g, "")
    .replace(/^\d{1,3}(\.\d{3})+$/, (grouped) => grouped.replaceAll(".", ""));
  if (digits === "") return 0;
  return /^\d{1,6}$/.test(digits) ? Number(digits) : null;
}

export const DENOMINATIONS = [1000, 500, 100, 50, 10, 5, 1] as const;

/** `DENOMINATIONS` と同じ順の枚数。 */
export type Cash = number[];

/** おつりが出ないように、1 件ずつ別々に払うときの枚数。合計を崩したものとは違う。 */
export function cashFor(amounts: number[]): Cash {
  const counts = DENOMINATIONS.map(() => 0);
  for (const amount of amounts) {
    let rest = amount;
    for (const [index, value] of DENOMINATIONS.entries()) {
      counts[index] = (counts[index] ?? 0) + Math.floor(rest / value);
      rest %= value;
    }
  }
  return counts;
}

export const sum = (amounts: number[]): number => amounts.reduce((total, n) => total + n, 0);

/** 表に出す行。千円札・500円玉・100円玉はいつも、細かい硬貨は要るときだけ出す。 */
export const cashRows = (cash: Cash) =>
  DENOMINATIONS.map((value, index) => ({
    value,
    count: cash[index] ?? 0,
  })).filter(({ value, count }) => value >= 100 || count > 0);
