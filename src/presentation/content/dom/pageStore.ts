import { type Theme, themeOf } from "@/styles/theme";

import { createShadowMount, type ShadowMount } from "./shadow";
import { findTargets, type Target } from "./targets";

export interface MountedTarget extends Target {
  id: string;
  root: HTMLElement;
}

export interface PageState {
  theme: Theme;
  targets: MountedTarget[];
}

interface Mounted {
  mount: ShadowMount;
  id: string;
  signature: string;
  target: MountedTarget;
}

const SCAN_DELAY_MS = 80;
const signatureOf = ({ kind, handle, candidate, menu }: Target) =>
  JSON.stringify([kind, handle, candidate, menu]);

/**
 * X の画面の変化を追い、ボタンの置き場所を作っては片付ける。中身は React が描く（`ContentApp`）。
 */
export function createPageStore() {
  const mounted = new Map<Element, Mounted>();
  const listeners = new Set<() => void>();
  let state: PageState = { theme: "light", targets: [] };
  let count = 0;

  const scan = (): void => {
    const found = findTargets(document, location.pathname);
    const anchors = new Set(found.map((target) => target.anchor));
    let changed = false;

    for (const [anchor, { mount }] of mounted) {
      if (anchors.has(anchor)) continue;
      mount.host.remove();
      mounted.delete(anchor);
      changed = true;
    }
    for (const target of found) {
      const known = mounted.get(target.anchor);
      const signature = signatureOf(target);
      if (known?.signature !== signature) {
        const mount = known?.mount ?? createShadowMount("oshinagaki-clip-button");
        const id = known?.id ?? `target-${(count += 1)}`;
        mount.host.dataset["kind"] = target.kind;
        mount.host.style.cssText =
          target.kind === "post"
            ? "display:inline-flex;flex:none;align-self:flex-start;margin-inline-start:6px"
            : "display:flex;align-self:flex-start;margin-block-start:10px";
        mounted.set(target.anchor, {
          mount,
          id,
          signature,
          target: { ...target, id, root: mount.root },
        });
        changed = true;
      }
      const host = mounted.get(target.anchor)?.mount.host;
      if (host && target.anchor.nextElementSibling !== host) target.anchor.after(host);
    }

    const theme = themeOf(getComputedStyle(document.body).backgroundColor);
    if (!changed && theme === state.theme) return;
    state = { theme, targets: [...mounted.values()].map((m) => m.target) };
    for (const listener of listeners) listener();
  };

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start(): void {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const schedule = () => {
        timer ??= setTimeout(() => {
          timer = undefined;
          scan();
        }, SCAN_DELAY_MS);
      };
      new MutationObserver(schedule).observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
        // 画像は後から入る。
        attributeFilter: ["src"],
      });
      // 配色の切り替えは body の style に出る。
      new MutationObserver(schedule).observe(document.body, {
        attributeFilter: ["style", "class"],
      });
      scan();
    },
  };
}

export type PageStore = ReturnType<typeof createPageStore>;
