import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const svg = readFileSync("public/icon/icon.svg", "utf8");
const b = await chromium.launch();
for (const size of [16, 32, 48, 128]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(
    `<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await p.screenshot({ path: `public/icon/icon${size}.png`, omitBackground: true });
}
await b.close();
