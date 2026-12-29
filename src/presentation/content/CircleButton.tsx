import { CheckIcon, ImagePlusIcon, PlusIcon, RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { useId, useState } from "react";
import { createPortal } from "react-dom";

import type { CircleList } from "@/application/circleList";
import { CircleForm, type CircleFormValue } from "@/components/CircleForm";
import { toDraft } from "@/components/placementDraft";
import { Button } from "@/components/ui/button";
import {
  createPopoverHandle,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { type Candidate, type Circle, placementLabel } from "@/domain/circle";
import { dayLabel } from "@/domain/event";
import type { Warning } from "@/domain/parser";

import type { Target } from "./dom/targets";

const WARNINGS: Record<Warning, string> = {
  "day-conflict": "日付の書き方が食い違っています。合っているか確かめてください。",
  "not-on-layout": "公式の配置表に無い場所です。合っているか確かめてください。",
  "hall-mismatch": "書かれたホールが公式の配置表と違います。合っているか確かめてください。",
};
const INFERRED = "書かれていない地区・ホールは、公式の配置表から補いました（推定）。";

type Action = "add" | "add-menu" | "form" | "edit";

function actionOf({ candidate, menu }: Target, known: Circle | null): Action {
  if (known) {
    return menu && !known.menus.some((m) => m.postId === menu.postId) ? "add-menu" : "edit";
  }
  return candidate.ready.length > 0 && candidate.warnings.length === 0 ? "add" : "form";
}

/** ボタンに書く、読み取った配置。読み上げる名前も、この文字で始める。 */
function summary({ ready, draft, days }: Candidate): string {
  const [first] = ready;
  if (first) return `${placementLabel(first)}${ready.length > 1 ? ` ほか${ready.length - 1}` : ""}`;
  if (draft) {
    const { area, hall, block, number, side } = draft;
    const space = `${area ?? ""}${hall ?? ""} ${block ?? "?"}${String(number).padStart(2, "0")}${side}`;
    return draft.day === null ? `${space} 日付を選ぶ` : `${dayLabel(draft.day)} ${space}`;
  }
  return days.length > 0 ? `${days.map(dayLabel).join("・")} 場所を入れる` : "リストに追加";
}

function draftsOf({ ready, draft, days }: Candidate) {
  if (ready.length > 0) return ready.map((p) => toDraft(p));
  if (draft) return [toDraft(draft)];
  return days.length > 0 ? days.map((day) => toDraft({}, day)) : [toDraft({})];
}

interface Props {
  target: Target;
  known: Circle | null;
  list: Pick<CircleList, "add" | "edit" | "remove">;
  /** ポップオーバーを出す場所。ポストの中だと、次のポストの下に潜る。 */
  overlay: HTMLElement;
}

export function CircleButton({ target, known, list, overlay }: Props) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [popover] = useState(() => createPopoverHandle());
  const triggerId = useId();
  const { candidate, handle, menu } = target;
  const action = actionOf(target, known);
  const name = known?.name ?? candidate.name;

  // 拡張機能が更新されると、開いたままのタブからは保存できなくなる。
  const run = (work: Promise<void>) => {
    work.then(
      () => setOpen(false),
      () => setFailed(true),
    );
  };
  const press = (wanted: boolean) => {
    if (failed) location.reload();
    else if (action === "add") run(list.add({ handle, name, placements: candidate.ready, menu }));
    else if (action === "add-menu") run(list.add({ handle, name, placements: [], menu }));
    else setOpen(wanted);
  };
  const submit = ({ name: newName, placements, memo }: CircleFormValue) => {
    run(
      known
        ? list.edit(handle, { name: newName, placements, memo })
        : list.add({ handle, name: newName, placements, menu, memo }),
    );
  };

  const view = {
    add: {
      icon: <PlusIcon />,
      text: summary(candidate),
      label: `${summary(candidate)}: ${name}をお品書きリストに追加（${candidate.ready.map(placementLabel).join("、")}）`,
      hint: candidate.inferred ? INFERRED : undefined,
    },
    "add-menu": {
      icon: <ImagePlusIcon />,
      text: "お品書きを追加",
      label: `お品書きを追加: このポストを${name}のお品書きに追加`,
      hint: undefined,
    },
    form: {
      icon: candidate.warnings.length > 0 ? <TriangleAlertIcon /> : <PlusIcon />,
      text: summary(candidate),
      label: `${summary(candidate)}: ${name}の場所を入れてお品書きリストに追加`,
      hint: candidate.warnings.map((w) => WARNINGS[w]).join("\n") || undefined,
    },
    edit: {
      icon: <CheckIcon />,
      text: "リスト済み",
      label: `リスト済み: ${name}（${known?.placements.map(placementLabel).join("、") ?? ""}）。編集する`,
      hint: known?.placements.map(placementLabel).join("\n"),
    },
  }[action];
  const opensForm = action === "form" || action === "edit";
  const profile = target.kind === "profile";

  return (
    <>
      <PopoverTrigger
        handle={popover}
        id={triggerId}
        aria-haspopup={opensForm ? "dialog" : undefined}
        aria-expanded={opensForm ? open : undefined}
        aria-label={failed ? "再読み込みしてください" : view.label}
        title={failed ? "拡張機能が更新されました。再読み込みすると使えます。" : view.hint}
        render={
          <Button
            size={profile ? "sm" : "xs"}
            variant={action === "edit" ? "secondary" : profile ? "default" : "outline"}
            className={
              profile
                ? "rounded-full px-3"
                : `h-5 rounded-full px-2 ${action === "edit" ? "text-muted-foreground" : "border-primary/50 text-primary hover:bg-primary/10 hover:text-primary dark:border-primary/50 dark:bg-transparent"}`
            }
          />
        }
      >
        {failed ? <RotateCwIcon /> : view.icon}
        {failed ? "再読み込みしてください" : view.text}
      </PopoverTrigger>
      {/* ポップオーバーとの関係を表す属性は、同じ Shadow DOM の中でしか効かない。 */}
      {createPortal(
        <Popover
          handle={popover}
          open={open}
          triggerId={open ? triggerId : null}
          onOpenChange={press}
        >
          <PopoverContent
            container={overlay}
            align="start"
            className="max-h-(--available-height) w-80 overflow-y-auto p-3"
          >
            <PopoverTitle>{known ? "お品書きリストの内容" : "お品書きリストに追加"}</PopoverTitle>
            <CircleForm
              name={name}
              drafts={known ? known.placements.map((p) => toDraft(p)) : draftsOf(candidate)}
              memo={known?.memo ?? ""}
              notes={
                known
                  ? []
                  : [
                      ...candidate.warnings.map((w) => WARNINGS[w]),
                      ...(candidate.inferred ? [INFERRED] : []),
                    ]
              }
              submitLabel={known ? "保存" : "追加"}
              onSubmit={submit}
              {...(known && { onRemove: () => run(list.remove(handle)) })}
            />
          </PopoverContent>
        </Popover>,
        overlay,
      )}
    </>
  );
}
