import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon } from "lucide-react";
import { useState } from "react";

import { AmountInput } from "@/components/AmountInput";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { type Entry, isPixiv, placementLabel, postUrl } from "@/domain/circle";

interface Props {
  entry: Entry;
  onAmount: (amount: number) => void;
  onClose: () => void;
  onRemove: (postId: string) => void;
}

const dateFormat = new Intl.DateTimeFormat("ja", { dateStyle: "medium", timeStyle: "short" });

/** お品書きを大きく見る。複数のポストの画像を、続けてめくれる。 */
export function MenuDialog({ entry: { circle, placement }, onAmount, onClose, onRemove }: Props) {
  const pages = circle.menus.flatMap((menu) => menu.images.map((image) => ({ menu, image })));
  const [index, setIndex] = useState(0);
  const page = pages[Math.min(index, pages.length - 1)];
  if (!page) return null;
  const { menu, image } = page;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-3 sm:max-w-3xl">
        <div className="pe-8">
          <DialogTitle className="leading-snug">{circle.name}</DialogTitle>
          <DialogDescription>
            {placementLabel(placement)}
            {menu.postedAt && ` ・ ${dateFormat.format(new Date(menu.postedAt))} `}
          </DialogDescription>
        </div>
        <img
          src={image}
          alt={`${circle.name}のお品書き ${index + 1}枚目`}
          className="mx-auto max-h-full min-h-0 rounded-md object-contain"
        />
        <div className="flex flex-wrap items-center gap-2">
          {pages.length > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                aria-label="前の画像"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              >
                <ChevronLeftIcon />
              </Button>
              <span className="min-w-12 text-center tabular-nums" aria-live="polite">
                {index + 1} / {pages.length}
              </span>
              <Button
                variant="outline"
                size="icon"
                aria-label="次の画像"
                disabled={index === pages.length - 1}
                onClick={() => setIndex(index + 1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          )}
          <a
            href={postUrl(circle.handle, menu.postId)}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline" })}
          >
            <ExternalLinkIcon />
            {isPixiv(menu.postId) ? "作品を開く" : "ポストを開く"}
          </a>
          <AmountInput
            label={`${circle.name}の金額（円）`}
            value={placement.amount}
            onChange={onAmount}
          />
          <Button
            variant="ghost"
            className="ms-auto text-muted-foreground"
            onClick={() => {
              onRemove(menu.postId);
              if (circle.menus.length === 1) onClose();
              setIndex(0);
            }}
          >
            このお品書きを外す
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
