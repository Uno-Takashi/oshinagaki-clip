# 契約: 配置の読み取り（`parsePlacements`）

入力は文字列、出力は `ParseResult`。例外を投げない。何度呼んでも同じ結果になる。

```ts
interface ParseResult {
  mentioned: boolean;        // 今回のコミケへの言及がある（C109、冬コミ、コミケ …）
  pastEvent: number | null;  // 過去の開催だけが書かれている（C107 → 107）
  placements: ParsedPlacement[];
  days: Day[];               // 場所と結び付かなかった日付も含む、書かれている日
  name: string;              // 配置の部分を除いた名前
}
interface ParsedPlacement {
  day: Day | null; area: Area | null; hall: number | null; block: string | null; number: number;
  side: Side; consigned: boolean;
  inferred: ("area" | "hall")[];   // 配置表から補った項目
  warnings: Warning[];             // "day-conflict" | "not-on-layout" | "hall-mismatch"
}
```

## 手順

1. 書記素ごとに NFKC で揃え、元の位置を覚える。異体字セレクタ・囲み・装飾の結合文字は捨てる（濁点は残す）
2. 左から順に印を取り出す: 開催 / 他のイベント / 日付 / 場所
3. 日付と場所を結び付ける
4. 配置表で、文字の種類を揃え、地区とホールを補い、食い違いを調べる

## 結び付けの規則

- 続いている日付は 1 組。同じ種類（n日目どうし）なら複数日、違う種類（n日目と曜日）なら同じ日の言い換え。言い換えが
  食い違えば n日目 を採り `day-conflict`
- 日付が先に現れたら、場所は直前の組を使う。場所が先に現れたら、直後の組を使う
- 1 組に複数日あれば、場所を日ごとに分ける
- 場所が続くとき、地区を省いた後ろのものは前の地区を継ぐ（`西1ふ29a_へ02a`）

## 読み取らないもの

- 地区が無い場所は、日付かコミケへの言及があり、番号が 2 桁で a/b があり、配置表にあるときだけ読む
- 1 文字だけの `火` `水` `木` は、括弧の中、開催の直後、または地区・ブロックの直前にあって、前が文字でないときだけ曜日とみなす
- 他のイベントの名前の後ろの場所は、次に日付かコミケが出るまで読まない
- 過去の開催の番号だけがあるときは、`pastEvent` を返し、X のボタンには使わない
