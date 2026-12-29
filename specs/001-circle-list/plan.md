# 実装計画: X の名前から配置を読み取り、お品書きリストを作る

**Branch**: `001-circle-list` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## 概要

X のページに content script を入れ、表示名と本文から配置を読み取って、名前の横にボタンを出す。押すと
`chrome.storage.local` に保存し、サイドパネルのリストに並べる。読み取りは、開催・日付・場所の印に分けてから組み合わせる
解析器で行い、足りない地区とホールは公式の配置表から補う（[research.md](./research.md) の R1・R3）。

## 技術の前提

**Language/Version**: TypeScript 7（strict）、ビルドとテストは Node.js 22 以降

**Primary Dependencies**: React 19、shadcn/ui（Base UI）、Tailwind CSS v4、lucide。ビルドは rspack

**Storage**: `chrome.storage.local`。サークルごとに 1 つの鍵（[data-model.md](./data-model.md)）

**Testing**: Vitest（解析器・リスト）、Playwright（実物の拡張機能を入れた Chromium と架空の x.com）、axe、Storybook

**Target Platform**: PC の Chrome 120 以降と Chromium 系、Manifest V3

**Project Type**: ブラウザ拡張機能（1 パッケージ）

**Performance Goals**: ボタンはポストの表示から 0.5 秒以内（SC-003）、300 件のリストは 1 秒以内（SC-004）

**Constraints**: 外部へ送信しない。権限は `storage` と `sidePanel`、対象は `https://x.com/*` だけ

**Scale/Scope**: 画面は 3 つ（ポストのボタン、プロフィールのボタン、リスト）。1 回の開催で数百サークル

## 憲章の確認

| 原則 | どう守るか |
|---|---|
| I. 推測は推測と示す | 補ったときは `inferred`、食い違いは `warnings` を付ける。警告のあるものは、押すだけでは追加せずフォームを開く |
| II. 表記ゆれは実例で決める | `tests/unit/corpus.ts` に実例の形を置き、全部を期待値と比べる |
| III. 手元だけで動く | 通信するコードが無い。権限も `storage` と `sidePanel` だけ |
| IV. X の邪魔をしない | Shadow DOM に差し込み、クリックとキー入力を外へ伝えない。目印が無ければ何も出さない |
| V. 歩く順に並べる | `domain/circle/list.ts` の並べ替えを、画面と書き出しの両方で使う |
| VI. 誰でも操作できる | リスト・フォーム・ボタンを axe で、明るい配色と暗い配色の両方で検査する |
| VII. 開催の違いはデータに | `domain/event/c109.ts` だけに書く |

違反は無い。

## 構成

### 文書

```text
specs/001-circle-list/
├── spec.md · plan.md · research.md · data-model.md · quickstart.md · tasks.md
├── contracts/parser.md      # 解析器の入出力
└── checklists/requirements.md
```

### ソースコード

```text
src/
├── domain/                  # React も Chrome も知らない
│   ├── event/               # 開催の日程と配置表
│   ├── parser/              # 正規化 → 印に分ける → 配置に組み立てる → 名前から配置を除く
│   └── circle/              # サークル、候補、並べ替えと絞り込み、書き出しと読み込み
├── application/             # 追加・編集・削除・読み込みと、保存先のポート
├── infrastructure/          # chrome.storage.local
├── components/              # shadcn/ui の部品、フォーム、保存内容の購読
├── presentation/
│   ├── background/          # アイコンでサイドパネルを開く
│   ├── content/             # X に差し込むボタン（dom/ が DOM の読み取りと Shadow DOM）
│   └── list/                # リストの画面。サイドパネルとタブで同じもの
└── styles/                  # テーマ、画面用と Shadow DOM 用の CSS
tests/{unit,e2e,support}/
```

**構成の決定**: d-party の拡張機能と同じレイヤ分けにする。解析器を画面から離すと、表記の例を素早く大量に試せる。
content script は、ボタンごとではなく 1 つの React のルートから portal で描く（ポストが多くても軽い）。

## 複雑さの記録

憲章の違反が無いので、書くことは無い。
