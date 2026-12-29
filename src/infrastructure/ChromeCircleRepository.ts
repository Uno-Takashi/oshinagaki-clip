import type { CircleRepository } from "@/application/ports";
import { circleId, toCircle } from "@/domain/circle";
import { CURRENT_EVENT } from "@/domain/event";

const PREFIX = `circle:${CURRENT_EVENT.id}:`;
const keyOf = (handle: string) => `${PREFIX}${circleId(handle)}`;

/**
 * 1 サークルを 1 つのキーに保存する。別々のタブで同時に別のサークルを足しても、互いを消さない。
 */
export const chromeCircleRepository: CircleRepository = {
  async list() {
    const all = await chrome.storage.local.get(null);
    return Object.entries(all)
      .filter(([key]) => key.startsWith(PREFIX))
      .map(([, value]) => toCircle(value))
      .filter((circle) => circle !== null);
  },

  async get(handle) {
    const key = keyOf(handle);
    return toCircle((await chrome.storage.local.get(key))[key]);
  },

  async save(circles) {
    await chrome.storage.local.set(Object.fromEntries(circles.map((c) => [keyOf(c.handle), c])));
  },

  async remove(handle) {
    await chrome.storage.local.remove(keyOf(handle));
  },

  subscribe(listener) {
    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === "local" && Object.keys(changes).some((key) => key.startsWith(PREFIX)))
        listener();
    };
    chrome.storage.onChanged.addListener(onChanged);
    return () => chrome.storage.onChanged.removeListener(onChanged);
  },
};
