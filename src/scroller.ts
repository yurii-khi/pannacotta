import { useEffect, useRef, useState } from "react";

export const field = 'input:enabled:not([type="hidden"]), select:enabled, textarea:enabled';

export const focusable = `a[href], button:enabled, ${field}, summary, [tabindex]:not([tabindex="-1"], table)`;

export function useScroller(onMeasure?: (scroller: HTMLElement) => void) {
  const scroller = useRef<HTMLDivElement>(null);
  const [needsStop, setNeedsStop] = useState(false);

  useEffect(() => {
    const node = scroller.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const overflows =
        node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth;
      onMeasure?.(node);
      setNeedsStop(overflows && !node.querySelector(focusable));
    };
    const sizes = new ResizeObserver(measure);
    const watch = () => {
      const pinned = node.querySelectorAll("th[data-pc-pinned]");
      for (const element of [node, ...node.children, ...pinned]) sizes.observe(element);
      measure();
    };
    const content = new MutationObserver(watch);
    content.observe(node, {
      childList: true,
      subtree: true,
      attributeFilter: ["disabled", "data-pc-pinned"],
    });
    watch();
    return () => {
      sizes.disconnect();
      content.disconnect();
    };
  }, [onMeasure]);

  return { scroller, tabIndex: needsStop ? 0 : undefined };
}
