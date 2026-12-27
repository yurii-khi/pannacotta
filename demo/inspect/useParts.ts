import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { ComponentName } from "./catalogue";
import { closestPart, findPart, nameOf } from "./marks";
import { readOut } from "./readOut";
import type { ReadOut } from "./readOut";

const changes = ["input", "change", "toggle"];

function watchPage(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  });
  for (const type of changes) document.addEventListener(type, onChange);
  return () => {
    observer.disconnect();
    for (const type of changes) document.removeEventListener(type, onChange);
  };
}

export function useShownPart(
  roots: (HTMLElement | null)[],
  name: ComponentName,
  picked: HTMLElement | null,
) {
  return useSyncExternalStore(watchPage, () => {
    if (picked?.isConnected && nameOf(picked) === name) return picked;
    for (const root of roots) {
      const part = findPart(root, name);
      if (part) return part;
    }
    return null;
  });
}

export function useReadOut(element: HTMLElement | null) {
  const text = useSyncExternalStore(watchPage, () =>
    element ? JSON.stringify(readOut(element)) : "",
  );
  return text ? (JSON.parse(text) as ReadOut) : null;
}

export function useMedia(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener("change", onChange);
      return () => list?.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia?.(query).matches ?? true);
}

const travelKeys = /^(Tab|Home|End|Arrow.+)$/;

export function useInspecting(
  root: HTMLElement | null,
  enabled: boolean,
  onPick: (part: HTMLElement) => void,
  onPoint: (part: HTMLElement | null) => void,
) {
  useEffect(() => {
    if (!root || !enabled) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    let travelling = false;
    let pressed: HTMLElement | null = null;
    document.addEventListener(
      "keydown",
      (event) => {
        travelling = travelKeys.test(event.key);
      },
      options,
    );
    document.addEventListener("pointerdown", () => (travelling = false), options);
    root.addEventListener("click", (event) => (pressed = closestPart(event.target)), options);
    // Picking before React has handled the click would re-render, and so undo, a controlled input.
    document.addEventListener(
      "click",
      () => {
        if (pressed) onPick(pressed);
        pressed = null;
      },
      { signal: controller.signal },
    );
    root.addEventListener(
      "focusin",
      (event) => {
        const part = travelling && closestPart(event.target);
        if (part) onPick(part);
      },
      options,
    );
    root.addEventListener(
      "pointerover",
      (event) => {
        if (event.pointerType !== "touch") onPoint(closestPart(event.target));
      },
      options,
    );
    root.addEventListener("pointerleave", () => onPoint(null), { signal: controller.signal });
    return () => {
      controller.abort();
      onPoint(null);
    };
  }, [root, enabled, onPick, onPoint]);
}
