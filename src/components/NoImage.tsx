import { cn } from "cn";
import { ImageOffIcon } from "lucide-react";

import { useMessages } from "./useMessages";

interface Props {
  /** 読み上げにだけ添える、何の画像だったか。 */
  alt?: string;
  className?: string;
}

/** 画像の代わりに出す。画像の無いサークルと、読み込めなかった画像のどちらにも使う。 */
export function NoImage({ alt, className }: Props) {
  const t = useMessages();
  return (
    <span
      className={cn(
        "flex size-full flex-col items-center justify-center gap-1 bg-muted text-muted-foreground",
        className,
      )}
    >
      <ImageOffIcon className="size-6" strokeWidth={1.5} aria-hidden />
      <span className="text-[0.6875rem] leading-none">{t.noImage}</span>
      {alt && <span className="sr-only">{alt}</span>}
    </span>
  );
}
