/** X と pixiv の、人とお品書きの番号。pixiv のものは `pixiv:` で始める（X の ID に `:` は使えない）。 */
const PIXIV = "pixiv:";

const pixivNumber = (id: string): string | null =>
  id.startsWith(PIXIV) ? id.slice(PIXIV.length) : null;

export const pixivId = (number: string): string => `${PIXIV}${number}`;
export const isPixiv = (id: string): boolean => id.startsWith(PIXIV);

/** X の ID は大文字・小文字を区別しない。 */
export const circleId = (handle: string): string => handle.toLowerCase();

export const isHandle = (value: unknown): value is string =>
  typeof value === "string" && /^\w{1,15}$/.test(value);
export const isAccount = (value: unknown): value is string =>
  isHandle(value) || (typeof value === "string" && /^pixiv:\d{1,15}$/.test(value));
export const isPostId = (value: unknown): value is string =>
  typeof value === "string" && /^(pixiv:)?\d{1,25}$/.test(value);

/** 例: "@neko_yama"。pixiv の番号は覚えられるものではないので出さない。 */
export const accountLabel = (handle: string): string => (isPixiv(handle) ? "pixiv" : `@${handle}`);

export function profileUrl(handle: string): string {
  const number = pixivNumber(handle);
  return number === null ? `https://x.com/${handle}` : `https://www.pixiv.net/users/${number}`;
}

/** お品書きのポストか作品。pixiv で追加したサークルに、X のポストが付くこともある。 */
export function postUrl(handle: string, postId: string): string {
  const number = pixivNumber(postId);
  if (number !== null) return `https://www.pixiv.net/artworks/${number}`;
  return `https://x.com/${isPixiv(handle) ? "i" : handle}/status/${postId}`;
}

export const IMAGE_ORIGIN = "https://pbs.twimg.com/";
export const PIXIV_CARD_ORIGIN = "https://embed.pixiv.net/";
const PIXIV_CARD = `${PIXIV_CARD_ORIGIN}artwork.php?illust_id=`;

/** X の画像は、大きさの違うものが用意されている。`small` は長い辺が 680px、`medium` は 1200px。 */
const resized = (image: string, size: string) =>
  image.startsWith(IMAGE_ORIGIN) ? image.replace("name=large", `name=${size}`) : image;
export const smallImage = (image: string): string => resized(image, "small");
export const mediumImage = (image: string): string => resized(image, "medium");

/** 作品の画像は pixiv の外では表示できない。共有用に出ているカードの画像を使う。 */
export const pixivCard = (number: string): string => `${PIXIV_CARD}${number}`;
export const isMenuImage = (value: unknown): value is string =>
  typeof value === "string" && (value.startsWith(IMAGE_ORIGIN) || value.startsWith(PIXIV_CARD));
