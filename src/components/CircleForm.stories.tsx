import type { Meta, StoryObj } from "@storybook/react-vite";

import { placement } from "../../tests/support/circles";
import { CircleForm } from "./CircleForm";
import { toDraft } from "./placementDraft";

/** 場所とメモを入れるフォーム。ページのポップオーバーと、リストの編集で使う。 */
const meta = {
  title: "部品/CircleForm",
  component: CircleForm,
  args: {
    name: "ねこやま",
    circleName: "",
    drafts: [toDraft(placement())],
    memo: "",
    submitLabel: "追加",
    onSubmit: () => undefined,
  },
  argTypes: { drafts: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CircleForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Add: Story = {};
/** 名前に日付しか無かった。 */
export const DayOnly: Story = { args: { drafts: [toDraft({}, 3)] } };
export const Notes: Story = {
  args: { notes: ["書かれていない地区・ホールは、公式の配置表から補いました（推定）。"] },
};
export const Edit: Story = {
  args: {
    drafts: [toDraft(placement({ day: 1, amount: 1500 })), toDraft(placement({ consigned: true }))],
    circleName: "ねこまんま",
    memo: "新刊セット",
    submitLabel: "保存",
    onRemove: () => undefined,
  },
};
