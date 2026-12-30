import { ExternalLinkIcon, NotebookPenIcon, SearchIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type { CircleList } from "@/application/circleList";
import { CircleForm } from "@/components/CircleForm";
import { toDraft } from "@/components/placementDraft";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type CirclesStore, useCircles } from "@/components/useCircles";
import { type ImagesStore, useImages } from "@/components/useImages";
import { useMessages } from "@/components/useMessages";
import { circleId, type Entry, filterEntries, groupByHall, toEntries } from "@/domain/circle";
import { CURRENT_EVENT, dateLabel, type Day } from "@/domain/event";
import type { Settings } from "@/domain/settings";

import { EntryRow } from "./EntryRow";
import { ExportMenu } from "./ExportMenu";
import { MenuDialog } from "./MenuDialog";
import { SettingsMenu } from "./SettingsMenu";
import { TotalButton } from "./TotalButton";

interface Props {
  circles: CirclesStore;
  images: ImagesStore;
  list: CircleList;
  settings: Settings;
  onSettings: (change: Partial<Settings>) => void;
  /** 今日の日付（"2026-12-31"）。開催中は、その日を最初に開く。 */
  today: string;
  /** 広い画面で開く。サイドパネルのときだけ渡す。 */
  onOpenTab?: () => void;
}

const SEARCH_URL = `https://x.com/search?q=${encodeURIComponent(`${CURRENT_EVENT.id} お品書き`)}`;
const MESSAGE_MS = 5000;

function firstDay(entries: Entry[], today: string): Day {
  const current = CURRENT_EVENT.days.find((d) => `${CURRENT_EVENT.year}-${d.monthDay}` === today);
  return current?.day ?? entries[0]?.placement.day ?? 1;
}

