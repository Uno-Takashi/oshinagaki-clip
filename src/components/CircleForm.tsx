import { PlusIcon } from "lucide-react";
import { type SubmitEvent, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Placement } from "@/domain/circle";

import { fromDraft, type PlacementDraft, toDraft } from "./placementDraft";
import { PlacementFields } from "./PlacementFields";

export interface CircleFormValue {
  name: string;
  placements: Placement[];
  memo: string;
}

interface Props {
  name: string;
  drafts: PlacementDraft[];
  memo: string;
  /** 読み取りについて伝えること（「地区とホールは配置表から補いました」）。 */
  notes?: string[];
  submitLabel: string;
  onSubmit: (value: CircleFormValue) => void;
  onRemove?: () => void;
}

/** サークルの配置とメモを入れるフォーム。ページのポップオーバーと、リストの編集で使う。 */
export function CircleForm({
  name,
  drafts,
  memo,
  notes = [],
  submitLabel,
  onSubmit,
  onRemove,
}: Props) {
  const id = useId();
  const [value, setValue] = useState({ name, drafts, memo });
  const [showMissing, setShowMissing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const placements = value.drafts.map(fromDraft).filter((p) => p !== null);
    if (placements.length < value.drafts.length) {
      setShowMissing(true);
      return;
    }
    onSubmit({ name: value.name.trim() || name, placements, memo: value.memo.trim() });
  };

  const change = (draft: PlacementDraft) =>
    setValue({ ...value, drafts: value.drafts.map((d) => (d.id === draft.id ? draft : d)) });

  return (
    <form className="flex flex-col gap-3" noValidate onSubmit={submit}>
      {notes.map((note) => (
        <p key={note} className="text-xs text-muted-foreground">
          {note}
        </p>
      ))}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-name`}>サークル</Label>
        <Input
          id={`${id}-name`}
          value={value.name}
          onChange={(event) => setValue({ ...value, name: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        {value.drafts.map((draft, index) => (
          <PlacementFields
            key={draft.id}
            title={`場所 ${index + 1}`}
            draft={draft}
            showMissing={showMissing}
            onChange={change}
            onRemove={
              value.drafts.length > 1
                ? () =>
                    setValue({ ...value, drafts: value.drafts.filter((d) => d.id !== draft.id) })
                : undefined
            }
          />
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => setValue({ ...value, drafts: [...value.drafts, toDraft({})] })}
        >
          <PlusIcon />
          場所を増やす
        </Button>
        {showMissing && value.drafts.some((draft) => fromDraft(draft) === null) && (
          <p role="alert" className="text-xs text-destructive">
            日・ホール・ブロック・番号をすべて入れてください。
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-memo`}>メモ</Label>
        <Textarea
          id={`${id}-memo`}
          className="min-h-12"
          placeholder="新刊セット 1000円 など"
          value={value.memo}
          onChange={(event) => setValue({ ...value, memo: event.target.value })}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onRemove && (
          <Button
            variant="destructive"
            className="ms-auto"
            onClick={() => (confirming ? onRemove() : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            {confirming ? "本当に外す" : "リストから外す"}
          </Button>
        )}
      </div>
    </form>
  );
}
