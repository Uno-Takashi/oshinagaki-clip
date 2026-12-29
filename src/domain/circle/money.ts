export const MAX_AMOUNT = 999_999;

/** 入力された金額を読む。空は 0（まだ入れていない）、数でなければ `null`。 */
export function parseAmount(text: string): number | null {
  const digits = text.normalize("NFKC").replace(/[\s,円¥\\]/g, "");
  if (digits === "") return 0;
  return /^\d{1,6}$/.test(digits) ? Number(digits) : null;
}

/** 例: "1,500円" */
export const yen = (amount: number): string => `${amount.toLocaleString("ja-JP")}円`;

export const DENOMINATIONS = [
  { value: 1000, label: "千円札" },
  { value: 500, label: "500円玉" },
  { value: 100, label: "100円玉" },
  { value: 50, label: "50円玉" },
  { value: 10, label: "10円玉" },
  { value: 5, label: "5円玉" },
  { value: 1, label: "1円玉" },
] as const;

/** `DENOMINATIONS` と同じ順の枚数。 */
export type Cash = number[];

/** おつりが出ないように、1 件ずつ別々に払うときの枚数。合計を崩したものとは違う。 */
export function cashFor(amounts: number[]): Cash {
  const counts = DENOMINATIONS.map(() => 0);
  for (const amount of amounts) {
    let rest = amount;
    for (const [index, { value }] of DENOMINATIONS.entries()) {
      counts[index] = (counts[index] ?? 0) + Math.floor(rest / value);
      rest %= value;
    }
  }
  return counts;
}

export const sum = (amounts: number[]): number => amounts.reduce((total, n) => total + n, 0);

/** 表に出す行。千円札・500円玉・100円玉はいつも、細かい硬貨は要るときだけ出す。 */
export const cashRows = (cash: Cash) =>
  DENOMINATIONS.map((denomination, index) => ({
    ...denomination,
    count: cash[index] ?? 0,
  })).filter(({ value, count }) => value >= 100 || count > 0);
