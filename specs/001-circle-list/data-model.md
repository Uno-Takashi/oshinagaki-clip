# データモデル

## Placement（配置）

| 項目 | 型 | 規則 |
|---|---|---|
| `day` | `1 \| 2 \| 3` | 開催の日の番号 |
| `area` | `"東" \| "西" \| "南"` | |
| `hall` | 数 | その地区にあるホール |
| `block` | 1 文字 | 東1〜3 はカタカナ、東7 は大文字、西はひらがな、南は小文字 |
| `number` | 1〜99 | 表示は 2 桁 |
| `side` | `"a" \| "b" \| "ab" \| ""` | 書かれていなければ空 |
| `consigned` | 真偽 | 「委託」と書かれている |
| `done` | 真偽 | 回った |

同じ場所かどうかは `day`・`area`・`hall`・`block`・`number` で決める（`side` の違いは同じ場所とみなし、広い方を残す）。

## Menu（お品書き）

`postId`（数字の文字列。同じ ID は 1 件）、`images`（`https://pbs.twimg.com/` の URL。0〜4 枚）、`postedAt`（ISO 8601、無ければ
`null`）。ポストの URL は `handle` と `postId` から作る。

## Circle（サークル）

| 項目 | 型 | 規則 |
|---|---|---|
| `handle` | 文字列 | X の ID。英数字と `_`、1〜15 文字。大文字・小文字を区別せずに 1 件 |
| `event` | `"C109"` | 開催 |
| `name` | 文字列 | 名前から配置の部分を除いたもの |
| `placements` | `Placement[]` | 1 つ以上。歩く順 |
| `menus` | `Menu[]` | 新しい順 |
| `memo` | 文字列 | |
| `starred` | 真偽 | 優先 |
| `addedAt` `updatedAt` | ISO 8601 | |

## 保存

`chrome.storage.local`。1 サークル 1 キー（`circle:C109:<小文字の handle>`）にする。別々のタブで同時に別のサークルを足しても、
互いを消さない。読み込むときに形を検査し、壊れたものは飛ばす。

## 追加の規則

- 既にあるサークルに追加すると、名前は新しいものに、配置は無いものだけ足し、お品書きは `postId` で足す。`done`・`memo`・
  `starred` は残す
- 名前が後で変わっても、保存した配置は変えない

## 書き出し

- JSON: `{ "format": "oshinagaki-clip", "version": 1, "event": "C109", "exportedAt": …, "circles": Circle[] }`
- CSV: 1 行 1 配置。UTF-8（BOM 付き。Excel のため）。`=` `+` `-` `@` で始まる値は先頭に `'` を付ける（数式として
  実行されないように）
