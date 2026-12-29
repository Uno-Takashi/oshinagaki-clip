import { inParallel } from "@/application/inParallel";
import type { SavedImage } from "@/application/ports";

/** リストの行は 80px 四方。高精細な画面でもぼやけない大きさにする。 */
const THUMBNAIL_WIDTH = 240;

/** 縦横比を変えずに、幅か高さを上限に収めて WebP にする。小さい画像は大きくしない。 */
async function shrink(
  source: Blob,
  limit: { width?: number; longSide?: number },
  quality: number,
): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  const { width, height } = bitmap;
  const scale = Math.min(
    1,
    (limit.width ?? Infinity) / width,
    (limit.longSide ?? Infinity) / Math.max(width, height),
  );
  const canvas = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.convertToBlob({ type: "image/webp", quality });
}

/** 画像を取り、一覧用の小さいものも作る。画像でなければ失敗する。 */
export async function downloadImage(url: string): Promise<SavedImage> {
  // ページで表示したときの控えには、読み取りの許可が付いていないことがある。使わずに取り直す。
  const response = await fetch(url, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const full = await response.blob();
  return { full, thumbnail: await shrink(full, { width: THUMBNAIL_WIDTH }, 0.8) };
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(reader.error ?? new Error("FileReader")));
    reader.readAsDataURL(blob);
  });
}

/** HTML に入れる画像の長い辺。縦長のお品書きが、スマートフォンの画面の幅いっぱいで読める大きさ。 */
const EMBED_LONG_SIDE = 1400;
/** 元の大きさに開くと 1 枚 10 MB ほどになるので、少しずつ進める。 */
const EMBED_PARALLEL = 4;

/** 手元にある画像を、HTML に埋め込める `data:` の URL にする。手元に無いものは入れない。 */
export async function embedImages(
  urls: Iterable<string>,
  full: (url: string) => Promise<Blob | null>,
): Promise<Map<string, string>> {
  const embedded = new Map<string, string>();
  await inParallel(new Set(urls), EMBED_PARALLEL, async (url) => {
    const blob = await full(url).catch(() => null);
    if (!blob) return;
    embedded.set(url, await toDataUrl(await shrink(blob, { longSide: EMBED_LONG_SIDE }, 0.75)));
  });
  return embedded;
}
