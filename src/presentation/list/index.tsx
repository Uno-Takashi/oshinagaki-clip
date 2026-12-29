import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore } from "@/components/useCircles";
import { chromeCircleRepository } from "@/infrastructure/ChromeCircleRepository";
import { followSystemTheme } from "@/styles/theme";

import { ListApp } from "./ListApp";
import "@/styles/page.css";

followSystemTheme(document.documentElement);

/** 同じ画面を、サイドパネルとタブの両方で使う。 */
const TAB_HASH = "#tab";
const openTab = () =>
  void chrome.tabs.create({ url: chrome.runtime.getURL(`list.html${TAB_HASH}`) });
/** 日本時間の今日。閉会の 16 時を過ぎたら、次の日の準備をする時間なので翌日にする。"sv" は YYYY-MM-DD で書く。 */
const HOURS_AFTER_CLOSING = 8;
const today = new Intl.DateTimeFormat("sv", { timeZone: "Asia/Tokyo" }).format(
  Date.now() + HOURS_AFTER_CLOSING * 3_600_000,
);

const container = document.getElementById("root");
if (container) {
  createRoot(container).render(
    <StrictMode>
      <ListApp
        circles={createCirclesStore(chromeCircleRepository)}
        list={createCircleList(chromeCircleRepository)}
        today={today}
        {...(location.hash !== TAB_HASH && { onOpenTab: openTab })}
      />
    </StrictMode>,
  );
}
