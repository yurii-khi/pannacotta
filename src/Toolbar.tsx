import { useMergeRefs } from "@floating-ui/react";
import { useLayoutEffect, useRef } from "react";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import { isRtl } from "./direction";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type ToolbarProps = Omit<ComponentPropsWithRef<"div">, "aria-label" | "aria-labelledby"> &
  Name & {
    orientation?: "horizontal" | "vertical" | undefined;
    surface?: boolean | undefined;
  };

const editable =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=image], [type=hidden])';

const focusable = `:is(button, a[href], input, select, textarea, [tabindex]):not([aria-hidden="true"], [data-floating-ui-focus-guard], [hidden], :scope [hidden] *, :scope [data-pc-field] *, :scope [role=tablist] *, input[type=hidden], ${editable})`;

const keys = {
  horizontal: { previous: "ArrowLeft", next: "ArrowRight" },
  rtl: { previous: "ArrowRight", next: "ArrowLeft" },
  vertical: { previous: "ArrowUp", next: "ArrowDown" },
};

export function Toolbar({
  orientation = "horizontal",
  surface = false,
  className,
  ref,
  onFocus,
  onKeyDown,
  ...props
}: ToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLElement | null>(null);
  const rootRef = useMergeRefs([ref, root]);

  const candidates = () => [...(root.current?.querySelectorAll<HTMLElement>(focusable) ?? [])];
  const items = () => candidates().filter((item) => !item.matches(":disabled"));

  const rove = () => {
    const list = items();
    if (!active.current || !list.includes(active.current)) active.current = list[0] ?? null;
    for (const item of candidates()) {
      const tabIndex = item === active.current ? 0 : -1;
      if (item.tabIndex !== tabIndex) item.tabIndex = tabIndex;
    }
  };

  useLayoutEffect(() => {
    rove();
    const observer = new MutationObserver(rove);
    if (root.current) {
      observer.observe(root.current, {
        childList: true,
        subtree: true,
        attributeFilter: ["disabled", "tabindex", "hidden"],
      });
    }
    return () => observer.disconnect();
  });

  return (
    <div
      {...props}
      ref={rootRef}
      role="toolbar"
      aria-orientation={orientation}
      onFocus={(event) => {
        onFocus?.(event);
        if (!items().includes(event.target)) return;
        active.current = event.target;
        rove();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const list = items();
        const index = list.indexOf(event.target as HTMLElement);
        if (index < 0) return;
        const flipped = orientation === "horizontal" && isRtl(event.currentTarget);
        const arrows = keys[flipped ? "rtl" : orientation];
        const next = {
          [arrows.previous]: (index - 1 + list.length) % list.length,
          [arrows.next]: (index + 1) % list.length,
          Home: 0,
          End: list.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        list[next]?.focus();
      }}
      className={cx(
        "pc-toolbar-items",
        orientation === "vertical" ? "flex-col items-stretch" : "items-center",
        surface && "pc-toolbar",
        className,
      )}
    />
  );
}
