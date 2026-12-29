import { createImageSync } from "@/application/imageSync";
import { chromeCircleRepository } from "@/infrastructure/ChromeCircleRepository";
import { downloadImage } from "@/infrastructure/imageFiles";
import { createImageRepository } from "@/infrastructure/IndexedDbImageRepository";

/** ツールバーのアイコンを押すと、サイドパネルにリストを開く。 */
void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

/**
 * お品書きの画像を手元に保存する。リストが変わったときと、起動・更新したとき、リストを開いたとき（前に取れなかったものを
 * もう一度試す）に動く。
 */
const sync = createImageSync(chromeCircleRepository, createImageRepository(), async (url) => {
  // 30 秒何も無いと、service worker は止められる。API を呼ぶと延びる。
  await chrome.runtime.getPlatformInfo();
  return downloadImage(url);
});
chromeCircleRepository.subscribe(() => void sync());
const retry = () => void sync({ retry: true });
chrome.runtime.onStartup.addListener(retry);
chrome.runtime.onInstalled.addListener(retry);
chrome.runtime.onConnect.addListener(retry);
