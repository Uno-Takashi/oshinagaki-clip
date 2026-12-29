import { inParallel } from "./inParallel";
import type { CircleRepository, ImageRepository, SavedImage } from "./ports";

/** 一度に取りに行く数。画像のサーバーに負担をかけない。 */
const PARALLEL = 4;

/**
 * リストにあるお品書きの画像を、手元に揃える。足りないものを取り、リストから消えたものを消す。
 * 取れなかったものは、`retry` を付けて呼ばれるまで取りに行かない（印を付けるたびに同じ失敗を繰り返さない）。
 */
export function createImageSync(
  circles: Pick<CircleRepository, "list">,
  images: Pick<ImageRepository, "urls" | "save" | "remove">,
  download: (url: string) => Promise<SavedImage>,
): (options?: { retry?: boolean }) => Promise<void> {
  const failed = new Set<string>();
  const run = async () => {
    const list = await circles.list();
    const wanted = new Set(list.flatMap((c) => c.menus.flatMap((menu) => menu.images)));
    const saved = new Set(await images.urls());
    const gone = [...saved].filter((url) => !wanted.has(url));
    if (gone.length > 0) await images.remove(gone);

    const missing = [...wanted].filter((url) => !saved.has(url) && !failed.has(url));
    await inParallel(missing, PARALLEL, async (url) => {
      try {
        await images.save(url, await download(url));
      } catch {
        // ポストが消えたか、電波か空き容量が無い。画面は元の URL の画像を出す。
        failed.add(url);
      }
    });
  };

  let running: Promise<void> | null = null;
  let again = false;
  const loop = async (): Promise<void> => {
    again = false;
    await run();
    if (again) await loop();
  };
  /** 動いている間に呼ばれたら、終わった後にもう一度見直す。 */
  return ({ retry = false } = {}) => {
    if (retry) failed.clear();
    if (running) {
      again = true;
      return running;
    }
    running = loop().finally(() => {
      running = null;
    });
    return running;
  };
}
