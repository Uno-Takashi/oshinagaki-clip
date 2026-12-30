# タスク

## 土台

- [x] T201 憲章を 1.2.0 にする（追加したお品書きの画像を取ること、`embed.pixiv.net` の権限）
- [x] T202 文言を `domain/i18n/` に移し、場所・日付・金額の書き方を言語ごとに持つ

## US1 画像を手元に置く

- [x] T203 [US1] 足りない画像を取り、要らない画像を消す（`imageSync.ts`）、単体テスト
- [x] T204 [US1] IndexedDB の保存先と、小さい画像（`IndexedDbImageRepository.ts`、`imageFiles.ts`）
- [x] T205 [US1] リストと拡大の画面で手元の画像を使う（`useImages.ts`）
- [x] T206 [US1] HTML に画像を入れ、押すと大きくなるようにする
- [x] T207 [US1] 通信を止めた E2E（保存・取り直し・100 件の HTML）

## US2 画像なし

- [x] T208 [US2] 「画像なし」の絵（`NoImage.tsx`、HTML の `none`）と E2E

## US3 配色と言語

- [x] T209 [US3] 設定の保存とメニュー、画面への反映
- [x] T210 [US3] 英語の文言、`_locales`、日本語が残っていないことの E2E
- [x] T211 [US3] Storybook のツールバーで、配色と言語を切り替える
- [x] T215 [US3] 「自動」をやめ、初めを日本語にする。前の版で保存された「自動」も日本語として読む
- [x] T216 [US3] 中国語・韓国語・ドイツ語の文言と `_locales`、フォント、金額の桁の区切り、幅 360px での E2E

## 仕上げ

- [x] T212 README・プライバシーポリシー・AGENTS.md・CHANGELOG・画像
- [x] T213 Dev Container を作り直し、中で `pnpm check` と `pnpm test:e2e` を通す
- [ ] T214 実際の X と pixiv で、画像が保存されることを確かめる
