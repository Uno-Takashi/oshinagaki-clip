import { useState } from "react";

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
} from "@/components/ui/autocomplete";
import { parseAmount, USUAL_AMOUNTS } from "@/domain/circle";

import { useMessages } from "./useMessages";

interface Props {
  label: string;
  /** 0 は、まだ入れていない。 */
  value: number;
  onChange: (amount: number) => void;
}

/**
 * 金額の欄。入ると、よくある金額を下に出す。それ以外も打てて、打ち始めたら下の行を隠さないように閉じる。
 * 打つたびに伝え、数として読めない間は伝えない。
 */
export function AmountInput({ label, value, onChange }: Props) {
  const t = useMessages();
  const [open, setOpen] = useState(false);
  // 打っている間は、打ったまま出す。欄に入っただけでは変えない（変えると、全選択が外れて、打ち直しが後ろに付く）。
  const [text, setText] = useState<string | null>(null);
  return (
    <span className="flex items-center gap-1 text-sm">
      <Autocomplete
        mode="none"
        items={USUAL_AMOUNTS}
        itemToStringValue={t.number}
        openOnInputClick
        open={open}
        onOpenChange={(next, { reason }) => {
          if (reason !== "input-change") setOpen(next);
        }}
        value={text ?? (value === 0 ? "" : t.number(value))}
        onValueChange={(next, details) => {
          // 候補を閉じた後の Esc で、部品は欄を空にして、そこで止める。空にせず、外のダイアログを閉じさせる。
          if (details.reason === "escape-key") {
            details.cancel();
            details.allowPropagation();
            return;
          }
          setText(next);
          setOpen(next === "");
          const amount = parseAmount(next);
          if (amount !== null) onChange(amount);
        }}
      >
        <AutocompleteInput
          className="h-7 w-20 text-right tabular-nums"
          inputMode="numeric"
          aria-label={label}
          aria-invalid={text !== null && parseAmount(text) === null}
          placeholder="0"
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setText(null);
            // 後ろに押せるものが無いと、Tab で抜けても部品は閉じない。
            setOpen(false);
          }}
        />
        <AutocompleteContent aria-label={label}>
          {USUAL_AMOUNTS.map((amount) => (
            <AutocompleteItem key={amount} value={amount} className="text-right tabular-nums">
              {t.yen(amount)}
            </AutocompleteItem>
          ))}
        </AutocompleteContent>
      </Autocomplete>
      {t.amount.unit}
    </span>
  );
}
