# タスク: X の名前から配置を読み取り、お品書きリストを作る

**Input**: [spec.md](./spec.md)、[plan.md](./plan.md)、[research.md](./research.md)、[data-model.md](./data-model.md)、
[contracts/parser.md](./contracts/parser.md)

`[P]` は並行できるもの、`[USn]` は対応するユーザーストーリー。

## Phase 1: 準備

- [x] T001 rspack・TypeScript・Tailwind CSS・oxlint・oxfmt・Vitest・Playwright を設定する（`package.json`、`*.config.ts`）
- [x] T002 [P] shadcn/ui（Base UI）とテーマを入れる（`components.json`、`src/styles/`、`src/components/ui/`）
- [x] T003 [P] マニフェストとアイコンを作る（`public/`、`scripts/icons.mjs`）

## Phase 2: 土台

- [x] T004 C109 の日程と配置表（`src/domain/event/`）
- [x] T005 サークル・配置・お品書きの型と、保存された値の検証（`src/domain/circle/`）
- [x] T006 保存先のポートと `chrome.storage.local` の実装（`src/application/ports.ts`、`src/infrastructure/`）

## Phase 3: US2 書き方が違っても同じ場所として読む (P1)

US1 と US3 が使うので先に作る。

- [x] T007 [US2] 実例の形を写したコーパスとテスト（`tests/unit/corpus.ts`、`tests/unit/parser.test.ts`）
- [x] T008 [US2] 文字の正規化（`src/domain/parser/normalize.ts`）
- [x] T009 [US2] 開催・日付・場所の印への分割と、配置の組み立て（`tokenize.ts`、`parsePlacements.ts`）
- [x] T010 [US2] 名前から配置の部分を除く（`cleanName.ts`）

## Phase 4: US1 ポストからワンクリックで追加する (P1) 🎯 MVP

- [x] T011 [US1] ポストから名前・本文・画像を読む（`src/presentation/content/dom/targets.ts`）
- [x] T012 [US1] Shadow DOM と、X との入力の切り分け（`dom/shadow.ts`、`dom/pageStore.ts`）
- [x] T013 [US1] ボタン（`CircleButton.tsx`、`ContentApp.tsx`）
- [x] T014 [US1] 架空の x.com での E2E（`tests/e2e/fakeX.ts`、`tests/e2e/x.spec.ts`）

## Phase 5: US3 プロフィールから追加・修正する (P1)

- [x] T015 [US3] 配置のフォーム（`src/components/CircleForm.tsx`、`PlacementFields.tsx`）
- [x] T016 [US3] プロフィールのボタンと、自己紹介からの読み取り
- [x] T017 [US3] 編集とリストからの削除、E2E

## Phase 6: US4 リストを見て回る (P1)

- [x] T018 [US4] 並べ替え・絞り込み（`src/domain/circle/list.ts`）
- [x] T019 [US4] リストの画面とお品書きの表示（`src/presentation/list/`）
- [x] T020 [US4] サイドパネル（`src/presentation/background/`）
- [x] T021 [US4] E2E と、300 件の速さの測定（`tests/e2e/list.spec.ts`、`speed.spec.ts`）

## Phase 7: US5 持ち出す (P2)

- [x] T022 [US5] テキスト・CSV・JSON（`src/domain/circle/exchange.ts`）
- [x] T023 [US5] 書き出しのメニューと読み込み（`ExportMenu.tsx`）、テスト

## Phase 8: 仕上げ

- [x] T024 [P] 明るい配色と暗い配色での axe の検査
- [x] T025 [P] Storybook（`.storybook/`、`src/**/*.stories.tsx`）
- [x] T026 [P] README・プライバシーポリシー・AGENTS.md・CHANGELOG
- [x] T027 [P] CI、Dependabot、gitleaks、ライセンスの検査、Dev Container
- [ ] T028 ログインした実際の X に拡張機能を入れて確かめる（[quickstart.md](./quickstart.md) の手順）

## 依存関係

Phase 1 → 2 → 3 → 4 の順。Phase 5 は 4 のボタンを使う。Phase 6 と 7 は Phase 2 だけに依存し、4・5 と並行できる。
