import { useSyncExternalStore } from "react";

import type { SettingsRepository } from "@/application/ports";
import type { Settings } from "@/domain/settings";

/** 保存されている設定を持ち、変更に追従する。読み終えるまでは `null`。 */
export function createSettingsStore(repository: SettingsRepository) {
  let state: Settings | null = null;
  const listeners = new Set<() => void>();
  const reload = async () => {
    state = await repository.get();
    for (const listener of listeners) listener();
  };
  repository.subscribe(() => void reload());
  void reload();
  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    change: async (change: Partial<Settings>): Promise<void> =>
      repository.save({ ...(await repository.get()), ...change }),
  };
}

export type SettingsStore = ReturnType<typeof createSettingsStore>;

export const useSettings = (store: SettingsStore): Settings | null =>
  useSyncExternalStore(store.subscribe, store.getState);
