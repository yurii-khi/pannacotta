import { autoUpdate, getOverflowAncestors } from "@floating-ui/react";
import { useLayoutEffect, useRef } from "react";

const gap = 4;
const tagRoom = 160;
const tall = 56;

function visibleBox(part: HTMLElement) {
  const own = part.getBoundingClientRect();
  const box = { left: own.left, top: own.top, right: own.right, bottom: own.bottom };
  for (const scroller of getOverflowAncestors(part)) {
    if (!(scroller instanceof HTMLElement) || scroller === document.body) continue;
    const clip = scroller.getBoundingClientRect();
    box.left = Math.max(box.left, clip.left);
    box.top = Math.max(box.top, clip.top);
    box.right = Math.min(box.right, clip.right);
    box.bottom = Math.min(box.bottom, clip.bottom);
  }
  return box;
}

function place(part: HTMLElement, outline: HTMLElement) {
  const layer = outline.parentElement?.getBoundingClientRect();
  if (!layer) return;
  const { left, top, right, bottom } = visibleBox(part);
  const shown = right > left && bottom > top;
  outline.style.display = shown ? "" : "none";
  if (!shown) return;
  Object.assign(outline.style, {
    visibility: "visible",
    left: `${left - layer.left - gap}px`,
    top: `${top - layer.top - gap}px`,
    width: `${right - left + 2 * gap}px`,
    height: `${bottom - top + 2 * gap}px`,
    borderRadius: `calc(${getComputedStyle(part).borderTopLeftRadius || "0px"} + ${gap}px)`,
  });
  outline.toggleAttribute("data-tall", bottom - top > tall);
  outline.toggleAttribute("data-end", left - layer.left + tagRoom > layer.width);
}

export function Outline({
  part,
  tag,
  quiet = false,
}: {
  part: HTMLElement;
  tag?: string | undefined;
  quiet?: boolean;
}) {
  const outline = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = outline.current;
    if (node) return autoUpdate(part, node, () => place(part, node));
  }, [part]);

  return (
    <div
      ref={outline}
      aria-hidden="true"
      className={`group/outline pointer-events-none invisible absolute z-20 border-pc-primary ${quiet ? "border border-dashed" : "border-2"}`}
    >
      {tag && (
        <span
          className={`absolute bottom-full left-0 mb-1 rounded-pc-sm border border-pc-primary px-1.5 text-pc-label font-medium whitespace-nowrap group-data-end/outline:right-0 group-data-end/outline:left-auto group-data-tall/outline:mx-4 group-data-tall/outline:-mb-2.5 ${quiet ? "bg-pc-surface text-pc-fg" : "bg-pc-primary text-pc-on-primary"}`}
        >
          {tag}
        </span>
      )}
    </div>
  );
}
