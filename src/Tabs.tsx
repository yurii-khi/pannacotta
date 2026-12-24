import { useMergeRefs } from "@floating-ui/react";
import { createContext, use, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import type { RenderLinkTarget } from "./buttonParts";
import { cx } from "./cx";
import { isRtl } from "./direction";

type Activation = "automatic" | "manual";

type Selection =
  | {
      value: string;
      defaultValue?: undefined;
      onValueChange?: ((value: string) => void) | undefined;
    }
  | {
      value?: undefined;
      defaultValue: string;
      onValueChange?: ((value: string) => void) | undefined;
    };

export type TabsProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange"> &
  Selection & { activation?: Activation | undefined };

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type TabListProps = Omit<ComponentPropsWithRef<"div">, "aria-label" | "aria-labelledby"> &
  Name;

export type TabProps = Omit<ComponentPropsWithRef<"button">, "value" | "id"> & { value: string };

export type TabPanelProps = Omit<ComponentPropsWithRef<"div">, "id"> & { value: string };

type TabsState = {
  base: string;
  selected: string;
  select: (value: string) => void;
  activation: Activation;
};

const TabsContext = createContext<TabsState | null>(null);

function useTabs(part: string) {
  const state = use(TabsContext);
  if (!state) throw new Error(`${part} must be rendered inside Tabs`);
  return state;
}

const id = (base: string, part: "tab" | "panel", value: string) =>
  `${base}-${part}-${encodeURIComponent(value)}`;

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  activation = "automatic",
  ...props
}: TabsProps) {
  const base = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const selected = value ?? uncontrolledValue ?? "";
  const select = (next: string) => {
    if (next === selected) return;
    if (value === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext value={{ base, selected, select, activation }}>
      <div {...props} />
    </TabsContext>
  );
}

function enabledTabs(list: Element | null) {
  return [
    ...(list?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]:enabled:not([hidden], :scope [hidden] *)',
    ) ?? []),
  ];
}

export function TabList({ className, ref, ...props }: TabListProps) {
  useTabs("TabList");
  const list = useRef<HTMLDivElement>(null);
  const listRef = useMergeRefs([ref, list]);

  useLayoutEffect(() => {
    const rove = () => {
      const enabled = enabledTabs(list.current);
      const stop =
        enabled.find((tab) => tab.getAttribute("aria-selected") === "true") ?? enabled[0];
      for (const tab of enabled) {
        const tabIndex = tab === stop ? 0 : -1;
        if (tab.tabIndex !== tabIndex) tab.tabIndex = tabIndex;
      }
    };
    rove();
    const observer = new MutationObserver(rove);
    if (list.current) {
      observer.observe(list.current, {
        childList: true,
        subtree: true,
        attributeFilter: ["disabled", "aria-selected", "hidden"],
      });
    }
    return () => observer.disconnect();
  });

  return (
    <div
      {...props}
      ref={listRef}
      role="tablist"
      className={cx("pc-tab-list border-b border-pc-line", className)}
    />
  );
}

export function Tab({
  value,
  type = "button",
  className,
  onClick,
  onFocus,
  onKeyDown,
  onPointerDown,
  ...props
}: TabProps) {
  const { base, selected, select, activation } = useTabs("Tab");
  const selectedByFocus = useRef(false);

  return (
    <button
      {...props}
      type={type}
      role="tab"
      id={id(base, "tab", value)}
      aria-selected={value === selected}
      aria-controls={id(base, "panel", value)}
      onPointerDown={(event) => {
        selectedByFocus.current = false;
        onPointerDown?.(event);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (activation !== "automatic" || event.defaultPrevented) return;
        selectedByFocus.current = true;
        select(value);
      }}
      onClick={(event) => {
        onClick?.(event);
        const byFocus = selectedByFocus.current;
        selectedByFocus.current = false;
        if (!event.defaultPrevented && !(byFocus && event.detail > 0)) select(value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        const enabled = enabledTabs(event.currentTarget.closest('[role="tablist"]'));
        const index = enabled.indexOf(event.currentTarget);
        if (index < 0) return;
        const [previousKey, nextKey] = isRtl(event.currentTarget)
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"];
        const next = {
          [previousKey]: (index - 1 + enabled.length) % enabled.length,
          [nextKey]: (index + 1) % enabled.length,
          Home: 0,
          End: enabled.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        enabled[next]?.focus();
      }}
      className={cx(
        "pc-tab -mb-px text-pc-fg-muted transition-colors after:absolute after:inset-x-0 after:bottom-0 focus-visible:rounded-pc-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary enabled:hover:text-pc-fg disabled:cursor-not-allowed disabled:opacity-50 aria-selected:text-pc-fg aria-selected:after:border-b-2 aria-selected:after:border-current motion-reduce:transition-none forced-colors:aria-selected:after:border-b-4 forced-colors:aria-selected:after:border-[Highlight]",
        className,
      )}
    />
  );
}

export function TabPanel({ value, className, ...props }: TabPanelProps) {
  const { base, selected } = useTabs("TabPanel");

  return (
    <div
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={id(base, "panel", value)}
      aria-labelledby={id(base, "tab", value)}
      hidden={value !== selected}
      className={cx(
        "focus-visible:rounded-pc-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary",
        className,
      )}
    />
  );
}

export type TabNavProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "aria-labelledby"> &
  Name;

export function TabNav({ children, ...props }: TabNavProps) {
  return (
    <nav {...props}>
      <ul className="pc-tab-list border-b border-pc-line">{children}</ul>
    </nav>
  );
}

export type TabLinkProps = (
  | (Omit<ComponentPropsWithRef<"a">, "children"> & { href: string; render?: undefined })
  | RenderLinkTarget
) & { children: ReactNode; selected?: boolean | undefined };

export function TabLink({ children, selected, className, ...props }: TabLinkProps) {
  const look = cx(
    "pc-tab -mb-px text-pc-fg-muted transition-colors after:absolute after:inset-x-0 after:bottom-0 hover:text-pc-fg focus-visible:rounded-pc-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary aria-[current=page]:text-pc-fg aria-[current=page]:after:border-b-2 aria-[current=page]:after:border-current forced-colors:aria-[current=page]:after:border-b-4 forced-colors:aria-[current=page]:after:border-[Highlight] motion-reduce:transition-none",
    className,
  );
  const current = selected ? "page" : undefined;

  return (
    <li className="flex list-none">
      {props.render ? (
        props.render({ className: look, children, "aria-current": current })
      ) : (
        <a {...props} aria-current={current} className={look}>
          {children}
        </a>
      )}
    </li>
  );
}
