import { PlusIcon, Trash2Icon } from "lucide-react";
import { type SubmitEvent, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Placement } from "@/domain/circle";

import { fromDraft, type PlacementDraft, toDraft } from "./placementDraft";
import { useMessages } from "./useMessages";
import { PlacementFields } from "./PlacementFields";

export interface CircleFormValue {
  name: string;
  circleName: string;
  placements: Placement[];
  memo: string;
}

interface Props {
  name: string;
  circleName: string;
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
  circleName,
  drafts,
  memo,
  notes = [],
  submitLabel,
  onSubmit,
  onRemove,
}: Props) {
  const id = useId();
  const t = useMessages();
  const [value, setValue] = useState({ name, circleName, drafts, memo });
  const [showMissing, setShowMissing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const placements = value.drafts.map(fromDraft).filter((p) => p !== null);
    if (placements.length < value.drafts.length) {
      setShowMissing(true);
      return;
    }
    onSubmit({
      name: value.name.trim() || name,
      circleName: value.circleName.trim(),
      placements,
      memo: value.memo.trim(),
    });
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
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-name`}>{t.form.name}</Label>
          <Input
            id={`${id}-name`}
            value={value.name}
            onChange={(event) => setValue({ ...value, name: event.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-circle`}>{t.form.circleName}</Label>
          <Input
            id={`${id}-circle`}
            placeholder={t.form.optional}
            value={value.circleName}
            onChange={(event) => setValue({ ...value, circleName: event.target.value })}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {value.drafts.map((draft, index) => (
          <PlacementFields
            key={draft.id}
            title={t.form.place(index + 1)}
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
          {t.form.addPlace}
        </Button>
        {showMissing && value.drafts.some((draft) => fromDraft(draft) === null) && (
          <p role="alert" className="text-xs text-destructive">
            {t.form.missing}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-memo`}>{t.form.memo}</Label>
        <Textarea
          id={`${id}-memo`}
          className="min-h-12"
          placeholder={t.form.memoPlaceholder}
          value={value.memo}
          onChange={(event) => setValue({ ...value, memo: event.target.value })}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onRemove && (
          <Button
            variant="destructive"
            size={confirming ? "default" : "icon"}
            className="ms-auto"
            aria-label={confirming ? undefined : t.form.remove}
            title={confirming ? undefined : t.form.remove}
            onClick={() => (confirming ? onRemove() : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            {confirming ? t.form.confirmRemove : <Trash2Icon />}
          </Button>
        )}
      </div>
    </form>
  );
}
