import {
  type Circle,
  fromJson,
  mergeCircles,
  mergePlacements,
  type Placement,
  placementKey,
  register,
  type Registration,
} from "@/domain/circle";

import type { CircleRepository } from "./ports";

export type CircleEdit = Partial<
  Pick<Circle, "name" | "circleName" | "placements" | "memo" | "starred">
>;
export type PlacementEdit = Partial<Pick<Placement, "done" | "amount">>;

/** リストへの操作。ページのボタンとリストの画面が共有する。 */
export function createCircleList(
  repository: CircleRepository,
  now = () => new Date().toISOString(),
) {
  const update = async (handle: string, change: (circle: Circle) => Circle): Promise<void> => {
    const known = await repository.get(handle);
    if (known) await repository.save([{ ...change(known), updatedAt: now() }]);
  };

  return {
    async add(registration: Registration): Promise<void> {
      const known = await repository.get(registration.handle);
      await repository.save([register(known, registration, now())]);
    },

    /** 配置は丸ごと置き換える。変わらない場所の印は残す。 */
    async edit(handle: string, edit: CircleEdit): Promise<void> {
      await update(handle, (circle) => {
        if (!edit.placements) return { ...circle, ...edit };
        const keys = new Set(edit.placements.map(placementKey));
        const kept = circle.placements.filter((p) => keys.has(placementKey(p)));
        const sides = new Map(edit.placements.map((p) => [placementKey(p), p]));
        const placements = mergePlacements(kept, edit.placements).map((p) => {
          const wanted = sides.get(placementKey(p));
          if (!wanted) return p;
          const { side, consigned, amount } = wanted;
          return { ...p, side, consigned, amount };
        });
        return { ...circle, ...edit, placements };
      });
    },

    /** 1 か所の印か金額を変える。 */
    async editPlacement(handle: string, placement: Placement, edit: PlacementEdit): Promise<void> {
      const key = placementKey(placement);
      await update(handle, (circle) => ({
        ...circle,
        placements: circle.placements.map((p) => (placementKey(p) === key ? { ...p, ...edit } : p)),
      }));
    },

    async removeMenu(handle: string, postId: string): Promise<void> {
      await update(handle, (circle) => ({
        ...circle,
        menus: circle.menus.filter((menu) => menu.postId !== postId),
      }));
    },

    remove: (handle: string): Promise<void> => repository.remove(handle),

    /** 控えを今のリストに足す。読み込んだ件数を返す。この拡張機能の控えでなければ `null`。 */
    async importJson(text: string): Promise<number | null> {
      const imported = fromJson(text);
      if (!imported) return null;
      const merged = await Promise.all(
        imported.map(async (circle) => {
          const known = await repository.get(circle.handle);
          return known ? mergeCircles(known, circle) : circle;
        }),
      );
      await repository.save(merged);
      return merged.length;
    },
  };
}

export type CircleList = ReturnType<typeof createCircleList>;
