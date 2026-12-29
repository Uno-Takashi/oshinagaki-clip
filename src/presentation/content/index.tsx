import { createRoot } from "react-dom/client";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore } from "@/components/useCircles";
import { chromeCircleRepository } from "@/infrastructure/ChromeCircleRepository";

import { ContentApp } from "./ContentApp";
import { createPageStore } from "./dom/pageStore";
import { createShadowMount } from "./dom/shadow";

const overlay = createShadowMount("oshinagaki-clip-overlay");
// X のヘッダーやダイアログより手前に出す。
overlay.host.style.cssText = "position:relative;z-index:9999";
document.body.append(overlay.host);

const page = createPageStore();
page.start();

createRoot(document.createElement("div")).render(
  <ContentApp
    page={page}
    circles={createCirclesStore(chromeCircleRepository)}
    list={createCircleList(chromeCircleRepository)}
    overlay={overlay.root}
  />,
);
