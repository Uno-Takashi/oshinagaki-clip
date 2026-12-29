import type { ImageRepository, SavedImage } from "@/application/ports";

/** 画像の保存先の代わり。Storybook とテストで使う。 */
export function memoryImageRepository(initial: Record<string, SavedImage> = {}): ImageRepository {
  const images = new Map(Object.entries(initial));
  const listeners = new Set<() => void>();
  const changed = () => {
    for (const listener of listeners) listener();
    return Promise.resolve();
  };
  return {
    urls: () => Promise.resolve([...images.keys()]),
    thumbnails: () =>
      Promise.resolve(new Map([...images].map(([url, { thumbnail }]) => [url, thumbnail]))),
    full: (url) => Promise.resolve(images.get(url)?.full ?? null),
    save: (url, image) => {
      images.set(url, image);
      return changed();
    },
    remove: (urls) => {
      for (const url of urls) images.delete(url);
      return changed();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
