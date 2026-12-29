import path from "node:path";

import { type BrowserContext, chromium, test as base, type Page } from "@playwright/test";

const DIST = path.resolve(import.meta.dirname, "../../dist");

interface Fixtures {
  context: BrowserContext;
  extensionId: string;
  /** 保存されているサークル。 */
  stored: () => Promise<Record<string, unknown>[]>;
  /** リストの画面を開く。`circles` を渡すと、先に保存しておく。日時は、渡さなければ 3日目の朝。 */
  openList: (circles?: { handle: string }[], now?: string) => Promise<Page>;
}

/** 組み上がった拡張機能（dist/）を入れた Chromium。 */
export const test = base.extend<Fixtures>({
  // oxlint-disable-next-line no-empty-pattern
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      locale: "ja-JP",
      viewport: { width: 1100, height: 900 },
      args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
    await use(new URL(worker.url()).host);
  },
  stored: async ({ context, extensionId }, use) => {
    const worker = context.serviceWorkers().find((w) => w.url().includes(extensionId));
    await use(async () =>
      Object.values((await worker?.evaluate(() => chrome.storage.local.get(null))) ?? {}),
    );
  },
  openList: async ({ context, extensionId }, use) => {
    const worker = context.serviceWorkers().find((w) => w.url().includes(extensionId));
    await use(async (circles = [], now = "2026-12-31T09:00:00+09:00") => {
      await worker?.evaluate(
        (items) => chrome.storage.local.set(items),
        Object.fromEntries(circles.map((c) => [`circle:C109:${c.handle.toLowerCase()}`, c])),
      );
      const page = await context.newPage();
      await page.clock.setFixedTime(now);
      await page.goto(`chrome-extension://${extensionId}/list.html`);
      // 保存したものを読み終えるまでは、何も描かない。
      await page.getByRole("main").waitFor();
      return page;
    });
  },
});

export { expect } from "@playwright/test";
