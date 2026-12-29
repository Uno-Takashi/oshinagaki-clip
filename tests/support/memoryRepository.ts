import type { CircleRepository } from "@/application/ports";
import { type Circle, circleId } from "@/domain/circle";

/** 保存先の代わり。Storybook とテストで使う。 */
export function memoryRepository(initial: Circle[] = []): CircleRepository {
  const circles = new Map(initial.map((c) => [circleId(c.handle), c]));
  const listeners = new Set<() => void>();
  const changed = () => {
    for (const listener of listeners) listener();
  };
  return {
    list: () => Promise.resolve([...circles.values()]),
    get: (handle) => Promise.resolve(circles.get(circleId(handle)) ?? null),
    save: (saved) => {
      for (const circle of saved) circles.set(circleId(circle.handle), circle);
      changed();
      return Promise.resolve();
    },
    remove: (handle) => {
      circles.delete(circleId(handle));
      changed();
      return Promise.resolve();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
