import { crc32, deflateSync } from "node:zlib";

const WIDTH = 600;
const HEIGHT = 900;

type Color = readonly [number, number, number];

/** 色相は番号ごとに変える。 */
const hueOf = (id: string) => [...id].reduce((sum, char) => sum + char.charCodeAt(0) * 7, 0) % 360;

function rgb(hue: number, saturation: number, lightness: number): Color {
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    const a = saturation * Math.min(lightness, 1 - lightness);
    return Math.round(255 * (lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [channel(0), channel(8), channel(4)];
}

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const check = Buffer.alloc(4);
  check.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, check]);
}

/** お品書きの代わりの、文字の無い PNG。拡張機能は SVG を縮められないので、点の絵にする。 */
export function flatPicture(id: string): Buffer {
  const hue = hueOf(id);
  const stride = WIDTH * 3 + 1;
  const pixels = Buffer.alloc(stride * HEIGHT);
  const fill = (x: number, y: number, width: number, height: number, color: Color) => {
    const line = Buffer.alloc(width * 3, Buffer.from(color));
    for (let row = y; row < y + height; row += 1) line.copy(pixels, row * stride + 1 + x * 3);
  };
  fill(0, 0, WIDTH, HEIGHT, [255, 250, 242]);
  fill(0, 0, WIDTH, 280, rgb(hue, 0.6, 0.62));
  for (const index of [0, 1, 2]) {
    fill(60, 330 + index * 180, 150, 150, rgb(hue + index * 40, 0.55, 0.72));
    fill(240, 350 + index * 180, 280, 22, [91, 74, 63]);
    fill(240, 395 + index * 180, 180, 18, [185, 168, 151]);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(WIDTH, 0);
  header.writeUInt32BE(HEIGHT, 4);
  header.set([8, 2], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels, { level: 1 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** README の画像に使う、文字の入った絵。ブラウザで PNG にして使う。 */
export function pictureSvg(id: string): string {
  const hue = hueOf(id);
  const rows = [0, 1, 2]
    .map(
      (i) =>
        `<rect x="60" y="${330 + i * 180}" width="150" height="150" rx="8" fill="hsl(${hue + i * 40} 55% 72%)"/><rect x="240" y="${350 + i * 180}" width="280" height="22" rx="4" fill="#5b4a3f"/><rect x="240" y="${395 + i * 180}" width="180" height="18" rx="4" fill="#b9a897"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><rect width="600" height="900" fill="#fffaf2"/><rect width="600" height="280" fill="hsl(${hue} 60% 62%)"/><text x="300" y="165" font-size="72" font-weight="700" text-anchor="middle" fill="#fff" font-family="system-ui, sans-serif">お品書き</text>${rows}</svg>`;
}

/** 番号から絵を作る。 */
export type Paint = (id: string) => Buffer | Promise<Buffer>;
