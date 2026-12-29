import type { ImageRepository } from "@/application/ports";

/** `chrome.storage` は 10 MB までなので、画像は IndexedDB に置く。拡張機能の中の、どの画面からも同じものが見える。 */
const DATABASE = "oshinagaki-clip-images";
const FULL = "full";
const THUMBNAIL = "thumbnail";

const done = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error ?? new Error("IndexedDB")));
  });

const finished = (transaction: IDBTransaction): Promise<void> =>
  new Promise((resolve, reject) => {
    transaction.addEventListener("complete", () => resolve());
    transaction.addEventListener("abort", () =>
      reject(transaction.error ?? new Error("IndexedDB")),
    );
  });

export function createImageRepository(): ImageRepository {
  let opened: Promise<IDBDatabase> | null = null;
  const database = () => {
    opened ??= (() => {
      const request = indexedDB.open(DATABASE, 1);
      request.addEventListener("upgradeneeded", () => {
        request.result.createObjectStore(FULL);
        request.result.createObjectStore(THUMBNAIL);
      });
      return done(request);
    })();
    return opened;
  };
  // 自分の変更は `BroadcastChannel` では自分に届かないので、直接も知らせる。
  const channel = new BroadcastChannel(DATABASE);
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };
  channel.addEventListener("message", notify);

  const write = async (change: (full: IDBObjectStore, thumbnail: IDBObjectStore) => void) => {
    const transaction = (await database()).transaction([FULL, THUMBNAIL], "readwrite");
    change(transaction.objectStore(FULL), transaction.objectStore(THUMBNAIL));
    await finished(transaction);
    channel.postMessage(null);
    notify();
  };
  const read = async (store: string) => (await database()).transaction(store).objectStore(store);

  return {
    urls: async () => (await done((await read(THUMBNAIL)).getAllKeys())).map(String),

    async thumbnails() {
      const store = await read(THUMBNAIL);
      const [keys, blobs] = await Promise.all([
        done(store.getAllKeys()),
        done(store.getAll() as IDBRequest<Blob[]>),
      ]);
      return new Map(blobs.map((blob, index) => [String(keys[index]), blob]));
    },

    full: async (url) =>
      (await done((await read(FULL)).get(url) as IDBRequest<Blob | undefined>)) ?? null,

    save: (url, image) =>
      write((full, thumbnail) => {
        full.put(image.full, url);
        thumbnail.put(image.thumbnail, url);
      }),

    remove: (urls) =>
      write((full, thumbnail) => {
        for (const url of urls) {
          full.delete(url);
          thumbnail.delete(url);
        }
      }),

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
