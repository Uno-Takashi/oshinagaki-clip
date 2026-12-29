# タスク

## 土台

- [x] T101 憲章を 1.1.0 にする（対象のサイトに pixiv、制限を回避しないこと）
- [x] T102 `amount`・`circleName`・`pixiv:` の ID を足し、前の版の保存を読めるようにする（`src/domain/circle/`）

## US1 pixiv

- [x] T103 [US1] サイトごとの読み取りを分ける（`content/dom/target.ts`、`sites/x.ts`）
- [x] T104 [US1] プロフィール・作品・一覧を読む（`sites/pixiv.ts`）
- [x] T105 [US1] 別のサイトの同じサークルを 1 件にする（`findCircle`）
- [x] T106 [US1] 架空の pixiv と E2E（ページの移動、2 つの配色の axe）

## US2 お金

- [x] T107 [US2] 金額の読み取りと枚数、単体テスト（`money.ts`）
- [x] T108 [US2] 金額の欄、合計のボタン、E2E

## US3 チェックリスト

- [x] T109 [US3] HTML を作る。記号の無害化、CSP、印の保存（`checklist.ts`）
- [x] T110 [US3] ファイルを直接開いて印が残ること、axe の E2E

## US4 名前

- [x] T111 [US4] 作者とサークル名、削除のアイコン、エクスポートのメニュー

## 仕上げ

- [x] T112 README・プライバシーポリシー・AGENTS.md・CHANGELOG・画像
- [ ] T113 実際の pixiv に拡張機能を入れて確かめる（検索結果・作品・プロフィールで、ボタンの位置と追加の結果を見る）
- [ ] T114 スマートフォンのブラウザで、保存した HTML を開いて確かめる
