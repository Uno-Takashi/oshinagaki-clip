import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore } from "@/components/useCircles";
import { createImagesStore } from "@/components/useImages";
import type { Circle } from "@/domain/circle";
import { DEFAULT_SETTINGS } from "@/domain/settings";

import { SAMPLES } from "../../../tests/support/circles";
import { memoryImageRepository } from "../../../tests/support/memoryImageRepository";
import { memoryRepository } from "../../../tests/support/memoryRepository";
import { ListApp } from "./ListApp";

const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900"><rect width="600" height="900" fill="#fffaf2"/><rect width="600" height="280" fill="#d9694c"/><text x="300" y="165" font-size="72" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">お品書き</text></svg>',
)}`;

/** 架空の画像の URL は開けないので、絵に置き換える。 */
const CIRCLES: Circle[] = SAMPLES.map((sample) => ({
  ...sample,
  menus: sample.menus.map((menu) => ({ ...menu, images: menu.images.map(() => PICTURE) })),
}));

interface SceneProps {
  circles: Circle[];
  today: string;
  sidePanel: boolean;
}

function Scene({ circles, today, sidePanel }: SceneProps) {
  const { store, images, list } = useMemo(() => {
    const repository = memoryRepository(circles);
    return {
      store: createCirclesStore(repository),
      images: createImagesStore(memoryImageRepository()),
      list: createCircleList(repository),
    };
  }, [circles]);
  // 選んだことだけを覚える。実際の配色と言語は、Storybook のツールバーで切り替える。
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  return (
    <ListApp
      circles={store}
      images={images}
      list={list}
      settings={settings}
      onSettings={(change) => setSettings({ ...settings, ...change })}
      today={today}
      {...(sidePanel && { onOpenTab: () => undefined })}
    />
  );
}

/** お品書きリストの画面。サイドパネルとタブで同じものを使う。 */
const meta = {
  title: "リスト/ListApp",
  component: Scene,
  parameters: { layout: "fullscreen" },
  args: { circles: CIRCLES, today: "2026-12-31", sidePanel: false },
  argTypes: { circles: { control: false } },
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SidePanel: Story = {
  args: { sidePanel: true },
  render: (args) => (
    <div className="w-[400px] border-e">
      <Scene {...args} />
    </div>
  ),
};
export const Empty: Story = { args: { circles: [] } };
