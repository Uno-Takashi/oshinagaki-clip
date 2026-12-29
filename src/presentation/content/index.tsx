import { createRoot } from "react-dom/client";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore } from "@/components/useCircles";
import { createSettingsStore } from "@/components/useSettings";
import { chromeCircleRepository } from "@/infrastructure/ChromeCircleRepository";
import { chromeSettingsRepository } from "@/infrastructure/ChromeSettingsRepository";

import { ContentApp } from "./ContentApp";
import { createPageStore } from "./dom/pageStore";
import { createShadowMount } from "./dom/shadow";
import { pixiv } from "./dom/sites/pixiv";
import { x } from "./dom/sites/x";

const overlay = createShadowMount("oshinagaki-clip-overlay");
// ページのヘッダーやダイアログより手前に出す。
overlay.host.style.cssText = "position:relative;z-index:9999";
document.body.append(overlay.host);

const page = createPageStore(location.hostname === "www.pixiv.net" ? pixiv : x);
page.start();

createRoot(document.createElement("div")).render(
  <ContentApp
    page={page}
    circles={createCirclesStore(chromeCircleRepository)}
    settings={createSettingsStore(chromeSettingsRepository)}
    list={createCircleList(chromeCircleRepository)}
    overlay={overlay.root}
  />,
);
