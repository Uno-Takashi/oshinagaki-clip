import { Trash2Icon } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CURRENT_EVENT, type Side } from "@/domain/event";

import { AmountInput } from "./AmountInput";
import { fromDraft, HALLS, layoutHint, type PlacementDraft } from "./placementDraft";
import { useMessages } from "./useMessages";

const SIDES: Side[] = ["a", "b", "ab"];

interface Props {
  title: string;
  draft: PlacementDraft;
  /** 足りない項目に印を付ける。 */
  showMissing: boolean;
  onChange: (draft: PlacementDraft) => void;
  onRemove?: (() => void) | undefined;
}

export function PlacementFields({ title, draft, showMissing, onChange, onRemove }: Props) {
  const id = useId();
  const t = useMessages();
  const blocks =
    HALLS.find((h) => h.label === draft.hall)?.ranges.flatMap((r) => [...r.blocks]) ?? [];
  // 名前に書かれたブロックがそのホールに無くても、選択肢に入れて見えるようにする。
  if (draft.block !== "" && !blocks.includes(draft.block)) blocks.unshift(draft.block);
  const numberMissing = fromDraft({ ...draft, day: 1, hall: "東1", block: "ア" }) === null;
  const hint = layoutHint(draft, t);

  return (
    <fieldset className="flex flex-col gap-2 rounded-lg border p-2.5">
      <legend className="sr-only">{title}</legend>
      <ToggleGroup
        aria-label={t.form.day}
        variant="outline"
        size="sm"
        spacing={1}
        className={`grid w-full grid-cols-3 rounded-md ${showMissing && draft.day === null ? "ring-2 ring-destructive" : ""}`}
        value={draft.day === null ? [] : [String(draft.day)]}
        onValueChange={(values: string[]) => {
          const day = CURRENT_EVENT.days.find((d) => String(d.day) === values.at(-1))?.day;
          if (day) onChange({ ...draft, day });
        }}
      >
        {CURRENT_EVENT.days.map(({ day, weekday }) => (
          <ToggleGroupItem
            key={day}
            value={String(day)}
            className="px-1 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {t.dayWithWeekday(day, weekday)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className="flex items-center gap-1.5">
        <NativeSelect
          size="sm"
          className="flex-1"
          aria-label={t.form.hall}
          aria-invalid={showMissing && draft.hall === ""}
          value={draft.hall}
          onChange={(event) => {
            const hall = event.target.value;
            const kept = HALLS.find((h) => h.label === hall)?.ranges.some((r) =>
              r.blocks.includes(draft.block),
            );
            onChange({ ...draft, hall, block: kept ? draft.block : "" });
          }}
        >
          <NativeSelectOption value="">{t.form.hall}</NativeSelectOption>
          {HALLS.map((h) => (
            <NativeSelectOption key={h.label} value={h.label}>
              {t.hall(h.area, h.hall)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          size="sm"
          className="flex-1"
          aria-label={t.form.block}
          aria-invalid={showMissing && draft.block === ""}
          disabled={blocks.length === 0}
          value={draft.block}
          onChange={(event) => onChange({ ...draft, block: event.target.value })}
        >
          <NativeSelectOption value="">{t.form.block}</NativeSelectOption>
          {blocks.map((block) => (
            <NativeSelectOption key={block} value={block}>
              {block}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Input
          className="h-7 w-14 text-center tabular-nums"
          aria-label={t.form.number}
          aria-invalid={showMissing && numberMissing}
          inputMode="numeric"
          maxLength={2}
          placeholder="01"
          value={draft.number}
          onChange={(event) => onChange({ ...draft, number: event.target.value })}
        />
      </div>

      <div className="flex items-center gap-3">
        <ToggleGroup
          aria-label="a / b"
          variant="outline"
          size="sm"
          spacing={1}
          value={draft.side === "" ? [] : [draft.side]}
          onValueChange={(values: string[]) =>
            onChange({ ...draft, side: SIDES.find((side) => side === values.at(-1)) ?? "" })
          }
        >
          {SIDES.map((side) => (
            <ToggleGroupItem
              key={side}
              value={side}
              className="aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {side}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex items-center gap-1.5">
          <Checkbox
            id={`${id}-consigned`}
            checked={draft.consigned}
            onCheckedChange={(consigned) => onChange({ ...draft, consigned })}
          />
          <Label htmlFor={`${id}-consigned`} className="font-normal">
            {t.consigned}
          </Label>
        </div>
        {onRemove && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="ms-auto"
            aria-label={t.form.removePlace(title)}
            title={t.form.removePlaceHint}
            onClick={onRemove}
          >
            <Trash2Icon />
          </Button>
        )}
      </div>
      <AmountInput
        label={t.amount.label}
        value={draft.amount}
        onChange={(amount) => onChange({ ...draft, amount })}
      />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </fieldset>
  );
}
