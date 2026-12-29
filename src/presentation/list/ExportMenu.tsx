import {
  ClipboardCopyIcon,
  DownloadIcon,
  FileUpIcon,
  ListChecksIcon,
  SheetIcon,
  UploadIcon,
} from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ImagesStore } from "@/components/useImages";
import { useMessages } from "@/components/useMessages";
import { type Circle, type Entry, toCsv, toHtml, toJson, toText } from "@/domain/circle";
import { CURRENT_EVENT } from "@/domain/event";
import { embedImages } from "@/infrastructure/imageFiles";

interface Props {
  circles: Circle[];
  entries: Entry[];
  images: ImagesStore;
  onImport: (text: string) => Promise<number | null>;
  onMessage: (message: string) => void;
}

function download(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportMenu({ circles, entries, images, onImport, onMessage }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const t = useMessages();
  const empty = circles.length === 0;
  const fileName = (extension: string) => `${t.export.fileName(CURRENT_EVENT.id)}.${extension}`;

  const copy = () =>
    navigator.clipboard.writeText(toText(entries, t)).then(
      () => onMessage(t.export.copied),
      () => onMessage(t.export.copyFailed),
    );
  const saveHtml = async () => {
    onMessage(t.export.makingHtml);
    const urls = circles.flatMap((c) => c.menus.flatMap((menu) => menu.images));
    const embedded = await embedImages(urls, images.full);
    download(fileName("html"), "text/html;charset=utf-8", toHtml(entries, t, embedded));
    onMessage(t.export.savedHtml);
  };
  const read = async (file: File) => {
    const count = await onImport(await file.text());
    onMessage(count === null ? t.export.notOurs : t.export.loaded(count));
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
          <UploadIcon />
          {t.export.title}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem disabled={empty} onClick={() => void copy()}>
            <ClipboardCopyIcon />
            {t.export.copyText}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={empty}
            onClick={() => download(fileName("csv"), "text/csv;charset=utf-8", toCsv(entries, t))}
          >
            <SheetIcon />
            {t.export.saveCsv}
          </DropdownMenuItem>
          <DropdownMenuItem disabled={empty} onClick={() => void saveHtml()}>
            <ListChecksIcon />
            {t.export.saveHtml}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={empty}
            onClick={() =>
              download(
                fileName("json"),
                "application/json",
                toJson(circles, new Date().toISOString()),
              )
            }
          >
            <DownloadIcon />
            {t.export.saveJson}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => input.current?.click()}>
            <FileUpIcon />
            {t.export.loadJson}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label={t.export.jsonFile}
        hidden
        onChange={(event) => {
          const [file] = event.target.files ?? [];
          event.target.value = "";
          if (file) void read(file);
        }}
      />
    </>
  );
}
