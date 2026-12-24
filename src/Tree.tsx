import { useMergeRefs } from "@floating-ui/react";
import { Children, createContext, use, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Badge } from "./Badge";
import { hasContent, selectedMark } from "./buttonParts";
import { cx } from "./cx";
import { inlineArrows } from "./direction";

type Name = { "aria-label": string } | { "aria-labelledby": string };

type Selection =
  | {
      selected: string | null;
      defaultSelected?: undefined;
      onSelectedChange?: ((value: string) => void) | undefined;
    }
  | {
      selected?: undefined;
      defaultSelected?: string | undefined;
      onSelectedChange?: ((value: string) => void) | undefined;
    };

type Expansion =
  | {
      expanded: string[];
      defaultExpanded?: undefined;
      onExpandedChange?: ((value: string[]) => void) | undefined;
    }
  | {
      expanded?: undefined;
      defaultExpanded?: string[] | undefined;
      onExpandedChange?: ((value: string[]) => void) | undefined;
    };

export type TreeProps = Omit<
  ComponentPropsWithRef<"ul">,
  "aria-label" | "aria-labelledby" | "children" | "defaultValue"
> &
  Name &
  Selection &
  Expansion & { children: ReactNode };

export type TreeItemProps = Omit<
  ComponentPropsWithRef<"li">,
  "value" | "aria-labelledby" | "aria-selected" | "aria-expanded"
> & {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  count?: ReactNode;
};

type TreeState = {
  selected: string | null;
  select: (value: string) => void;
  isOpen: (value: string) => boolean;
  setOpen: (value: string, open: boolean) => void;
  focused: (item: HTMLElement) => void;
  blurred: () => void;
};

const TreeContext = createContext<TreeState | null>(null);

const visible = '[role="treeitem"]:not([hidden], :scope [hidden] *)';

const parentItem = (item: Element) =>
  item.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? null;

export function Tree({
  selected,
  defaultSelected,
  onSelectedChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
  ref,
  ...props
}: TreeProps) {
  const [ownSelected, setOwnSelected] = useState(defaultSelected ?? null);
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded ?? []);
  const current = selected === undefined ? ownSelected : selected;
  const open = expanded ?? ownExpanded;
  const list = useRef<HTMLUListElement>(null);
  const active = useRef<HTMLElement | null>(null);
  const hasFocus = useRef(false);
  const order = useRef<HTMLElement[]>([]);
  const branch = useRef<HTMLElement | null>(null);
  const listRef = useMergeRefs([list, ref]);

  const rove = () => {
    const node = list.current;
    if (!node) return;
    const items = [...node.querySelectorAll<HTMLElement>(visible)];
    const focus = document.activeElement;
    const hadFocus =
      active.current !== null &&
      (focus === active.current || (hasFocus.current && focus === document.body));
    const earlier = order.current.slice(0, order.current.indexOf(active.current as HTMLElement));
    const before = items.indexOf(earlier.findLast((item) => items.includes(item)) as HTMLElement);
    const removed = hadFocus && active.current?.isConnected === false;
    const after = items[before + 1];
    const sibling = after && parentItem(after) === branch.current;
    const neighbour = removed ? (sibling ? after : (items[before] ?? after)) : null;
    order.current = items;
    const starts = [
      neighbour ?? active.current,
      node.querySelector<HTMLElement>('[aria-selected="true"]'),
    ];
    let stop: HTMLElement | null = null;
    for (const start of starts) {
      for (let item = start; item && !stop; item = parentItem(item)) {
        if (items.includes(item)) stop = item;
      }
    }
    stop ??= items[0] ?? null;
    branch.current = stop && parentItem(stop);
    for (const item of node.querySelectorAll<HTMLElement>('[role="treeitem"]')) {
      item.tabIndex = item === stop ? 0 : -1;
    }
    if (stop && active.current !== stop && hadFocus) {
      stop.focus();
    }
  };

  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    rove();
    const observer = new MutationObserver(rove);
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributeFilter: ["hidden", "aria-selected"],
    });
    return () => observer.disconnect();
  });

  const state: TreeState = {
    selected: current,
    select: (value) => {
      if (value === current) return;
      if (selected === undefined) setOwnSelected(value);
      onSelectedChange?.(value);
    },
    isOpen: (value) => open.includes(value),
    setOpen: (value, next) => {
      if (open.includes(value) === next) return;
      const change = next ? [...open, value] : open.filter((other) => other !== value);
      if (expanded === undefined) setOwnExpanded(change);
      onExpandedChange?.(change);
    },
    focused: (item) => {
      active.current = item;
      hasFocus.current = true;
      rove();
    },
    blurred: () => {
      hasFocus.current = false;
    },
  };

  return (
    <TreeContext value={state}>
      <ul {...props} ref={listRef} role="tree" className={cx("pc-tree", className)} />
    </TreeContext>
  );
}

