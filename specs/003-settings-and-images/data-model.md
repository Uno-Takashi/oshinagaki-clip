# データモデル（002 からの変更）

## 設定（`chrome.storage.local` の `settings`）

| 項目 | 値 | 初めの値 |
|---|---|---|
| `theme` | `system` / `light` / `dark` | `system` |
| `language` | `ja` / `en` / `zh-CN` / `ko` / `de` | `ja` |

知らない値は、初めの値として読む。0.0.3 までにあった `language: "auto"` も `ja` になる。JSON のエクスポートには入れない。

## 画像（IndexedDB の `oshinagaki-clip-images`、版 1）

| 入れ物 | 鍵 | 値 |
|---|---|---|
| `full` | 画像の URL | 取ったままの画像（`Blob`） |
| `thumbnail` | 画像の URL | 幅 240px の WebP（`Blob`） |

2 つは一緒に書き、一緒に消す。どのサークルのお品書きにも無い URL のものは消す。サークルの保存の形は変わらない。
