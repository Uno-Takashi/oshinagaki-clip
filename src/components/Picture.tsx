import { type ComponentProps, useState } from "react";

import { NoImage } from "./NoImage";

interface Props extends ComponentProps<"img"> {
  src: string;
  alt: string;
}

/** 画像。読み込めなければ「画像なし」の絵に替える。 */
export function Picture({ src, alt, ...props }: Props) {
  const [broken, setBroken] = useState<string | null>(null);
  if (broken === src) return <NoImage alt={alt} />;
  return <img {...props} src={src} alt={alt} onError={() => setBroken(src)} />;
}
