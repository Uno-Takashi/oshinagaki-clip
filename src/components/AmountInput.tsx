import { useState } from "react";

import { Input } from "@/components/ui/input";
import { parseAmount } from "@/domain/circle";

import { useMessages } from "./useMessages";

interface Props {
  label: string;
  /** 0 は、まだ入れていない。 */
  value: number;
  onChange: (amount: number) => void;
}

/** 金額の欄。打つたびに伝える。数として読めない間は伝えない。 */
export function AmountInput({ label, value, onChange }: Props) {
  const t = useMessages();
  // 打っている間は、打ったまま出す。欄に入っただけでは変えない（変えると、全選択が外れて、打ち直しが後ろに付く）。
  const [text, setText] = useState<string | null>(null);
  return (
    <span className="flex items-center gap-1 text-sm">
      <Input
        className="h-7 w-20 text-right tabular-nums"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        aria-invalid={text !== null && parseAmount(text) === null}
        placeholder={t.amount.placeholder}
        value={text ?? (value === 0 ? "" : value.toLocaleString("ja-JP"))}
        onChange={(event) => {
          setText(event.target.value);
          const amount = parseAmount(event.target.value);
          if (amount !== null) onChange(amount);
        }}
        onBlur={() => setText(null)}
      />
      {t.amount.unit}
    </span>
  );
}
