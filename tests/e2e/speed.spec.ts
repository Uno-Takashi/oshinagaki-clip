import { circle, placement } from "../support/circles";

import { expect, test } from "./extension";
import { serveFakeX } from "./fakeX";

/** CI の計算機は遅いので、極端に遅くなったときだけ落とす。 */
const SLOWER = process.env["CI"] === undefined ? 1 : 3;

test("300 件でも、1 秒以内に開く", async ({ openList }) => {
  const many = Array.from({ length: 300 }, (_, i) =>
    circle({
      handle: `circle_${i}`,
      name: `サークル${i}`,
      placements: [
        placement({ block: "セソタチツ"[i % 5] ?? "セ", number: Math.floor(i / 5) + 1 }),
      ],
    }),
  );
  const page = await openList(many);
  const start = Date.now();
  await page.reload({ waitUntil: "commit" });
  // `expect` の再試行は間隔が広く、待ち時間が混ざる。
  await page.waitForFunction(() => document.querySelectorAll("li").length === 300, null, {
    polling: "raf",
  });
  expect(Date.now() - start).toBeLessThan(1000 * SLOWER);
});

test("ポストが増えてから 0.5 秒以内に、ボタンが出る", async ({ context, page }) => {
  const name = "ねこ@C109 3日目東2ネ03a";
  await serveFakeX(context, { posts: [{ id: "1", handle: "neko", name, text: "お品書き" }] });
  await page.goto("https://x.com/home");
  const buttons = page.getByRole("button", { name: /お品書きリストに追加/ });
  await expect(buttons).toHaveCount(1);
  const elapsed = await page.evaluate(async (tag) => {
    const cell = document.querySelector('[data-testid="cellInnerDiv"]');
    const copies = Array.from({ length: 20 }, () => {
      const copy = cell?.cloneNode(true) as HTMLElement;
      copy.querySelector(tag)?.remove();
      return copy;
    });
    const start = performance.now();
    cell?.after(...copies);
    const drawn = () =>
      copies.every((c) => c.querySelector(tag)?.shadowRoot?.querySelector("button"));
    while (!drawn() && performance.now() - start < 3000) await new Promise(requestAnimationFrame);
    return performance.now() - start;
  }, "oshinagaki-clip-button");
  await expect(buttons).toHaveCount(21);
  expect(elapsed).toBeLessThan(500 * SLOWER);
});
