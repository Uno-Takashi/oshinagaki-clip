import { ImagesIcon, PencilIcon, StarIcon } from "lucide-react";

import { AmountInput } from "@/components/AmountInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  accountLabel,
  type Entry,
  placementKey,
  placementLabel,
  postUrl,
  profileUrl,
} from "@/domain/circle";

interface Props {
  entry: Entry;
  onDone: (done: boolean) => void;
  onAmount: (amount: number) => void;
  onStar: (starred: boolean) => void;
  onEdit: () => void;
  onShowMenus: () => void;
}

export function EntryRow({
  entry: { circle, placement },
  onDone,
  onAmount,
  onStar,
  onEdit,
  onShowMenus,
}: Props) {
  const { name, circleName, handle, menus, memo, starred } = circle;
  const { block, number, side, consigned, done } = placement;
  const others = circle.placements.filter((p) => placementKey(p) !== placementKey(placement));
  const [menu] = menus;
  const thumbnail = menu?.images[0];
  const imageCount = menus.flatMap((m) => m.images).length;

  return (
    <li
      data-done={done}
      className="group/row grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 rounded-lg border bg-card p-3 data-[done=true]:bg-transparent"
    >
      <Checkbox
        className="mt-1.5 size-5"
        checked={done}
        aria-label={`${name}を回った`}
        onCheckedChange={onDone}
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="flex items-center gap-2">
          <span className="text-xl leading-7 font-bold tracking-wide tabular-nums group-data-[done=true]/row:text-muted-foreground group-data-[done=true]/row:line-through">
            {block}
            {String(number).padStart(2, "0")}
            {side}
          </span>
          {consigned && <Badge variant="secondary">委託</Badge>}
        </p>
        <a
          href={profileUrl(handle)}
          target="_blank"
          rel="noreferrer"
          className="flex w-fit max-w-full flex-wrap items-baseline gap-x-1.5 rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="min-w-0 break-words">{name}</span>
          <span className="text-xs font-normal text-muted-foreground">{accountLabel(handle)}</span>
        </a>
        {circleName && <p className="text-sm break-words">{circleName}</p>}
        {memo && <p className="text-sm whitespace-pre-wrap">{memo}</p>}
        {others.length > 0 && (
          <p className="text-xs text-muted-foreground">
            ほかに {others.map(placementLabel).join("、")}
          </p>
        )}
        <div className="-ms-1.5 flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-pressed={starred}
            aria-label={`${name}を優先`}
            title={starred ? "優先を外す" : "優先にする"}
            onClick={() => onStar(!starred)}
          >
            <StarIcon className={starred ? "fill-primary text-primary" : "text-muted-foreground"} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${name}を編集`}
            title="編集"
            onClick={onEdit}
          >
            <PencilIcon className="text-muted-foreground" />
          </Button>
          <span className="ms-auto">
            <AmountInput
              label={`${name}の金額（円）`}
              value={placement.amount}
              onChange={onAmount}
            />
          </span>
        </div>
      </div>
      {menu &&
        (thumbnail ? (
          <button
            type="button"
            className="relative size-20 cursor-zoom-in overflow-hidden rounded-md border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            onClick={onShowMenus}
          >
            <img
              src={thumbnail.replace("name=large", "name=small")}
              alt={`${name}のお品書きを見る`}
              loading="lazy"
              className="size-full object-cover object-top"
            />
            {imageCount > 1 && (
              <span className="absolute right-1 bottom-1 flex items-center gap-0.5 rounded-sm bg-black/75 px-1 text-xs text-white">
                <ImagesIcon className="size-3" />
                {imageCount}
                <span className="sr-only">枚</span>
              </span>
            )}
          </button>
        ) : (
          <a
            className="text-xs underline"
            href={postUrl(handle, menu.postId)}
            target="_blank"
            rel="noreferrer"
          >
            お品書き
          </a>
        ))}
    </li>
  );
}
