import { ClipboardCopyIcon, DownloadIcon, FileUpIcon, SheetIcon, UploadIcon } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Circle, type Entry, toCsv, toJson, toText } from "@/domain/circle";
import { CURRENT_EVENT } from "@/domain/event";

interface Props {
  circles: Circle[];
  entries: Entry[];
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

const fileName = (extension: string) => `お品書き-${CURRENT_EVENT.id}.${extension}`;

export function ExportMenu({ circles, entries, onImport, onMessage }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const empty = circles.length === 0;

  const copy = () =>
    navigator.clipboard.writeText(toText(entries)).then(
      () => onMessage("リストをコピーしました。"),
      () => onMessage("コピーできませんでした。"),
    );
  const read = async (file: File) => {
    const count = await onImport(await file.text());
    onMessage(
      count === null
        ? "このファイルは、お品書きクリップの控えではありません。"
        : `${count}件を読み込みました。`,
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
          <UploadIcon />
          書き出す
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuItem disabled={empty} onClick={() => void copy()}>
            <ClipboardCopyIcon />
            テキストをコピー
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={empty}
            onClick={() => download(fileName("csv"), "text/csv;charset=utf-8", toCsv(entries))}
          >
            <SheetIcon />
            CSV を保存（表計算）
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
            控えを保存（JSON）
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => input.current?.click()}>
            <FileUpIcon />
            控えを読み込む
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="控えのファイル"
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
