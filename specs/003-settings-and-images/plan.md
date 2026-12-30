# 実装計画: 配色と言語の設定、お品書きの画像の保存

**Branch**: `003-settings-and-images` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## 概要

画像は service worker が取り、IndexedDB に置く。画面は、手元の画像があればそれを、無ければ元の URL を出す。文言は
`domain/i18n/` にまとめ、日付や場所の書き方も言語ごとに持つ。依存パッケージは増やさない。

## 憲章の確認

| 原則 | どう守るか |
|---|---|
| III. 手元だけで動く | 画像は、利用者が追加したお品書きの分だけを取る。Cookie は付けず、どこにも送らない |
| IV. 元のページの邪魔をしない | pixiv の作品の画像の制限は回避しない（[research.md](./research.md) R3）。ボタンの配色はページに合わせる |
| V. 会場で使える | HTML に画像を入れ、電波が無くても見られるようにする。開閉は CSS と `details` だけで動く |
| VI. 誰でも操作できる | 「画像なし」は文字でも示す。`<html lang>` を言語に合わせる |

## 変わるところ

```
src/domain/i18n/                  ja.ts（形の元）· en.ts · zh-CN.ts · ko.ts · de.ts · index.ts（一覧）
src/domain/settings.ts            設定の値と検証
src/application/imageSync.ts      足りない画像を取り、要らない画像を消す
src/infrastructure/IndexedDbImageRepository.ts、imageFiles.ts、ChromeSettingsRepository.ts
src/components/useImages.ts、useMessages.ts、useSettings.ts、Picture.tsx、NoImage.tsx
src/presentation/background/      画像を揃えるきっかけ
src/presentation/list/ListRoot.tsx、SettingsMenu.tsx
public/_locales/                  拡張機能の名前と説明
tests/e2e/images.spec.ts、settings.spec.ts、picture.ts
```

## 権限を増やす理由

`https://embed.pixiv.net/*`: pixiv の共有用のカードの画像を保存するため。このサーバーは、ほかのサイトからの読み取りの許可
（CORS）を返さないので、表示はできても、権限が無いと保存できない。X の画像（`pbs.twimg.com`）は許可を返すので、権限は要らない。
