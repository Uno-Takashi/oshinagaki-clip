import type { Area, Day, Weekday } from "../event";
import type { Warning } from "../parser";

import type { Messages } from "./index";

const AREAS: Record<Area, string> = { 東: "East", 西: "West", 南: "South" };
const WEEKDAYS: Record<Weekday, string> = {
  月: "Mon",
  火: "Tue",
  水: "Wed",
  木: "Thu",
  金: "Fri",
  土: "Sat",
  日: "Sun",
};

const number = (value: number) => value.toLocaleString("en-US");
const day = (n: Day) => `Day ${n}`;
const hall = (area: Area, n?: number) => (n ? `${AREAS[area]} ${n}` : AREAS[area]);
const plural = (count: number, one: string) => `${count} ${one}${count === 1 ? "" : "s"}`;

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "The dates written here do not agree. Please check the day.",
  "not-on-layout": "This space is not on the official floor plan. Please check it.",
  "hall-mismatch": "The hall written here differs from the official floor plan. Please check it.",
};

/** 英語の文言。ブロックのかなは会場の表示と同じなので、訳さない。 */
export const en: Messages = {
  lang: "en",
  appName: "Oshinagaki Clip",
  pageTitle: "Oshinagaki Clip",

  day,
  dayWithWeekday: (n, weekday) => `${day(n)} (${WEEKDAYS[weekday]})`,
  date: (monthDay, weekday) => `${monthDay.replace("-", "/")} (${WEEKDAYS[weekday]})`,
  hall,
  hallHeading: (area, n) => `${AREAS[area]} Hall ${n}`,
  list: (items) => items.join(", "),
  aside: (text) => ` (${text})`,
  circles: (count) => plural(count, "circle"),
  progress: (all, done) => `${done} of ${all} visited`,
  number,
  yen: (amount) => `¥${number(amount)}`,
  total: "Total",
  consigned: "Consigned",
  menu: "Menu",
  menuOf: (name) => `Menu of ${name}`,
  noImage: "No image",
  close: "Close",
  save: "Save",

  amount: {
    unit: "yen",
    placeholder: "Amount",
    label: "Amount (yen)",
    of: (name) => `Amount for ${name} (yen)`,
  },
  cash: {
    title: "Cash to bring",
    names: {
      1000: "¥1,000 notes",
      500: "¥500 coins",
      100: "¥100 coins",
      50: "¥50 coins",
      10: "¥10 coins",
      5: "¥5 coins",
      1: "¥1 coins",
    },
    count: (count) => String(count),
    kind: "Kind",
    allDays: "All days",
    empty: "Enter an amount for a circle to see the total, and the notes and coins you need.",
    note: "Enough to pay each circle exactly, without change.",
    filled: (n, all, filled) => `${day(n)}: ${filled} of ${plural(all, "circle")} have an amount.`,
  },

  form: {
    name: "Creator",
    circleName: "Circle name",
    optional: "Optional",
    day: "Day",
    hall: "Hall",
    block: "Block",
    number: "Number",
    place: (index) => `Space ${index}`,
    addPlace: "Add another space",
    removePlace: (place) => `Remove ${place}`,
    removePlaceHint: "Remove this space",
    missing: "Please fill in the day, hall, block and number.",
    memo: "Notes",
    memoPlaceholder: "New book set, etc.",
    remove: "Remove from list",
    confirmRemove: "Really remove",
    notOnLayout: "This number is not on the official floor plan.",
    layoutSays: (space, where) => `On the official floor plan, ${space} is in ${where}.`,
  },

  button: {
    warnings: WARNINGS,
    inferred: "The area or hall was not written, so it was filled in from the official floor plan.",
    andMore: (first, rest) => `${first} +${rest}`,
    pickDay: (space) => `${space}: pick a day`,
    fillIn: (days) => (days.length > 0 ? `${days.map(day).join(", ")}: add space` : "Add to list"),
    addLabel: (text, name, places) => `${text}: add ${name} to your list (${places})`,
    fillInLabel: (text, name) => `${text}: enter the space of ${name} and add to your list`,
    addMenu: "Add menu",
    addMenuLabel: (name) => `Add menu: add this to the menus of ${name}`,
    listed: "In list",
    listedLabel: (name, places) => `In list: ${name} (${places}). Edit`,
    reload: "Please reload",
    reloadHint: "The extension was updated. Reload the page to use it.",
    addTitle: "Add to your list",
    editTitle: "In your list",
    add: "Add",
  },

  screen: {
    openWide: "Open in a tab",
    search: "Name, space or notes",
    searchLabel: "Search by name, space or notes",
    pendingOnly: "To visit",
    noMatch: "No circles match.",
    editTitle: (name) => `Edit ${name}`,
    emptyTitle: (n) => `No circles for ${day(n)} yet`,
    emptyBody:
      "Open a circle's post or profile on X or pixiv, and press the button next to the name to add it here.",
    searchOnX: (event) => `Search X for ${event} menus`,
    visited: (name) => `Visited ${name}`,
    others: (places) => `Also at ${places}`,
    star: (name) => `Prioritize ${name}`,
    starOn: "Prioritize",
    starOff: "Remove priority",
    edit: "Edit",
    editOf: (name) => `Edit ${name}`,
    showMenu: (name) => `Show the menu of ${name}`,
    images: "images",
    imageOf: (name, index) => `Menu of ${name}, image ${index}`,
    previousImage: "Previous image",
    nextImage: "Next image",
    openPost: "Open post",
    openArtwork: "Open artwork",
    removeMenu: "Delete this menu",
  },

  export: {
    title: "Export",
    copyText: "Copy as text",
    saveCsv: "Save as CSV",
    saveHtml: "Save as HTML",
    makingHtml: "Making the HTML file…",
    savedHtml: "Saved the HTML file.",
    saveJson: "Save as JSON",
    loadJson: "Load JSON",
    jsonFile: "JSON file",
    fileName: (event) => `oshinagaki-${event}`,
    copied: "Copied your list.",
    copyFailed: "Could not copy.",
    notOurs: "This file is not JSON saved by Oshinagaki Clip.",
    loaded: (count) => `Loaded ${plural(count, "circle")}.`,
    hallLine: (area, n) => `[${AREAS[area]} Hall ${n}]`,
    done: "Yes",
    columns: {
      day: "Day",
      date: "Date",
      hall: "Hall",
      space: "Space",
      name: "Creator",
      circleName: "Circle name",
      id: "ID",
      starred: "Priority",
      done: "Visited",
      consigned: "Consigned",
      amount: "Amount",
      memo: "Notes",
      profile: "Profile",
      menus: "Menus",
    },
  },

  checklist: {
    title: (event) => `${event} checklist`,
    notSaved: "Opened this way, check marks cannot be saved. They are lost when you close it.",
  },

  settings: {
    title: "Settings",
    theme: "Theme",
    themes: { system: "Match system", light: "Light", dark: "Dark" },
    language: "言語 / Language",
  },
};
