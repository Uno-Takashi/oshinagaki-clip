# AGENTS.md

X と pixiv の表示名からコミケの配置を読み取り、お品書きリストを作る Manifest V3 の拡張機能。守ることは
`.specify/memory/constitution.md`（憲章）、機能の仕様は `specs/001-circle-list/`、
`specs/002-pixiv-and-budget/`（pixiv・金額・HTML）、`specs/003-settings-and-images/`（配色・言語・画像の保存）にある。先に読む。

- TypeScript（strict）· React 19 · rspack（swc）· Tailwind CSS v4 · shadcn/ui（Base UI）· pnpm
- lint は oxlint、整形は oxfmt。ESLint と Prettier は入れない。
- 文書・コメント・テスト名は日本語。コミットメッセージは Conventional Commits。

## 確認

```bash
pnpm check             # 型・lint・整形・単体テスト
pnpm test:e2e          # dist/ を作り、拡張機能を入れた Chromium で確かめる
pnpm build-storybook
pnpm license:check     # license-whitelist.txt に無いライセンスがあれば落ちる
pnpm package           # リリースの zip。版は package.json と public/manifest.json で揃える
```

画面を変えたら、`pnpm build` の後に `node scripts/screenshots.ts` で README の画像を撮り直す（日本語のフォントが要る）。
アイコンは `public/icon/icon.svg` を直し、`node scripts/icons.mjs` で PNG を作り直す。

## 作り

```
src/
  domain/event/      開催の日程と配置表。次の開催は c109.ts に倣ってデータを足し、index.ts の CURRENT_EVENT を替える
  domain/parser/     normalize → tokenize → parsePlacements → cleanName
  domain/circle/     candidate（名前と本文を合わせる）· account（X と pixiv の ID と URL）· list（並べ替え）· money（枚数）
                     · exchange（テキスト・CSV・JSON）· checklist（HTML）· validate（保存された値の検証）
  domain/i18n/       画面の文言。ja.ts が形の元で、en・zh-CN・ko・de を合わせる。言語を足すときは settings.ts の LANGUAGES と _locales も
  application/       circleList（追加・編集・削除・読み込み）· imageSync（画像を揃える）· ports（保存先の境界）
  infrastructure/    chrome.storage.local（`circle:<開催>:<ID>` に 1 件ずつ、`settings`）· IndexedDB（画像）
  components/        ui/（shadcn/ui）· CircleForm · PlacementFields · Picture · useCircles · useImages · useMessages
  presentation/      background（画像の保存）· content（ページのボタン。サイトごとの違いは dom/sites/）· list（リストの画面）
  styles/            theme.css（両方の画面のテーマ）· page.css（リスト）· content.css（Shadow DOM）
```

## 約束

- レイヤは `domain` ← `application` ← `infrastructure` ← `components` ← `presentation`。内側は外側を import しない
  （`oxlint.config.ts` が落とす）。保存先は `ports.ts` 越しに受け取る。
- 解析の規則を変えるときは、先に `tests/unit/corpus.ts` へ例を足す。実在の人の名前・ID・画像は、テストにも文書にも書かない。
- ページの DOM を読むのは `content/dom/sites/` だけにし、変えたら `tests/e2e/fakeX.ts`・`fakePixiv.ts` の架空のページも
  合わせる。クラス名は変わるので使わない。X は `data-testid`、pixiv はリンクの形と `canonical` を頼りにする。
- pixiv は `pixiv:<番号>` で X と区別する。`i.pximg.net` の画像を外で表示する回避策は入れない（憲章 IV）。
- 保存の形に項目を足すときは、無いものを既定値で読めるようにする（`validate.ts`）。利用者の手元に前の版のリストがある。
- 画面の文言は直に書かず、`useMessages()` か引数の `t: Messages` から取る。ほかの言語の画面に日本語が残ると E2E が落ちる。
- 画像は service worker だけが取る。画面は `useImages` の手元の画像を使い、無ければ元の URL、それも無理なら `NoImage` を出す。
- `checklist.ts` の HTML には、人が書いた文字が入る。必ず `escape` を通す。
- ページに差し込むものは `createShadowMount` で作る。ポップオーバーは `body` 直下の入れ物に出す（ポストの中だと、次のポストの
  下に潜る）。クリックとキー入力は外へ伝えない（X のショートカットと、ポストのクリックでの移動が動いてしまう）。
- Shadow DOM では Tailwind の `@property` が効かない。初めの値は `content/dom/shadow.ts` が補っている。
- content script は追加のチャンクを読めない。`rspack.config.ts` の `asyncChunks: false` と `splitChunks: false` を外さない。
- 権限と対象のサイトを増やすときは、仕様と `PRIVACY.md` に理由を書く。
- 利用者に見える変更は `CHANGELOG.md` の `## Unreleased` に書く。
- GitHub flow で進める。`main` に直接コミットせず、`main` から短いブランチを切って PR を出し、CI が通ってから squash で
  マージする。マージしたブランチは消す。
