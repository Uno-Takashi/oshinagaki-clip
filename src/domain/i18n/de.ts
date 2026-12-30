import type { Area, Day, Weekday } from "../event";
import type { Warning } from "../parser";

import type { Messages } from "./index";

const AREAS: Record<Area, string> = { 東: "Ost", 西: "West", 南: "Süd" };
const WEEKDAYS: Record<Weekday, string> = {
  月: "Mo",
  火: "Di",
  水: "Mi",
  木: "Do",
  金: "Fr",
  土: "Sa",
  日: "So",
};

const number = (value: number) => value.toLocaleString("de-DE");
const day = (n: Day) => `Tag ${n}`;
const hall = (area: Area, n?: number) => (n ? `${AREAS[area]} ${n}` : AREAS[area]);
const hallHeading = (area: Area, n: number) => `${AREAS[area]}halle ${n}`;
const circles = (count: number) => `${count} Circle${count === 1 ? "" : "s"}`;

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "Die angegebenen Tage widersprechen sich. Bitte prüfen.",
  "not-on-layout": "Dieser Stand steht nicht im offiziellen Hallenplan. Bitte prüfen.",
  "hall-mismatch": "Die angegebene Halle weicht vom offiziellen Hallenplan ab. Bitte prüfen.",
};

/** ドイツ語。「お品書き」は、値段の付いた頒布物の一覧なので「Preisliste」にする（「Menü」は画面のメニューに読める）。 */
export const de: Messages = {
  lang: "de",
  appName: "Oshinagaki Clip",
  pageTitle: "Oshinagaki Clip",

  day,
  dayWithWeekday: (n, weekday) => `${day(n)} (${WEEKDAYS[weekday]})`,
  date: (monthDay, weekday) =>
    `${monthDay.split("-").toReversed().join(".")}. (${WEEKDAYS[weekday]})`,
  hall,
  hallHeading,
  list: (items) => items.join(", "),
  aside: (text) => ` (${text})`,
  circles,
  progress: (all, done) => `${done} von ${all} besucht`,
  number,
  yen: (amount) => `${number(amount)}\u00A0¥`,
  total: "Summe",
  consigned: "Kommission",
  menu: "Preisliste",
  menuOf: (name) => `Preisliste von ${name}`,
  noImage: "Kein Bild",
  close: "Schließen",
  save: "Speichern",

  amount: {
    unit: "Yen",
    placeholder: "Betrag",
    label: "Betrag (Yen)",
    of: (name) => `Betrag für ${name} (Yen)`,
  },
  cash: {
    title: "Benötigtes Bargeld",
    names: {
      1000: "1.000-Yen-Scheine",
      500: "500-Yen-Münzen",
      100: "100-Yen-Münzen",
      50: "50-Yen-Münzen",
      10: "10-Yen-Münzen",
      5: "5-Yen-Münzen",
      1: "1-Yen-Münzen",
    },
    count: (count) => String(count),
    kind: "Art",
    allDays: "Alle Tage",
    empty:
      "Trage bei einem Circle einen Betrag ein, um die Summe und die benötigten Scheine und Münzen zu sehen.",
    note: "Reicht, um bei jedem Circle passend zu zahlen.",
    filled: (n, all, filled) => `${day(n)}: Betrag bei ${filled} von ${circles(all)} eingetragen.`,
  },

  form: {
    name: "Künstler/in",
    circleName: "Circle-Name",
    optional: "Optional",
    day: "Tag",
    hall: "Halle",
    block: "Block",
    number: "Nummer",
    place: (index) => `Stand ${index}`,
    addPlace: "Weiteren Stand hinzufügen",
    removePlace: (place) => `${place} entfernen`,
    removePlaceHint: "Diesen Stand entfernen",
    missing: "Bitte Tag, Halle, Block und Nummer ausfüllen.",
    memo: "Notizen",
    memoPlaceholder: "Neuheiten-Set usw.",
    remove: "Aus der Liste entfernen",
    confirmRemove: "Wirklich entfernen",
    notOnLayout: "Diese Nummer steht nicht im offiziellen Hallenplan.",
    layoutSays: (space, where) => `Laut offiziellem Hallenplan liegt ${space} in ${where}.`,
  },

  button: {
    warnings: WARNINGS,
    inferred:
      "Bereich oder Halle waren nicht angegeben und wurden aus dem offiziellen Hallenplan ergänzt.",
    andMore: (first, rest) => `${first} +${rest}`,
    pickDay: (space) => `${space}: Tag wählen`,
    fillIn: (days) =>
      days.length > 0 ? `${days.map(day).join(", ")}: Stand eintragen` : "Zur Liste hinzufügen",
    addLabel: (text, name, places) => `${text}: ${name} zur Liste hinzufügen (${places})`,
    fillInLabel: (text, name) => `${text}: Stand von ${name} eintragen und zur Liste hinzufügen`,
    addMenu: "Preisliste hinzufügen",
    addMenuLabel: (name) => `Preisliste hinzufügen: zu den Preislisten von ${name}`,
    listed: "In der Liste",
    listedLabel: (name, places) => `In der Liste: ${name} (${places}). Bearbeiten`,
    reload: "Bitte neu laden",
    reloadHint: "Die Erweiterung wurde aktualisiert. Lade die Seite neu, um sie zu verwenden.",
    addTitle: "Zur Liste hinzufügen",
    editTitle: "In deiner Liste",
    add: "Hinzufügen",
  },

  screen: {
    openWide: "In einem Tab öffnen",
    search: "Name, Stand, Notizen",
    searchLabel: "Nach Name, Stand oder Notizen suchen",
    pendingOnly: "Noch offen",
    noMatch: "Keine passenden Circles.",
    editTitle: (name) => `${name} bearbeiten`,
    emptyTitle: (n) => `Noch keine Circles für ${day(n)}`,
    emptyBody:
      "Öffne auf X oder pixiv einen Beitrag oder das Profil eines Circles und klicke auf die Schaltfläche neben dem Namen, um ihn hier hinzuzufügen.",
    searchOnX: (event) => `Auf X nach ${event}-Preislisten suchen`,
    visited: (name) => `${name} besucht`,
    others: (places) => `Auch: ${places}`,
    star: (name) => `${name} priorisieren`,
    starOn: "Priorisieren",
    starOff: "Priorität entfernen",
    edit: "Bearbeiten",
    editOf: (name) => `${name} bearbeiten`,
    showMenu: (name) => `Preisliste von ${name} anzeigen`,
    images: "Bilder",
    imageOf: (name, index) => `Preisliste von ${name}, Bild ${index}`,
    previousImage: "Vorheriges Bild",
    nextImage: "Nächstes Bild",
    openPost: "Beitrag öffnen",
    openArtwork: "Werk öffnen",
    removeMenu: "Diese Preisliste löschen",
  },

  export: {
    title: "Exportieren",
    copyText: "Als Text kopieren",
    saveCsv: "Als CSV speichern",
    saveHtml: "Als HTML speichern",
    makingHtml: "HTML-Datei wird erstellt …",
    savedHtml: "HTML-Datei gespeichert.",
    saveJson: "Als JSON speichern",
    loadJson: "JSON laden",
    jsonFile: "JSON-Datei",
    fileName: (event) => `oshinagaki-${event}`,
    copied: "Liste kopiert.",
    copyFailed: "Kopieren fehlgeschlagen.",
    notOurs: "Diese Datei ist kein von Oshinagaki Clip gespeichertes JSON.",
    loaded: (count) => `${circles(count)} geladen.`,
    hallLine: (area, n) => `[${hallHeading(area, n)}]`,
    done: "Ja",
    columns: {
      day: "Tag",
      date: "Datum",
      hall: "Halle",
      space: "Stand",
      name: "Künstler/in",
      circleName: "Circle-Name",
      id: "ID",
      starred: "Priorität",
      done: "Besucht",
      consigned: "Kommission",
      amount: "Betrag",
      memo: "Notizen",
      profile: "Profil",
      menus: "Preislisten",
    },
  },

  checklist: {
    title: (event) => `${event}-Checkliste`,
    notSaved:
      "So geöffnet lassen sich die Häkchen nicht speichern. Beim Schließen gehen sie verloren.",
  },

  settings: {
    title: "Einstellungen",
    theme: "Farbschema",
    themes: { system: "Wie das System", light: "Hell", dark: "Dunkel" },
    language: "言語 / Language",
  },
};
