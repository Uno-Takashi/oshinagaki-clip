import { useSyncExternalStore } from "react";

import type { CircleRepository } from "@/application/ports";
import { type Circle, circleId } from "@/domain/circle";

export interface CirclesState {
  loaded: boolean;
  circles: Circle[];
  byId: ReadonlyMap<string, Circle>;
}

/** 保存されているサークルを持ち、変更に追従する。1 ページに 1 つ作る。 */
export function createCirclesStore(repository: CircleRepository) {
  let state: CirclesState = { loaded: false, circles: [], byId: new Map() };
  const listeners = new Set<() => void>();
  const reload = async () => {
    const circles = await repository.list();
    state = { loaded: true, circles, byId: new Map(circles.map((c) => [circleId(c.handle), c])) };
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
  };
}

export type CirclesStore = ReturnType<typeof createCirclesStore>;

export const useCircles = (store: CirclesStore): CirclesState =>
  useSyncExternalStore(store.subscribe, store.getState);
