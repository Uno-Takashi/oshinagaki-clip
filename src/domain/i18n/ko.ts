import type { Area, Day, Weekday } from "../event";
import type { Warning } from "../parser";

import type { Messages } from "./index";

const AREAS: Record<Area, string> = { 東: "동", 西: "서", 南: "남" };
const WEEKDAYS: Record<Weekday, string> = {
  月: "월",
  火: "화",
  水: "수",
  木: "목",
  金: "금",
  土: "토",
  日: "일",
};

const number = (value: number) => value.toLocaleString("ko-KR");
const day = (n: Day) => `${n}일차`;
const hall = (area: Area, n?: number) => `${AREAS[area]}${n ?? ""}`;
const circles = (count: number) => `서클 ${count}개`;

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "적힌 날짜가 서로 맞지 않습니다. 확인해 주세요.",
  "not-on-layout": "공식 배치도에 없는 부스입니다. 확인해 주세요.",
  "hall-mismatch": "적힌 홀이 공식 배치도와 다릅니다. 확인해 주세요.",
};

/**
 * 韓国語。「お品書き」は、同人の集まりで使われる「오시나가키」にする。
 * 助詞は前の音で形が変わるので、名前や場所のすぐ後ろには、形の変わらないものだけを置く。
 */
export const ko: Messages = {
  lang: "ko",
  appName: "Oshinagaki Clip",
  pageTitle: "Oshinagaki Clip",

  day,
  dayWithWeekday: (n, weekday) => `${day(n)}(${WEEKDAYS[weekday]})`,
  date: (monthDay, weekday) => `${monthDay.replace("-", "/")}(${WEEKDAYS[weekday]})`,
  hall,
  hallHeading: (area, n) => `${hall(area, n)}홀`,
  list: (items) => items.join(", "),
  aside: (text) => ` (${text})`,
  circles,
  progress: (all, done) => `${all}개 중 ${done}개 방문`,
  number,
  yen: (amount) => `${number(amount)}엔`,
  total: "합계",
  consigned: "위탁",
  menu: "오시나가키",
  menuOf: (name) => `${name}의 오시나가키`,
  noImage: "이미지 없음",
  close: "닫기",
  save: "저장",

  amount: {
    unit: "엔",
    placeholder: "금액",
    label: "금액(엔)",
    of: (name) => `${name}의 금액(엔)`,
  },
  cash: {
    title: "준비할 현금",
    names: {
      1000: "1,000엔 지폐",
      500: "500엔 동전",
      100: "100엔 동전",
      50: "50엔 동전",
      10: "10엔 동전",
      5: "5엔 동전",
      1: "1엔 동전",
    },
    count: (count) => String(count),
    kind: "종류",
    allDays: "전체 일정",
    empty: "서클의 '금액'을 입력하면 합계와 필요한 지폐와 동전 수가 여기에 표시됩니다.",
    note: "서클마다 거스름돈 없이 낼 수 있는 수량입니다.",
    filled: (n, all, filled) =>
      `${day(n)}: ${circles(all)} 중 ${filled}개에 금액이 입력되어 있습니다.`,
  },

  form: {
    name: "작가",
    circleName: "서클명",
    optional: "선택 사항",
    day: "날짜",
    hall: "홀",
    block: "블록",
    number: "번호",
    place: (index) => `부스 ${index}`,
    addPlace: "부스 추가",
    removePlace: (place) => `${place} 삭제`,
    removePlaceHint: "이 부스 삭제",
    missing: "날짜, 홀, 블록, 번호를 모두 입력해 주세요.",
    memo: "메모",
    memoPlaceholder: "신간 세트 등",
    remove: "목록에서 삭제",
    confirmRemove: "정말 삭제",
    notOnLayout: "공식 배치도에 없는 번호입니다.",
    layoutSays: (space, where) => `공식 배치도에는 ${space} 부스가 ${where}에 있습니다.`,
  },

  button: {
    warnings: WARNINGS,
    inferred: "적혀 있지 않은 구역이나 홀은 공식 배치도를 보고 채웠습니다(추정).",
    andMore: (first, rest) => `${first} 외 ${rest}곳`,
    pickDay: (space) => `${space} 날짜 선택`,
    fillIn: (days) => (days.length > 0 ? `${days.map(day).join(", ")} 부스 입력` : "목록에 추가"),
    addLabel: (text, name, places) => `${text}: ${name} 목록에 추가 (${places})`,
    fillInLabel: (text, name) => `${text}: ${name}의 부스를 입력하고 목록에 추가`,
    addMenu: "오시나가키 추가",
    addMenuLabel: (name) => `오시나가키 추가: ${name}의 오시나가키에 추가`,
    listed: "목록에 있음",
    listedLabel: (name, places) => `목록에 있음: ${name} (${places}). 편집`,
    reload: "새로고침해 주세요",
    reloadHint: "확장 프로그램이 업데이트되었습니다. 페이지를 새로고침하면 사용할 수 있습니다.",
    addTitle: "목록에 추가",
    editTitle: "목록에 있는 내용",
    add: "추가",
  },

  screen: {
    openWide: "탭에서 열기",
    search: "이름, 부스, 메모",
    searchLabel: "이름, 부스, 메모로 검색",
    pendingOnly: "미방문만",
    noMatch: "조건에 맞는 서클이 없습니다.",
    editTitle: (name) => `${name} 편집`,
    emptyTitle: (n) => `${day(n)} 서클이 아직 없습니다`,
    emptyBody:
      "X나 pixiv에서 서클의 게시물이나 프로필을 열고 이름 옆의 버튼을 누르면 여기에 추가됩니다.",
    searchOnX: (event) => `X에서 ${event} 오시나가키 검색`,
    visited: (name) => `${name} 방문함`,
    others: (places) => `다른 부스: ${places}`,
    star: (name) => `${name} 우선`,
    starOn: "우선으로 표시",
    starOff: "우선 해제",
    edit: "편집",
    editOf: (name) => `${name} 편집`,
    showMenu: (name) => `${name}의 오시나가키 보기`,
    images: "장",
    imageOf: (name, index) => `${name}의 오시나가키, ${index}번째 이미지`,
    previousImage: "이전 이미지",
    nextImage: "다음 이미지",
    openPost: "게시물 열기",
    openArtwork: "작품 열기",
    removeMenu: "이 오시나가키 삭제",
  },

  export: {
    title: "내보내기",
    copyText: "텍스트로 복사",
    saveCsv: "CSV로 저장",
    saveHtml: "HTML로 저장",
    makingHtml: "HTML을 만드는 중…",
    savedHtml: "HTML을 저장했습니다.",
    saveJson: "JSON으로 저장",
    loadJson: "JSON 불러오기",
    jsonFile: "JSON 파일",
    fileName: (event) => `oshinagaki-${event}`,
    copied: "목록을 복사했습니다.",
    copyFailed: "복사하지 못했습니다.",
    notOurs: "Oshinagaki Clip에서 저장한 JSON 파일이 아닙니다.",
    loaded: (count) => `${circles(count)}를 불러왔습니다.`,
    hallLine: (area, n) => `[${hall(area, n)}홀]`,
    done: "예",
    columns: {
      day: "일차",
      date: "날짜",
      hall: "홀",
      space: "부스",
      name: "작가",
      circleName: "서클명",
      id: "ID",
      starred: "우선",
      done: "방문",
      consigned: "위탁",
      amount: "금액",
      memo: "메모",
      profile: "프로필",
      menus: "오시나가키",
    },
  },

  checklist: {
    title: (event) => `${event} 체크리스트`,
    notSaved: "이 방법으로 열면 체크 표시를 저장할 수 없습니다. 닫으면 사라집니다.",
  },

  settings: {
    title: "설정",
    theme: "테마",
    themes: { system: "시스템 설정에 맞춤", light: "라이트", dark: "다크" },
    language: "言語 / Language",
  },
};