export function TreeItem({
  value,
  label,
  icon,
  count,
  children,
  className,
  onClick,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: TreeItemProps) {
  const state = use(TreeContext);
  if (!state) throw new Error("TreeItem must be rendered inside Tree");
  const labelId = useId();
  const countId = useId();
  const branch = Children.toArray(children).length > 0;
  const open = branch && state.isOpen(value);
  const selected = state.selected === value;
  const counted = hasContent(count);

  return (
    <li
      tabIndex={-1}
      {...props}
      role="treeitem"
      aria-labelledby={counted ? `${labelId} ${countId}` : labelId}
      aria-selected={selected}
      aria-expanded={branch ? open : undefined}
      className={cx(
        "outline-none [&:focus-visible>[data-part=row]]:outline-2 [&:focus-visible>[data-part=row]]:outline-offset-2 [&:focus-visible>[data-part=row]]:outline-pc-primary forced-colors:[&:focus-visible>[data-part=row]]:outline-[CanvasText]",
        className,
      )}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.target === event.currentTarget) state.focused(event.currentTarget);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (event.target === event.currentTarget) state.blurred();
      }}
      onClick={(event) => {
        onClick?.(event);
        const target = event.target as Element;
        if (
          event.defaultPrevented ||
          (target !== event.currentTarget &&
            !event.currentTarget.firstElementChild?.contains(target))
        ) {
          return;
        }
        if (branch && target.closest('[data-part="toggle"]')) state.setOpen(value, !open);
        else state.select(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const item = event.currentTarget;
        const tree = item.closest('[role="tree"]');
        if (
          event.defaultPrevented ||
          event.target !== item ||
          !tree ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        ) {
          return;
        }
        const items = [...tree.querySelectorAll<HTMLElement>(visible)];
        const index = items.indexOf(item);
        const [closeKey, openKey] = inlineArrows(item);
        let target: HTMLElement | null | undefined;
        if (event.key === "ArrowDown") target = items[index + 1];
        else if (event.key === "ArrowUp") target = items[index - 1];
        else if (event.key === "Home") target = items[0];
        else if (event.key === "End") target = items.at(-1);
        else if (event.key === openKey) {
          if (!branch) return;
          if (open) target = item.querySelector<HTMLElement>(visible);
          else state.setOpen(value, true);
        } else if (event.key === closeKey) {
          if (open) state.setOpen(value, false);
          else target = parentItem(item);
        } else if (event.key === "Enter" || event.key === " ") state.select(value);
        else if (event.key.length === 1) {
          const key = event.key.toLowerCase();
          target = [...items.slice(index + 1), ...items.slice(0, index)].find((other) =>
            other
              .querySelector(':scope > [data-part="row"] [data-part="label"]')
              ?.textContent?.trim()
              .toLowerCase()
              .startsWith(key),
          );
          if (!target) return;
        } else return;
        event.preventDefault();
        target?.focus();
      }}
    >
      <div
        data-part="row"
        className={cx(
          "flex items-center gap-2 rounded-pc-md px-2 py-1 text-pc-body transition-colors motion-reduce:transition-none",
          selected ? selectedMark : "text-pc-fg-muted hover:bg-pc-inset hover:text-pc-fg",
        )}
      >
        <span
          data-part="toggle"
          aria-hidden="true"
          className={cx(
            "flex size-4 shrink-0 items-center justify-center transition-transform motion-reduce:transition-none",
            open && "rotate-90 [&:where([dir=rtl]_*):not([dir=rtl]_[dir=ltr]_*)]:-rotate-90",
          )}
        >
          {branch && (
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-3 [&:where([dir=rtl]_*):not([dir=rtl]_[dir=ltr]_*)]:-scale-x-100"
            >
              <path d="M6 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        {hasContent(icon) && (
          <span aria-hidden="true" className="flex size-4 shrink-0">
            {icon}
          </span>
        )}
        <span id={labelId} data-part="label" className="min-w-0 flex-1 truncate">
          {label}
        </span>
        {counted && <Badge id={countId}>{count}</Badge>}
      </div>
      {branch && (
        <div className="ps-4">
          <ul
            role="group"
            hidden={!open}
            className="grid gap-0.5 border-s border-pc-fg/10 ps-1 pt-0.5"
          >
            {children}
          </ul>
        </div>
      )}
    </li>
  );
}
