import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";

import { createCircleList } from "@/application/circleList";
import { createCirclesStore, useCircles } from "@/components/useCircles";
import { type Circle, findCircle, readCandidate } from "@/domain/circle";

import { circle, placement } from "../../../tests/support/circles";
import { memoryRepository } from "../../../tests/support/memoryRepository";
import { CircleButton } from "./CircleButton";

interface SceneProps {
  /** X の表示名。書き換えると、読み取りの結果がボタンに出る。 */
  name: string;
  /** ポストの本文か、プロフィールの自己紹介。 */
  body: string;
  kind: "post" | "profile";
  images: boolean;
  saved: Circle[];
}

const HANDLE = "neko_yama";

function Scene({ name, body, kind, images, saved }: SceneProps) {
  const [overlay, setOverlay] = useState<HTMLElement | null>(null);
  const { store, list } = useMemo(() => {
    const repository = memoryRepository(saved);
    return { store: createCirclesStore(repository), list: createCircleList(repository) };
  }, [saved]);
  const { circles } = useCircles(store);
  const candidate = useMemo(() => readCandidate(name, body), [name, body]);
  const menu = images
    ? { postId: "2000000000000000001", images: [], postedAt: "2026-12-28T03:00:00.000Z" }
    : null;
  return (
    <div className="flex items-center gap-2 text-sm">
      <b>{name}</b>
      {overlay && (
        <CircleButton
          key={`${name}\n${body}`}
          target={{ kind, handle: HANDLE, candidate, menu, anchor: overlay }}
          known={findCircle(circles, HANDLE, candidate.ready)}
          list={list}
          overlay={overlay}
        />
      )}
      <div ref={setOverlay} />
    </div>
  );
}

/** X と pixiv の名前のそばに出すボタン。`name` と `body` を書き換えて、読み取りを試せる。 */
const meta = {
  title: "X/CircleButton",
  component: Scene,
  args: {
    name: "ねこやま@C109 3日目東2ネ03a",
    body: "",
    kind: "post",
    images: false,
    saved: [],
  },
  argTypes: { saved: { control: false } },
} satisfies Meta<typeof Scene>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 揃っているので、押すだけで入る。 */
export const Ready: Story = {};
export const Weekday: Story = { args: { name: "ねこやま@コミケ木曜 東ネ-03a" } };
export const TwoSpaces: Story = {
  args: { name: "ねこやま@C109 1日目南2 c34b / 3日目東2ネ03a" },
};
export const Profile: Story = { args: { kind: "profile" } };
/** 日付が無い。押すとフォームが開く。 */
export const NoDay: Story = { args: { name: "ねこやま@C109 東2ネ03a" } };
export const NoSpace: Story = { args: { name: "ねこやま@C109 3日目" } };
/** 書かれたホールが、公式の配置表と違う。 */
export const Warning: Story = { args: { name: "ねこやま@C109 3日目東1ネ03a" } };
export const Saved: Story = { args: { saved: [circle({ placements: [placement()] })] } };
/** リストに入れた人の、まだ入れていない画像付きのポスト。 */
export const NewMenu: Story = { args: { images: true, saved: [circle()] } };
