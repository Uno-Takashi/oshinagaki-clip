import { useLayoutEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import type { CircleList } from "@/application/circleList";
import { type CirclesStore, useCircles } from "@/components/useCircles";
import { circleId } from "@/domain/circle";

import { CircleButton } from "./CircleButton";
import type { PageStore } from "./dom/pageStore";

interface Props {
  page: PageStore;
  circles: CirclesStore;
  list: CircleList;
  overlay: HTMLElement;
}

/** 1 つの React から、ポストごとの Shadow DOM へボタンを描く。 */
export function ContentApp({ page, circles, list, overlay }: Props) {
  const { theme, targets } = useSyncExternalStore(page.subscribe, page.getState);
  const { loaded, byId } = useCircles(circles);

  useLayoutEffect(() => {
    for (const root of [overlay, ...targets.map((target) => target.root)]) {
      root.classList.toggle("dark", theme === "dark");
    }
  }, [overlay, targets, theme]);

  if (!loaded) return null;
  return targets.map((target) =>
    createPortal(
      <CircleButton
        target={target}
        known={byId.get(circleId(target.handle)) ?? null}
        list={list}
        overlay={overlay}
      />,
      target.root,
      target.id,
    ),
  );
}
