import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore } from "@/components/useCircles";
import { createImagesStore } from "@/components/useImages";
import { createSettingsStore } from "@/components/useSettings";
import { chromeCircleRepository } from "@/infrastructure/ChromeCircleRepository";
import { chromeSettingsRepository } from "@/infrastructure/ChromeSettingsRepository";
import { createImageRepository } from "@/infrastructure/IndexedDbImageRepository";
import { followTheme } from "@/styles/theme";

import { ListRoot } from "./ListRoot";
import "@/styles/page.css";

// 設定を読み終えるまでの一瞬も、OS の配色に合わせておく。
followTheme(document.documentElement, "system")();

// 取れていない画像があれば、裏で取り直してもらう。
chrome.runtime.connect();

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
      <ListRoot
        settings={createSettingsStore(chromeSettingsRepository)}
        circles={createCirclesStore(chromeCircleRepository)}
        images={createImagesStore(createImageRepository())}
        list={createCircleList(chromeCircleRepository)}
        today={today}
        {...(location.hash !== TAB_HASH && { onOpenTab: openTab })}
      />
    </StrictMode>,
  );
}
