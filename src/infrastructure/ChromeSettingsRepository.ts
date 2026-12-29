import type { SettingsRepository } from "@/application/ports";
import { toSettings } from "@/domain/settings";

const KEY = "settings";

export const chromeSettingsRepository: SettingsRepository = {
  async get() {
    return toSettings((await chrome.storage.local.get(KEY))[KEY]);
  },

  async save(settings) {
    await chrome.storage.local.set({ [KEY]: settings });
  },

  subscribe(listener) {
    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === "local" && KEY in changes) listener();
    };
    chrome.storage.onChanged.addListener(onChanged);
    return () => chrome.storage.onChanged.removeListener(onChanged);
  },
};
