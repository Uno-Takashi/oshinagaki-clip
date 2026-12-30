import type { Area, Day, Weekday } from "../event";
import type { Warning } from "../parser";

const number = (value: number) => value.toLocaleString("ja-JP");
const day = (n: Day) => `${n}日目`;
const hall = (area: Area, n?: number) => `${area}${n ?? ""}`;

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "日付の書き方が食い違っています。合っているか確かめてください。",
  "not-on-layout": "公式の配置表に無い場所です。合っているか確かめてください。",
  "hall-mismatch": "書かれたホールが公式の配置表と違います。合っているか確かめてください。",
};

/** 日本語の文言。ほかの言語は、この形（`Messages`）に合わせて足す。 */
export const ja = {
  /** `<html lang>` に書く値。 */
  lang: "ja",
  appName: "お品書きクリップ",
  pageTitle: "即売イベントお品書きクリップ",

  day,
  dayWithWeekday: (n: Day, weekday: Weekday) => `${day(n)}(${weekday})`,
  date: (monthDay: string, weekday: Weekday) => `${monthDay.replace("-", "/")}(${weekday})`,
  hall,
  hallHeading: (area: Area, n: number) => `${hall(area, n)}ホール`,
  /** 並べて書く。 */
  list: (items: string[]) => items.join("、"),
  /** 名前の後ろに添える。 */
  aside: (text: string) => `（${text}）`,
  circles: (count: number) => `${count}件`,
  progress: (all: number | string, done: number | string) => `${all}件中 ${done}件まわった`,
  /** 桁を区切った数。金額の欄に出す。 */
  number,
  yen: (amount: number) => `${number(amount)}円`,
  total: "合計",
  consigned: "委託",
  menu: "お品書き",
  menuOf: (name: string) => `${name}のお品書き`,
  noImage: "画像なし",
  close: "閉じる",
  save: "保存",

  amount: {
    unit: "円",
    placeholder: "金額",
    label: "金額（円）",
    of: (name: string) => `${name}の金額（円）`,
  },
  cash: {
    title: "用意するお金",
    names: {
      1000: "千円札",
      500: "500円玉",
      100: "100円玉",
      50: "50円玉",
      10: "10円玉",
      5: "5円玉",
      1: "1円玉",
    },
    count: (count: number) => `${count}枚`,
    kind: "種類",
    allDays: "全日",
    empty: "サークルの「金額」に入れると、合計と、必要なお札・硬貨の枚数が出ます。",
    note: "1 件ずつ、おつりの出ない枚数です。",
    filled: (n: Day, all: number, filled: number) =>
      `${day(n)}は ${all}件中 ${filled}件に金額が入っています。`,
  },

  form: {
    name: "作者",
    circleName: "サークル名",
    optional: "任意",
    day: "日",
    hall: "ホール",
    block: "ブロック",
    number: "番号",
    place: (index: number) => `場所 ${index}`,
    addPlace: "場所を増やす",
    removePlace: (place: string) => `${place}を消す`,
    removePlaceHint: "この場所を消す",
    missing: "日・ホール・ブロック・番号をすべて入れてください。",
    memo: "メモ",
    memoPlaceholder: "新刊セット など",
    remove: "リストから削除",
    confirmRemove: "本当に削除",
    notOnLayout: "公式の配置表に無い番号です。",
    layoutSays: (space: string, where: string) => `公式の配置表では ${space} は ${where} です。`,
  },

  button: {
    warnings: WARNINGS,
    inferred: "書かれていない地区・ホールは、公式の配置表から補いました（推定）。",
    andMore: (first: string, rest: number) => `${first} ほか${rest}`,
    pickDay: (space: string) => `${space} 日付を選ぶ`,
    fillIn: (days: Day[]) =>
      days.length > 0 ? `${days.map(day).join("・")} 場所を入れる` : "リストに追加",
    addLabel: (text: string, name: string, places: string) =>
      `${text}: ${name}をお品書きリストに追加（${places}）`,
    fillInLabel: (text: string, name: string) =>
      `${text}: ${name}の場所を入れてお品書きリストに追加`,
    addMenu: "お品書きを追加",
    addMenuLabel: (name: string) => `お品書きを追加: ${name}のお品書きに追加`,
    listed: "リスト済み",
    listedLabel: (name: string, places: string) => `リスト済み: ${name}（${places}）。編集する`,
    reload: "再読み込みしてください",
    reloadHint: "拡張機能が更新されました。再読み込みすると使えます。",
    addTitle: "お品書きリストに追加",
    editTitle: "お品書きリストの内容",
    add: "追加",
  },

  screen: {
    openWide: "広い画面で開く",
    search: "名前・場所・メモ",
    searchLabel: "名前・場所・メモで探す",
    pendingOnly: "まだのみ",
    noMatch: "当てはまるサークルがありません。",
    editTitle: (name: string) => `${name} を編集`,
    emptyTitle: (n: Day) => `${day(n)}のサークルは、まだありません`,
    emptyBody:
      "X か pixiv でサークルのポストやプロフィールを開き、名前のそばに出るボタンを押すと、ここに並びます。",
    searchOnX: (event: string) => `X で「${event} お品書き」を探す`,
    visited: (name: string) => `${name}を回った`,
    others: (places: string) => `ほかに ${places}`,
    star: (name: string) => `${name}を優先`,
    starOn: "優先にする",
    starOff: "優先を外す",
    edit: "編集",
    editOf: (name: string) => `${name}を編集`,
    showMenu: (name: string) => `${name}のお品書きを見る`,
    images: "枚",
    imageOf: (name: string, index: number) => `${name}のお品書き ${index}枚目`,
    previousImage: "前の画像",
    nextImage: "次の画像",
    openPost: "ポストを開く",
    openArtwork: "作品を開く",
    removeMenu: "このお品書きを削除",
  },

  export: {
    title: "エクスポート",
    copyText: "テキストをコピー",
    saveCsv: "CSVで保存",
    saveHtml: "HTMLで保存",
    makingHtml: "HTMLを作っています…",
    savedHtml: "HTMLを保存しました。",
    saveJson: "JSONで保存",
    loadJson: "JSONを読み込む",
    jsonFile: "JSON のファイル",
    fileName: (event: string) => `お品書き-${event}`,
    copied: "リストをコピーしました。",
    copyFailed: "コピーできませんでした。",
    notOurs: "このファイルは、お品書きクリップで保存した JSON ではありません。",
    loaded: (count: number) => `${count}件を読み込みました。`,
    hallLine: (area: Area, n: number) => `【${hall(area, n)}】`,
    done: "済",
    columns: {
      day: "日",
      date: "日付",
      hall: "ホール",
      space: "スペース",
      name: "作者",
      circleName: "サークル名",
      id: "ID",
      starred: "優先",
      done: "済",
      consigned: "委託",
      amount: "金額",
      memo: "メモ",
      profile: "プロフィール",
      menus: "お品書き",
    },
  },

  checklist: {
    title: (event: string) => `${event} お品書きチェックリスト`,
    notSaved: "この開き方では印を保存できません。閉じると消えます。",
  },

  settings: {
    title: "設定",
    theme: "配色",
    themes: { system: "システムに合わせる", light: "ライト", dark: "ダーク" },
    language: "言語 / Language",
  },
};
