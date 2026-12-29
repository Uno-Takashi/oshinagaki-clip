import { type ComponentProps, useLayoutEffect, useMemo } from "react";

import { MessagesContext } from "@/components/useMessages";
import { type SettingsStore, useSettings } from "@/components/useSettings";
import { messagesFor } from "@/domain/i18n";
import { followTheme } from "@/styles/theme";

import { ListApp } from "./ListApp";

interface Props extends Omit<ComponentProps<typeof ListApp>, "settings" | "onSettings"> {
  settings: SettingsStore;
}

/** 設定（配色と言語）を画面全体に当てる。 */
export function ListRoot({ settings: store, ...props }: Props) {
  const settings = useSettings(store);
  const theme = settings?.theme ?? "system";
  const messages = useMemo(
    () => messagesFor(settings?.language ?? "auto", navigator.language),
    [settings?.language],
  );

  useLayoutEffect(() => followTheme(document.documentElement, theme), [theme]);
  useLayoutEffect(() => {
    document.documentElement.lang = messages.lang;
    document.title = messages.pageTitle;
  }, [messages]);

  if (!settings) return null;
  return (
    <MessagesContext value={messages}>
      <ListApp {...props} settings={settings} onSettings={(change) => void store.change(change)} />
    </MessagesContext>
  );
}
