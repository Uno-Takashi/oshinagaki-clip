import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import type { CircleList } from "@/application/circleList";
import { type CirclesStore, useCircles } from "@/components/useCircles";
import { MessagesContext } from "@/components/useMessages";
import { type SettingsStore, useSettings } from "@/components/useSettings";
import { findCircle } from "@/domain/circle";
import { messagesFor } from "@/domain/i18n";

import { CircleButton } from "./CircleButton";
import type { PageStore } from "./dom/pageStore";

interface Props {
  page: PageStore;
  circles: CirclesStore;
  settings: SettingsStore;
  list: CircleList;
  overlay: HTMLElement;
}

/** 1 つの React から、ポストごとの Shadow DOM へボタンを描く。 */
export function ContentApp({ page, circles, settings: store, list, overlay }: Props) {
  const { theme, targets } = useSyncExternalStore(page.subscribe, page.getState);
  const { loaded, circles: saved } = useCircles(circles);

  const settings = useSettings(store);
  const messages = useMemo(
    () => messagesFor(settings?.language ?? "auto", navigator.language),
    [settings?.language],
  );

  useLayoutEffect(() => {
    for (const root of [overlay, ...targets.map((target) => target.root)]) {
      root.classList.toggle("dark", theme === "dark");
      root.lang = messages.lang;
    }
  }, [overlay, targets, theme, messages]);

  if (!loaded || !settings) return null;
  const buttons = targets.map((target) =>
    createPortal(
      <CircleButton
        target={target}
        known={findCircle(saved, target.handle, target.candidate.ready)}
        list={list}
        overlay={overlay}
      />,
      target.root,
      target.id,
    ),
  );
  return <MessagesContext value={messages}>{buttons}</MessagesContext>;
}
