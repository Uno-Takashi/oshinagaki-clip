/**
 * X で実際に見た表示名の「形」を写したもの（specs/001-circle-list/research.md の R3）。名前はすべて架空。
 * 期待する値は `日 地区 ホール ブロック 番号 a/b` をつなげて書く。分からない項目は `?`。複数は空白で区切る。
 */
export interface Sample {
  text: string;
  expected: string;
  name?: string;
}

export const NAMES: Sample[] = [
  // --- n日目 ---
  { text: "ねこやま@C109 3日目東2ネ03a", expected: "3東2ネ03a", name: "ねこやま" },
  { text: "ねこやま⛄C109 1日目 東1ア19ab", expected: "1東1ア19ab", name: "ねこやま⛄" },
  { text: "ねこやま@C109 二日目西あ42a", expected: "2西2あ42a", name: "ねこやま" },
  { text: "ねこやま@c109　1日目東２ナ46b", expected: "1東2ナ46b" },
  { text: "ねこやま＠C1092日目西あ69ab", expected: "2西2あ69ab", name: "ねこやま" },
  { text: "Kujira ^^ C109 2日目西1ひ25ab", expected: "2西1ひ25ab", name: "Kujira ^^" },
  {
    text: "Kujira C109 2日目西1め69ab 3日目東1ク08b",
    expected: "2西1め69ab 3東1ク08b",
    name: "Kujira",
  },
  { text: "ねこやま🐾C109 1日目(火)東1【ア31ab】", expected: "1東1ア31ab", name: "ねこやま🐾" },
  { text: "ねこやま@C109 1日目西2あ-52ab", expected: "1西2あ52ab" },
  { text: "ねこやま C109 2日目西め 42ab", expected: "2西1め42ab" },
  { text: "ねこやま🍃🌸@C109 3日目ふ-10ab", expected: "3西1ふ10ab", name: "ねこやま🍃🌸" },
  { text: "Kujira @ C109 三日目(木)東7-P01ab", expected: "3東7P01ab", name: "Kujira" },
  { text: "ねこやま🌃C109 3 日目東2ア47ab", expected: "3東2ア47ab" },
  { text: "ねこ やま*C109_2日目 西1め06ab", expected: "2西1め06ab", name: "ねこ やま" },
  { text: "ね̤̮こ̤̮や̤̮ま̤̮🌙@C109/2日目/東1 ク-45a", expected: "2東1ク45a" },
  { text: "ねこやま🧸C109 2日目 南1-s35ab", expected: "2南1s35ab" },
  { text: "ねこやま🤍🖤12/30*C109２日目 西ま-45a🐅", expected: "2西1ま45a", name: "ねこやま🤍🖤" },
  { text: "ねこやま🐙C109 1日目東７Ｄ24ab▶️2日目 西１め40a", expected: "1東7D24ab 2西1め40a" },
  { text: "ねこやま@C109 ３日目（木）東3ア-58b", expected: "3東3ア58b" },
  { text: "Kujira C109 1日目 東7ｰＵ06ab", expected: "1東7U06ab", name: "Kujira" },
  { text: "ねこやま🎀C109 3日目 ウ17ab", expected: "3東1ウ17ab" },
  {
    text: "🍥猫山くじら/NekoyamaKujira🍥C109 2日目 南a-32ab",
    expected: "2南2a32ab",
    name: "🍥猫山くじら/NekoyamaKujira🍥",
  },
  { text: "ねこやま ➡️ C109 💖 2日目 西「に」13ab", expected: "2西1に13ab" },
  { text: "ねこやま。🦊🍠 C109 2日目 め47ab", expected: "2西1め47ab", name: "ねこやま。🦊🍠" },
  { text: "ねこやま❄️C109 3日目東3【ア65ab】🍰🍫🤍", expected: "3東3ア65ab" },
  { text: "ねこやま⚓️📸C109 1日目 南1ホール aブロック40ab", expected: "1南1a40ab" },
  { text: "ねこやま。🌱🦉C109 1日目東２テ02a 2日目西１め49ab", expected: "1東2テ02a 2西1め49ab" },
  {
    text: "Kujira / whalecell @C109 1日目東Ｑ-26ab",
    expected: "1東7Q26ab",
    name: "Kujira / whalecell",
  },
  { text: "kujira(くじら)🐰🌙C109/3日目西1め-24ab", expected: "3西1め24ab" },
  {
    text: "猫山(ねこやま)＠C109一日目(火)西1め40-ab",
    expected: "1西1め40ab",
    name: "猫山(ねこやま)",
  },
  { text: "ねこやま@C109-2日目西あ53ab", expected: "2西2あ53ab" },
  { text: "ねこやま@C109_2日目【東ア26ab】", expected: "2東1ア26ab" },
  { text: "Kujira🐇🎀C109２日目は27a", expected: "2西1は27a", name: "Kujira🐇🎀" },
  { text: "ねこやま■SD(デフォルメ)11月〜お仕事募集中🎀C109 1日目東7 A08ab", expected: "1東7A08ab" },
  { text: "ねこやま＠C109 1日目東ネ-26a委託", expected: "1東2ネ26a委", name: "ねこやま" },
  { text: "ねこやま@C109 2日目(水) 西１ホール ま48ab", expected: "2西1ま48ab" },
  {
    text: "猫山くじら@うみべの本6巻発売-C109(2日目)西2た-03b",
    expected: "2西2た03b",
    name: "猫山くじら@うみべの本6巻発売",
  },
  { text: "猫山@C109_3日目_め-27ab", expected: "3西1め27ab", name: "猫山" },
  { text: "KujiraBerry ⬛︎C109 3日目 西２ホール た12a", expected: "3西2た12a" },
  {
    text: "Nekoyama/ネコヤマ//C109 3日目 西 ふ-36ab// whalecell",
    expected: "3西1ふ36ab",
    name: "Nekoyama/ネコヤマ",
  },
  { text: "Neko-2D-【C109 3日目 西1 ひ52ab】", expected: "3西1ひ52ab", name: "Neko-2D" },
  { text: "猫山K大|C109-3日目西２そ14ab", expected: "3西2そ14ab", name: "猫山K大" },
  { text: "ねこ＠c109_3日目西2さ-26ab", expected: "3西2さ26ab" },
  {
    text: "ねこおじたん🍀C109・3日目【東1・ウ-29ab】🍀新刊更新",
    expected: "3東1ウ29ab",
    name: "ねこおじたん🍀",
  },
  { text: "ねこやま🌛🪽C109✦3日目西め71ab", expected: "3西1め71ab" },
  { text: "Kujira@C109/1日目/東2/二58b🩹", expected: "1東2ニ58b", name: "Kujira" },
  {
    text: "猫山@C109:2日目西1ほ16a・3日目南2c34b （海辺同好会）",
    expected: "2西1ほ16a 3南2c34b",
    name: "猫山（海辺同好会）",
  },
  {
    text: "ねこ🐕❄️@C109 2日目 西1 【な-06b】／3日目 東7 【P-09a】",
    expected: "2西1な06b 3東7P09a",
    name: "ねこ🐕❄️",
  },
  {
    text: "ねこ@C109 【2日目西2「あ73a」3日目西2「こ52a」】",
    expected: "2西2あ73a 3西2こ52a",
    name: "ねこ",
  },

  // --- 曜日 ---
  { text: "猫山ヤマ@C109木曜日西２「た04a」", expected: "3西2た04a", name: "猫山ヤマ" },
  { text: "ねこ@C109木曜日東ウ13a", expected: "3東1ウ13a" },
  { text: "千猫夜☃C109木曜つ11ab", expected: "3西1つ11ab", name: "千猫夜☃" },
  { text: "Neko@猫山連合C109木曜日東A25ab", expected: "3東7A25ab" },
  { text: "かに＠c109 木曜日西１ホール ふ31b", expected: "3西1ふ31b" },
  { text: "三毛ちょこ🍫C109木曜 東1〚ア20ab〛", expected: "3東1ア20ab" },
  { text: "ネコモル@C109木曜セ24a", expected: "3東2セ24a", name: "ネコモル" },
  {
    text: "ねこさい/C109木曜西1ふ52ab/『うみべの本』発売中",
    expected: "3西1ふ52ab",
    name: "ねこさい",
  },
  {
    text: "猫飴＠C109火曜(1日目)東ア-37ab、木曜(3日目)東I-47ab",
    expected: "1東1ア37ab 3東7I47ab",
    name: "猫飴",
  },
  { text: "ねこり*C109火曜南2a20ab/木曜東7A26a", expected: "1南2a20ab 3東7A26a" },
  { text: "ねこ@C109(水)南1【m-01ab】", expected: "2南1m01ab", name: "ねこ" },
  { text: "ねこ🕊️C109 3日目(木)西あ55ab", expected: "3西2あ55ab" },
  { text: "ねこ@C109木 東2ネ03a", expected: "3東2ネ03a" },
  { text: "ねこ㈭東２ﾈ03a", expected: "3東2ネ03a" },

  // --- 月日 ---
  {
    text: "ねこ＠冬コミ3日目12/31 (東京ビッグサイト 南１階o-09a)",
    expected: "3南1o09a",
    name: "ねこ",
  },
  { text: "ねこ🩵12/31冬コミ東2・ニ08🩵", expected: "3東2ニ08", name: "ねこ🩵" },
  { text: "Nekohane 26/12/29（火)C109 東E02b", expected: "1東7E02b", name: "Nekohane" },
  { text: "🎨📷neko@C109冬コミ12/29(火)東1ケ‐17ab🍋🥃", expected: "1東1ケ17ab", name: "🎨📷neko" },
  { text: "猫山真琴＠冬コミ 30日(水)東 B-09a", expected: "2東7B09a" },
  { text: "📛ねこ@12/30【冬コミ】東ミ16b", expected: "2東3ミ16b" },
  { text: "ねこ 冬コミ12月31日西2あ05a", expected: "3西2あ05a" },
  { text: "猫山 NEKO@C109 南1【r10a】12/30 2日目", expected: "2南1r10a", name: "猫山 NEKO" },

  // --- 冬コミ、並べ方、打ち間違い ---
  {
    text: "なつねこ🍚冬コミ■1日目東7Ａ01a ■2日目南1ａ44ab いちごいず",
    expected: "1東7A01a 2南1a44ab",
    name: "なつねこ🍚",
  },
  {
    text: "neko(ねこのみ🍄) 冬ｺﾐ3日目東1ｱ19 ちょろねこ",
    expected: "3東1ア19",
    name: "neko(ねこのみ🍄)",
  },
  { text: "ねこ@冬ｺﾐ3日目東7J04a", expected: "3東7J04a" },
  { text: "ねこ@冬コミ1日目(東2ノ19a)", expected: "1東2ノ19a" },
  { text: "ねこ_冬コミ/1日目東7/D48a", expected: "1東7D48a", name: "ねこ" },
  { text: "火猫(ヒネコ)@冬コミ2日目東7ホールB-41a", expected: "2東7B41a", name: "火猫(ヒネコ)" },
  { text: "ねこ@冬コミ2日目 東7(B08ab)薬味さらい", expected: "2東7B08ab" },
  { text: "ねこ@冬コミ1日目【東ク34-ab】", expected: "1東1ク34ab" },
  { text: "満腹神社@冬コミ2日目12/30東７「Ｎ02ab」", expected: "2東7N02ab" },
  { text: "ねこ🌸C109 1日目東ヌ37ab／2日目南S44ab", expected: "1東2ヌ37ab 2南1s44ab" },
  { text: "ねこ@C109 2日目 西1ヘ01ab", expected: "2西1へ01ab" },
  { text: "ねこ@C109 1・2日目 東ア01a", expected: "1東1ア01a 2東1ア01a" },
  { text: "ねこ@C109 ①日目 東ア01a", expected: "1東1ア01a" },
  { text: "ねこ@C109 1️⃣日目 東ア01a", expected: "1東1ア01a" },
  { text: "Neko C109 Day3 East 7 K-10a", expected: "3東7K10a", name: "Neko" },
  { text: "Neko C109 Thu 南2 c-34b", expected: "3南2c34b" },
  { text: "ねこ@C109最終日 西地区 め ブロック 27 ab", expected: "3西1め27ab" },
  { text: "C109 3日目 東ウ02b ねこやま", expected: "3東1ウ02b", name: "ねこやま" },
  { text: "ねこ@C109 2日目 西1ふ29a_へ02a", expected: "2西1ふ29a 2西1へ02a" },

  // --- 欠けているもの、別のイベント、過去の開催 ---
  { text: "ねこヒレ@C109-2日目南29ab", expected: "2南??29ab", name: "ねこヒレ" },
  { text: "ねこ@C109 東2ネ03a", expected: "?東2ネ03a", name: "ねこ" },
  {
    text: "ねこ＠C1092日目西あ69ab/3日目東V25a こみトレ4号館Ａ40ab 台湾FF参加",
    expected: "2西2あ69ab 3東7V25a",
    name: "ねこ",
  },
  { text: "ねこ@例大祭 あ01a C109 2日目西1つ20ab", expected: "2西1つ20ab" },
  { text: "ねこ@C108 日曜 東A01a → C109 3日目 西2き12a", expected: "3西2き12a" },
];

/** 配置の無いもの。何も読み取ってはいけない。 */
export const NOTHING: string[] = [
  "ねこやま",
  "東ねこ",
  "南野くじら",
  "鈴木東",
  "火曜日のねこ",
  "ヒカルネコ(ハイパーねこ寿勤務エンジニア)",
  "水木くじら＠新刊発売中",
  "西へ10分のねこ",
  "コミケおじさん",
  "ねこ@A24bの本",
  "",
];
