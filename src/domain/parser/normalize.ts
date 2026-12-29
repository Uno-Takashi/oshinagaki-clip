export interface Normalized {
  text: string;
  /** `text` の i 文字目が、元の文字列のどこから始まるか。最後に元の長さを 1 つ足してある。 */
  origin: number[];
}

/** NFKC で揃わない、数字の飾り文字。 */
const NEGATIVE_CIRCLED = "❶❷❸❹❺❻❼❽❾";

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

/**
 * 全角・半角・丸数字・装飾文字を揃える。異体字セレクタや囲みなどの結合文字は捨て、濁点は残す
 * （NFKC で 1 文字にまとまる）。元の文字列での位置を覚えておき、名前の部分を切り出せるようにする。
 */
export function normalize(input: string): Normalized {
  let text = "";
  const origin: number[] = [];
  for (const { segment, index } of segmenter.segment(input)) {
    const circled = NEGATIVE_CIRCLED.indexOf(segment[0] ?? "");
    const plain =
      circled === -1
        ? segment
            .normalize("NFKC")
            .replace(/[\p{Mn}\p{Me}\p{Cf}]/gu, "")
            .replace(/[‐‑‒–—―−─━]/g, "-")
        : String(circled + 1);
    for (let i = 0; i < plain.length; i++) origin.push(index);
    text += plain;
  }
  origin.push(input.length);
  return { text, origin };
}
