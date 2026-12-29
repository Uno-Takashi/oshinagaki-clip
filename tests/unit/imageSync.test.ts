import { describe, expect, it, vi } from "vitest";

import { createImageSync } from "@/application/imageSync";

import { circle } from "../support/circles";
import { memoryImageRepository } from "../support/memoryImageRepository";
import { memoryRepository } from "../support/memoryRepository";

const url = (name: string) => `https://pbs.twimg.com/media/${name}?format=jpg&name=large`;
const image = { full: new Blob(["full"]), thumbnail: new Blob(["small"]) };
type Download = (url: string) => Promise<typeof image>;
const withImages = (handle: string, ...names: string[]) =>
  circle({ handle, menus: [{ postId: "1", images: names.map(url), postedAt: null }] });

describe("画像を手元に揃える", () => {
  it("足りないものだけを取り、リストから消えたものを消す", async () => {
    const circles = memoryRepository([withImages("a", "1", "2"), withImages("b", "2", "3")]);
    const images = memoryImageRepository({ [url("1")]: image, [url("old")]: image });
    const download = vi.fn<Download>(() => Promise.resolve(image));
    const sync = createImageSync(circles, images, download);
    await sync();
    expect(download.mock.calls).toEqual([[url("2")], [url("3")]]);
    expect((await images.urls()).toSorted()).toEqual(["1", "2", "3"].map(url));

    await circles.remove("a");
    await sync();
    expect((await images.urls()).toSorted()).toEqual(["2", "3"].map(url));
    expect(download).toHaveBeenCalledTimes(2);
  });

  it("取れなくても残りは取る。取れなかったものは、頼まれたときだけもう一度試す", async () => {
    const circles = memoryRepository([withImages("a", "1", "2")]);
    const images = memoryImageRepository();
    let online = false;
    const download = vi.fn<Download>((target) =>
      online || target === url("2") ? Promise.resolve(image) : Promise.reject(new Error("404")),
    );
    const sync = createImageSync(circles, images, download);
    await sync();
    expect(await images.urls()).toEqual([url("2")]);

    online = true;
    await sync();
    expect(download).toHaveBeenCalledTimes(2);
    await sync({ retry: true });
    expect(await images.urls()).toEqual([url("2"), url("1")]);
  });

  it("動いている間に増えたものも、続けて取る。同じものを二重に取らない", async () => {
    const circles = memoryRepository([withImages("a", "1")]);
    const images = memoryImageRepository();
    const waiting: (() => void)[] = [];
    const download = vi.fn<Download>(
      () => new Promise((resolve) => waiting.push(() => resolve(image))),
    );
    const sync = createImageSync(circles, images, download);
    const first = sync();
    await vi.waitFor(() => expect(waiting).toHaveLength(1));
    await circles.save([withImages("b", "2")]);
    void sync();
    void sync();
    waiting[0]?.();
    await vi.waitFor(() => expect(waiting).toHaveLength(2));
    waiting[1]?.();
    await first;
    expect(download.mock.calls).toEqual([[url("1")], [url("2")]]);
    expect(await images.urls()).toEqual(["1", "2"].map(url));
  });
});
