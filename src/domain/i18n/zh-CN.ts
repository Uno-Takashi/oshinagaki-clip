import type { Area, Day, Weekday } from "../event";
import type { Warning } from "../parser";

import type { Messages } from "./index";

const AREAS: Record<Area, string> = { 東: "东", 西: "西", 南: "南" };
const WEEKDAYS: Record<Weekday, string> = {
  月: "周一",
  火: "周二",
  水: "周三",
  木: "周四",
  金: "周五",
  土: "周六",
  日: "周日",
};

const number = (value: number) => value.toLocaleString("zh-CN");
const day = (n: Day) => `第${n}天`;
const hall = (area: Area, n?: number) => `${AREAS[area]}${n ?? ""}`;

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "所写的日期互相矛盾，请确认是否正确。",
  "not-on-layout": "官方配置图上没有这个摊位，请确认是否正确。",
  "hall-mismatch": "所写的展馆与官方配置图不一致，请确认是否正确。",
};

/** 簡体字の中国語。「お品書き」は、同人の集まりで使われる「品书」にする。「¥」は人民元と紛らわしいので使わない。 */
export const zhCN: Messages = {
  lang: "zh-CN",
  appName: "Oshinagaki Clip",
  pageTitle: "Oshinagaki Clip",

  day,
  dayWithWeekday: (n, weekday) => `${day(n)} ${WEEKDAYS[weekday]}`,
  date: (monthDay, weekday) => `${monthDay.replace("-", "/")} ${WEEKDAYS[weekday]}`,
  hall,
  hallHeading: (area, n) => `${hall(area, n)}馆`,
  list: (items) => items.join("、"),
  aside: (text) => `（${text}）`,
  circles: (count) => `${count} 个社团`,
  progress: (all, done) => `共 ${all} 个，已逛 ${done} 个`,
  number,
  yen: (amount) => `${number(amount)} 日元`,
  total: "合计",
  consigned: "寄售",
  menu: "品书",
  menuOf: (name) => `${name} 的品书`,
  noImage: "无图片",
  close: "关闭",
  save: "保存",

  amount: {
    unit: "日元",
    label: "金额（日元）",
    of: (name) => `${name} 的金额（日元）`,
  },
  cash: {
    title: "要准备的现金",
    names: {
      1000: "1,000 日元纸币",
      500: "500 日元硬币",
      100: "100 日元硬币",
      50: "50 日元硬币",
      10: "10 日元硬币",
      5: "5 日元硬币",
      1: "1 日元硬币",
    },
    count: (count) => String(count),
    kind: "种类",
    allDays: "所有日期",
    empty: "填写社团的“金额”后，这里会显示合计，以及需要的纸币和硬币数量。",
    note: "按在每个社团都无需找零来计算。",
    filled: (n, all, filled) => `${day(n)}共 ${all} 个社团，其中 ${filled} 个已填写金额。`,
  },

  form: {
    name: "作者",
    circleName: "社团名",
    optional: "选填",
    day: "日期",
    hall: "展馆",
    block: "区块",
    number: "编号",
    place: (index) => `摊位 ${index}`,
    addPlace: "添加摊位",
    removePlace: (place) => `删除${place}`,
    removePlaceHint: "删除这个摊位",
    missing: "请填写日期、展馆、区块和编号。",
    memo: "备注",
    memoPlaceholder: "新刊套装等",
    remove: "从列表中删除",
    confirmRemove: "确定删除",
    notOnLayout: "官方配置图上没有这个编号。",
    layoutSays: (space, where) => `在官方配置图上，${space} 位于${where}。`,
  },

  button: {
    warnings: WARNINGS,
    inferred: "没有写明的展区或展馆，已根据官方配置图补全（推测）。",
    andMore: (first, rest) => `${first} 等，另有 ${rest} 处`,
    pickDay: (space) => `${space} 选择日期`,
    fillIn: (days) => (days.length > 0 ? `${days.map(day).join("、")} 填写摊位` : "添加到列表"),
    addLabel: (text, name, places) => `${text}：将 ${name} 添加到列表（${places}）`,
    fillInLabel: (text, name) => `${text}：填写 ${name} 的摊位并添加到列表`,
    addMenu: "添加品书",
    addMenuLabel: (name) => `添加品书：添加到 ${name} 的品书`,
    listed: "已在列表中",
    listedLabel: (name, places) => `已在列表中：${name}（${places}）。编辑`,
    reload: "请刷新页面",
    reloadHint: "扩展程序已更新，刷新页面后即可使用。",
    addTitle: "添加到列表",
    editTitle: "列表中的内容",
    add: "添加",
  },

  screen: {
    openWide: "在标签页中打开",
    search: "名称、摊位、备注",
    searchLabel: "按名称、摊位或备注搜索",
    pendingOnly: "只看未逛",
    noMatch: "没有符合条件的社团。",
    editTitle: (name) => `编辑 ${name}`,
    emptyTitle: (n) => `${day(n)}还没有社团`,
    emptyBody: "在 X 或 pixiv 上打开社团的帖子或个人主页，点击名称旁边的按钮，就会添加到这里。",
    searchOnX: (event) => `在 X 上搜索 ${event} 的品书`,
    visited: (name) => `已逛 ${name}`,
    others: (places) => `另有 ${places}`,
    star: (name) => `优先 ${name}`,
    starOn: "设为优先",
    starOff: "取消优先",
    edit: "编辑",
    editOf: (name) => `编辑 ${name}`,
    showMenu: (name) => `查看 ${name} 的品书`,
    images: "张",
    imageOf: (name, index) => `${name} 的品书，第 ${index} 张`,
    previousImage: "上一张图片",
    nextImage: "下一张图片",
    openPost: "打开帖子",
    openArtwork: "打开作品",
    removeMenu: "删除这份品书",
  },

  export: {
    title: "导出",
    copyText: "复制为文本",
    saveCsv: "保存为 CSV",
    saveHtml: "保存为 HTML",
    makingHtml: "正在生成 HTML…",
    savedHtml: "已保存 HTML。",
    saveJson: "保存为 JSON",
    loadJson: "导入 JSON",
    jsonFile: "JSON 文件",
    fileName: (event) => `oshinagaki-${event}`,
    copied: "已复制列表。",
    copyFailed: "复制失败。",
    notOurs: "这不是由 Oshinagaki Clip 保存的 JSON 文件。",
    loaded: (count) => `已导入 ${count} 个社团。`,
    hallLine: (area, n) => `【${hall(area, n)}馆】`,
    done: "是",
    columns: {
      day: "第几天",
      date: "日期",
      hall: "展馆",
      space: "摊位",
      name: "作者",
      circleName: "社团名",
      id: "ID",
      starred: "优先",
      done: "已逛",
      consigned: "寄售",
      amount: "金额",
      memo: "备注",
      profile: "个人主页",
      menus: "品书",
    },
  },

  checklist: {
    title: (event) => `${event} 品书清单`,
    notSaved: "以这种方式打开时无法保存勾选，关闭后会丢失。",
  },

  settings: {
    title: "设置",
    theme: "配色",
    themes: { system: "跟随系统", light: "浅色", dark: "深色" },
    language: "言語 / Language",
  },
};
