# AGENTS.md

X の表示名からコミケの配置を読み取り、お品書きリストを作る Manifest V3 の拡張機能。守ることは
`.specify/memory/constitution.md`（憲章）、機能の仕様は `specs/001-circle-list/` にある。先に読む。

- TypeScript（strict）· React 19 · rspack（swc）· Tailwind CSS v4 · shadcn/ui（Base UI）· pnpm
- lint は oxlint、整形は oxfmt。ESLint と Prettier は入れない。
- 文書・コメント・テスト名は日本語。コミットメッセージは Conventional Commits。

## 確認

```bash
pnpm check             # 型・lint・整形・単体テスト
pnpm test:e2e          # dist/ を作り、拡張機能を入れた Chromium で確かめる
pnpm build-storybook
pnpm license:check     # license-whitelist.txt に無いライセンスがあれば落ちる
```

画面を変えたら、`pnpm build` の後に `node scripts/screenshots.ts` で README の画像を撮り直す（日本語のフォントが要る）。

## 作り

```
src/
  domain/event/      開催の日程と配置表。次の開催は c109.ts に倣ってデータを足し、index.ts の CURRENT_EVENT を替える
  domain/parser/     normalize → tokenize → parsePlacements → cleanName
  domain/circle/     candidate（名前と本文を合わせる）· list（並べ替え）· exchange（書き出し）· validate（保存された値の検証）
  application/       circleList（追加・編集・削除・読み込み）· ports（保存先の境界）
  infrastructure/    chrome.storage.local。`circle:<開催>:<ID>` に 1 件ずつ
  components/        ui/（shadcn/ui）· CircleForm · PlacementFields · useCircles
  presentation/      background · content（X のボタン）· list（リストの画面）
  styles/            theme.css（両方の画面のテーマ）· page.css（リスト）· content.css（Shadow DOM）
```

## 約束

- レイヤは `domain` ← `application` ← `infrastructure` ← `components` ← `presentation`。内側は外側を import しない
  （`oxlint.config.ts` が落とす）。保存先は `ports.ts` 越しに受け取る。
- 解析の規則を変えるときは、先に `tests/unit/corpus.ts` へ例を足す。実在の人の名前・ID・画像は、テストにも文書にも書かない。
- X の DOM は `data-testid` だけを頼りにする（クラス名は変わる）。読むのは `content/dom/targets.ts` だけにし、変えたら
  `tests/e2e/fakeX.ts` の架空のページも合わせる。
- X に差し込むものは `createShadowMount` で作る。ポップオーバーは `body` 直下の入れ物に出す（ポストの中だと、次のポストの
  下に潜る）。クリックとキー入力は外へ伝えない（X のショートカットと、ポストのクリックでの移動が動いてしまう）。
- Shadow DOM では Tailwind の `@property` が効かない。初めの値は `content/dom/shadow.ts` が補っている。
- content script は追加のチャンクを読めない。`rspack.config.ts` の `asyncChunks: false` と `splitChunks: false` を外さない。
- 権限と対象のサイトを増やすときは、仕様と `PRIVACY.md` に理由を書く。
- 利用者に見える変更は `CHANGELOG.md` の `## Unreleased` に書く。
