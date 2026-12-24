import { useEffect, useRef, useState } from "react";

const focusable =
  'a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, summary, [tabindex]:not([tabindex="-1"], table)';

export function useScroller() {
  const scroller = useRef<HTMLDivElement>(null);
  const [needsStop, setNeedsStop] = useState(false);

  useEffect(() => {
    const node = scroller.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const overflows =
        node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth;
      setNeedsStop(overflows && !node.querySelector(focusable));
    };
    const sizes = new ResizeObserver(measure);
    const watch = () => {
      for (const element of [node, ...node.children]) sizes.observe(element);
      measure();
    };
    const content = new MutationObserver(watch);
    content.observe(node, { childList: true, subtree: true });
    watch();
    return () => {
      sizes.disconnect();
      content.disconnect();
    };
  }, []);

  return { scroller, tabIndex: needsStop ? 0 : undefined };
}
