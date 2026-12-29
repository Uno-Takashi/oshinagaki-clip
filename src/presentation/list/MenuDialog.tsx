import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon } from "lucide-react";
import { useState } from "react";

import { AmountInput } from "@/components/AmountInput";
import { Picture } from "@/components/Picture";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { type ImagesStore, useFullImage } from "@/components/useImages";
import { useMessages } from "@/components/useMessages";
import { type Entry, isPixiv, placementLabel, postUrl } from "@/domain/circle";

interface Props {
  entry: Entry;
  images: ImagesStore;
  onAmount: (amount: number) => void;
  onClose: () => void;
  onRemove: (postId: string) => void;
}

function MenuImage({ images, url, alt }: { images: ImagesStore; url: string; alt: string }) {
  const src = useFullImage(images, url);
  // 手元を調べる一瞬も、同じ場所を取っておく。
  if (!src) return <div className="min-h-0" />;
  return (
    <Picture src={src} alt={alt} className="mx-auto max-h-full min-h-0 rounded-md object-contain" />
  );
}

/** お品書きを大きく見る。複数のポストの画像を、続けてめくれる。 */
export function MenuDialog({
  entry: { circle, placement },
  images,
  onAmount,
  onClose,
  onRemove,
}: Props) {
  const pages = circle.menus.flatMap((menu) => menu.images.map((image) => ({ menu, image })));
  const [index, setIndex] = useState(0);
  const t = useMessages();
  const page = pages[Math.min(index, pages.length - 1)];
  if (!page) return null;
  const { menu, image } = page;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-3 sm:max-w-3xl">
        <div className="pe-8">
          <DialogTitle className="leading-snug">{circle.name}</DialogTitle>
          <DialogDescription>
            {placementLabel(placement, t)}
            {menu.postedAt &&
              ` ・ ${new Intl.DateTimeFormat(t.lang, { dateStyle: "medium", timeStyle: "short" }).format(new Date(menu.postedAt))} `}
          </DialogDescription>
        </div>
        <MenuImage images={images} url={image} alt={t.screen.imageOf(circle.name, index + 1)} />
        <div className="flex flex-wrap items-center gap-2">
          {pages.length > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                aria-label={t.screen.previousImage}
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
                aria-label={t.screen.nextImage}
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
            {isPixiv(menu.postId) ? t.screen.openArtwork : t.screen.openPost}
          </a>
          <AmountInput
            label={t.amount.of(circle.name)}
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
            {t.screen.removeMenu}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