export function ListApp({
  circles: store,
  images,
  list,
  settings,
  onSettings,
  today,
  onOpenTab,
}: Props) {
  const t = useMessages();
  const { loaded, circles } = useCircles(store);
  const { loaded: imagesLoaded, thumbnails } = useImages(images);
  const [chosenDay, setChosenDay] = useState<Day | null>(null);
  const [query, setQuery] = useState("");
  const [pendingOnly, setPendingOnly] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const entries = useMemo(() => toEntries(circles), [circles]);
  const shown = useMemo(
    () => filterEntries(entries, { query, pendingOnly }),
    [entries, query, pendingOnly],
  );
  const day = chosenDay ?? firstDay(entries, today);
  const ofDay = entries.filter((entry) => entry.placement.day === day);
  const editedCircle = circles.find((circle) => circleId(circle.handle) === editing);
  const viewedEntry = entries.find((entry) => entry.key === viewing);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  if (!loaded || !imagesLoaded) return null;

  return (
    <Tabs
      value={day}
      onValueChange={(value: Day) => setChosenDay(value)}
      className="mx-auto max-w-6xl gap-0"
      render={<main />}
    >
      <header className="sticky top-0 z-10 flex flex-col gap-2.5 border-b bg-background px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <h1 className="me-auto text-base font-bold">
            {t.appName}
            <span className="ms-1.5 text-xs font-normal text-muted-foreground">
              {CURRENT_EVENT.id}
            </span>
          </h1>
          <ExportMenu
            circles={circles}
            entries={entries}
            images={images}
            onImport={list.importJson}
            onMessage={setMessage}
          />
          {onOpenTab && (
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={t.screen.openWide}
              title={t.screen.openWide}
              onClick={onOpenTab}
            >
              <ExternalLinkIcon />
            </Button>
          )}
          <SettingsMenu settings={settings} onChange={onSettings} />
        </div>
        <TabsList className="w-full items-stretch group-data-horizontal/tabs:h-auto">
          {CURRENT_EVENT.days.map(({ day: value }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="h-auto min-h-9 min-w-0 flex-col gap-0 leading-tight text-muted-foreground dark:text-muted-foreground"
            >
              {t.day(value)}
              <span className="flex flex-wrap justify-center gap-x-1 text-xs font-normal">
                <span>{dateLabel(CURRENT_EVENT, value, t)}</span>{" "}
                <span>{t.circles(entries.filter((e) => e.placement.day === value).length)}</span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label={t.screen.searchLabel}
              placeholder={t.screen.search}
              className="ps-8"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Label className="font-normal whitespace-nowrap">
            <Checkbox checked={pendingOnly} onCheckedChange={setPendingOnly} />
            {t.screen.pendingOnly}
          </Label>
        </div>
        {ofDay.length > 0 && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {t.progress(ofDay.length, ofDay.filter((e) => e.placement.done).length)}
            </p>
            <TotalButton entries={entries} day={day} />
          </div>
        )}
      </header>

      <output className="block px-3 text-sm not-empty:pt-3">{message}</output>

      {CURRENT_EVENT.days.map(({ day: value }) => {
        const halls = groupByHall(shown, value);
        const all = entries.filter((e) => e.placement.day === value);
        return (
          <TabsContent key={value} value={value} className="flex flex-col gap-4 px-3 pt-3 pb-6">
            {all.length === 0 && <NoCircles day={value} />}
            {all.length > 0 && halls.length === 0 && <p>{t.screen.noMatch}</p>}
            {halls.map(({ area, hall, entries: rows }) => (
              <section
                key={`${area}${hall}`}
                aria-label={t.hallHeading(area, hall)}
                className="flex flex-col gap-2"
              >
                <h2 className="text-sm font-bold">
                  {t.hallHeading(area, hall)}
                  <span className="ms-1.5 text-xs font-normal text-muted-foreground">
                    {t.circles(rows.length)}
                  </span>
                </h2>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-2">
                  {rows.map((entry) => (
                    <EntryRow
                      key={entry.key}
                      entry={entry}
                      thumbnails={thumbnails}
                      onDone={(isDone) =>
                        void list.editPlacement(entry.circle.handle, entry.placement, {
                          done: isDone,
                        })
                      }
                      onAmount={(amount) =>
                        void list.editPlacement(entry.circle.handle, entry.placement, { amount })
                      }
                      onStar={(starred) => void list.edit(entry.circle.handle, { starred })}
                      onEdit={() => setEditing(circleId(entry.circle.handle))}
                      onShowMenus={() => setViewing(entry.key)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </TabsContent>
        );
      })}

      {editedCircle && (
        <Dialog open onOpenChange={(open) => !open && setEditing(null)}>
          <DialogContent className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto">
            <DialogTitle>{t.screen.editTitle(editedCircle.name)}</DialogTitle>
            <CircleForm
              name={editedCircle.name}
              circleName={editedCircle.circleName}
              drafts={editedCircle.placements.map((p) => toDraft(p))}
              memo={editedCircle.memo}
              submitLabel={t.save}
              onSubmit={(value) =>
                void list.edit(editedCircle.handle, value).then(() => setEditing(null))
              }
              onRemove={() => void list.remove(editedCircle.handle).then(() => setEditing(null))}
            />
          </DialogContent>
        </Dialog>
      )}
      {viewedEntry && (
        <MenuDialog
          entry={viewedEntry}
          images={images}
          onAmount={(amount) =>
            void list.editPlacement(viewedEntry.circle.handle, viewedEntry.placement, { amount })
          }
          onClose={() => setViewing(null)}
          onRemove={(postId) => void list.removeMenu(viewedEntry.circle.handle, postId)}
        />
      )}
    </Tabs>
  );
}

function NoCircles({ day }: { day: Day }) {
  const t = useMessages();
  return (
    <Empty className="py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <NotebookPenIcon />
        </EmptyMedia>
        <EmptyTitle>{t.screen.emptyTitle(day)}</EmptyTitle>
        <EmptyDescription>{t.screen.emptyBody}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <a
          href={SEARCH_URL}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ size: "lg" })}
        >
          {t.screen.searchOnX(CURRENT_EVENT.id)}
        </a>
      </EmptyContent>
    </Empty>
  );
}
