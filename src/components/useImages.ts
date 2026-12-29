import { useEffect, useState, useSyncExternalStore } from "react";

import type { ImageRepository } from "@/application/ports";

export interface ImagesState {
  loaded: boolean;
  /** 画像の URL → 手元の小さい画像の URL。 */
  thumbnails: ReadonlyMap<string, string>;
}

/** 何枚も続けて保存されるので、まとめて読み直す。 */
const RELOAD_DELAY_MS = 150;

/** 手元に保存した画像を持ち、増減に追従する。1 ページに 1 つ作る。 */
export function createImagesStore(repository: ImageRepository) {
  let state: ImagesState = { loaded: false, thumbnails: new Map() };
  const listeners = new Set<() => void>();
  const reload = async () => {
    const blobs = await repository.thumbnails().catch(() => new Map<string, Blob>());
    const known = state.thumbnails;
    const thumbnails = new Map(
      [...blobs].map(([url, blob]) => [url, known.get(url) ?? URL.createObjectURL(blob)]),
    );
    for (const [url, local] of known) if (!thumbnails.has(url)) URL.revokeObjectURL(local);
    state = { loaded: true, thumbnails };
    for (const listener of listeners) listener();
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  repository.subscribe(() => {
    timer ??= setTimeout(() => {
      timer = undefined;
      void reload();
    }, RELOAD_DELAY_MS);
  });
  void reload();
  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    full: repository.full,
  };
}

export type ImagesStore = ReturnType<typeof createImagesStore>;

export const useImages = (store: ImagesStore): ImagesState =>
  useSyncExternalStore(store.subscribe, store.getState);

/** 大きい画像。手元に無ければ元の URL。調べている間は `null`。 */
export function useFullImage(store: ImagesStore, url: string): string | null {
  const [found, setFound] = useState<{ url: string; src: string } | null>(null);
  useEffect(() => {
    let local: string | null = null;
    let current = true;
    const show = (blob: Blob | null) => {
      if (!current) return;
      if (blob) local = URL.createObjectURL(blob);
      setFound({ url, src: local ?? url });
    };
    store.full(url).then(show, () => show(null));
    return () => {
      current = false;
      if (local) URL.revokeObjectURL(local);
    };
  }, [store, url]);
  return found?.url === url ? found.src : null;
}
