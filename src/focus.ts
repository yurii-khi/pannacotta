import { useLayoutEffect } from "react";
import type { RefObject } from "react";

const native = 'a[href], button, input:not([type="hidden"]), select, textarea, summary';

export function canFocus(element: HTMLElement) {
  return (
    !element.matches(":disabled") &&
    !element.closest("[inert]") &&
    (element.checkVisibility?.({ visibilityProperty: true }) ??
      !element.closest("[hidden], dialog:not([open])"))
  );
}

export function firstTabStop(root: HTMLElement, selector = "*") {
  const stops = `:is(${native}, [tabindex]:not(table)):not([tabindex^="-"])`;
  for (const stop of root.querySelectorAll<HTMLElement>(stops))
    if (stop.matches(selector) && canFocus(stop)) return stop;
  return null;
}

export const isSkippedByTab = (element: Element | null) =>
  Boolean(element?.matches(`:is(${native})[tabindex^="-"]`));

export function reachable(root: HTMLElement, selector: string) {
  const items = [...root.querySelectorAll<HTMLElement>(selector)];
  const shown = items.filter(canFocus);
  return shown.length > 0 ? shown : items.filter((item) => !item.matches(":disabled"));
}

export function useRove(
  root: RefObject<HTMLElement | null>,
  rove: () => void,
  attributeFilter: string[],
) {
  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    rove();
    const content = new MutationObserver(rove);
    content.observe(node, { childList: true, subtree: true, attributeFilter });
    const size = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(rove);
    size?.observe(node);
    return () => {
      content.disconnect();
      size?.disconnect();
    };
  });
}
