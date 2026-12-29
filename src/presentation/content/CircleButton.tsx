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
import { useMessages } from "@/components/useMessages";
import {
  boothLabel,
  type Candidate,
  type Circle,
  type Placement,
  placementLabel,
} from "@/domain/circle";
import type { Messages } from "@/domain/i18n";

import type { Target } from "./dom/target";

type Action = "add" | "add-menu" | "form" | "edit";

function actionOf({ candidate, menu }: Target, known: Circle | null): Action {
  if (known) {
    return menu && !known.menus.some((m) => m.postId === menu.postId) ? "add-menu" : "edit";
  }
  return candidate.ready.length > 0 && candidate.warnings.length === 0 ? "add" : "form";
}

/** ボタンに書く、読み取った配置。読み上げる名前も、この文字で始める。 */
function summary({ ready, draft, days }: Candidate, t: Messages): string {
  const [first] = ready;
  if (first) {
    const label = placementLabel(first, t);
    return ready.length > 1 ? t.button.andMore(label, ready.length - 1) : label;
  }
  if (draft) {
    const { area, hall, block, number, side } = draft;
    const where = area && hall ? t.hall(area, hall) : area ? t.hall(area) : String(hall ?? "");
    const space = `${where} ${boothLabel({ block: block ?? "?", number, side })}`;
    return draft.day === null ? t.button.pickDay(space) : `${t.day(draft.day)} ${space}`;
  }
  return t.button.fillIn(days);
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
  const t = useMessages();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [popover] = useState(() => createPopoverHandle());
  const triggerId = useId();
  const { candidate, menu } = target;
  const action = actionOf(target, known);
  const name = known?.name ?? candidate.name;
  // 別のサイトで追加したサークルなら、そちらに足す。
  const handle = known?.handle ?? target.handle;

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
  const submit = (value: CircleFormValue) =>
    run(known ? list.edit(handle, value) : list.add({ handle, menu, ...value }));

  const places = (placements: Placement[]) => t.list(placements.map((p) => placementLabel(p, t)));
  const view = {
    add: {
      icon: <PlusIcon />,
      text: summary(candidate, t),
      label: t.button.addLabel(summary(candidate, t), name, places(candidate.ready)),
      hint: candidate.inferred ? t.button.inferred : undefined,
    },
    "add-menu": {
      icon: <ImagePlusIcon />,
      text: t.button.addMenu,
      label: t.button.addMenuLabel(name),
      hint: undefined,
    },
    form: {
      icon: candidate.warnings.length > 0 ? <TriangleAlertIcon /> : <PlusIcon />,
      text: summary(candidate, t),
      label: t.button.fillInLabel(summary(candidate, t), name),
      hint: candidate.warnings.map((w) => t.button.warnings[w]).join("\n") || undefined,
    },
    edit: {
      icon: <CheckIcon />,
      text: t.button.listed,
      label: t.button.listedLabel(name, places(known?.placements ?? [])),
      hint: known?.placements.map((p) => placementLabel(p, t)).join("\n"),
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
        aria-label={failed ? t.button.reload : view.label}
        title={failed ? t.button.reloadHint : view.hint}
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
        {failed ? t.button.reload : view.text}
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
            <PopoverTitle>{known ? t.button.editTitle : t.button.addTitle}</PopoverTitle>
            <CircleForm
              name={name}
              drafts={known ? known.placements.map((p) => toDraft(p)) : draftsOf(candidate)}
              circleName={known?.circleName ?? ""}
              memo={known?.memo ?? ""}
              notes={
                known
                  ? []
                  : [
                      ...candidate.warnings.map((w) => t.button.warnings[w]),
                      ...(candidate.inferred ? [t.button.inferred] : []),
                    ]
              }
              submitLabel={known ? t.save : t.button.add}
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
