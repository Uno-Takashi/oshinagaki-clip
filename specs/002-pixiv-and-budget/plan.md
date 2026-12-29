# 実装計画: pixiv 対応、金額と小銭の計算、チェックリストの HTML

**Branch**: `002-pixiv-and-budget` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## 概要

001 の作りはそのままに、サイトごとの違いを `presentation/content/dom/sites/` に分け、金額とサークル名をデータに足す。
依存パッケージも権限（`storage`・`sidePanel`）も増やさない。対象のサイトに `https://www.pixiv.net/*` を足す。

## 憲章の確認

| 原則 | どう守るか |
|---|---|
| I. 正しく読む | 解析器は同じものを使う。canonical が揃うまで pixiv のページを読まない（[research.md](./research.md) R2） |
| II. 外へ送らない | 通信は画像の読み込みだけ。HTML のファイルも、CSP で画像のほかの通信を禁じる |
| IV. 元のページの邪魔をしない | 作者の行の下に足すだけ。画像の外部表示の禁止は回避しない（R3） |
| V. 会場で使える | 印と絞り込みは CSS だけで動く。JavaScript は、印の保存と件数だけ（R5） |
| VI. 誰でも操作できる | ごみ箱のボタンに名前を付ける。HTML も axe で検査する |

## 変わるところ

```
src/domain/circle/account.ts      X と pixiv の ID、URL、画像の検査
src/domain/circle/money.ts        金額の読み取りと枚数
src/domain/circle/checklist.ts    HTML
src/components/AmountInput.tsx    金額の欄（行・お品書き・フォームで共通）
src/presentation/list/TotalButton.tsx
src/presentation/content/dom/target.ts、sites/x.ts、sites/pixiv.ts
tests/e2e/fakePixiv.ts、pixiv.spec.ts
```

## 権限を増やす理由

`https://www.pixiv.net/*`: 作者の名前のそばにボタンを出すため。名前・題名・説明・タグだけを読み、押すまで保存しない。
