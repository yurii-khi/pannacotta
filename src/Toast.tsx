import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Button } from "./Button";
import type { ButtonProps } from "./Button";
import { cx } from "./cx";
import { IconButton } from "./IconButton";
import type { IconButtonProps } from "./IconButton";

export type ToastSeverity = "info" | "success" | "warning" | "danger";

type DataAttributes = { [key: `data-${string}`]: string | number | boolean | undefined };

export type ToastOptions = {
  title: ReactNode;
  description?: ReactNode;
  severity?: ToastSeverity | undefined;
  duration?: number | undefined;
  action?: (Omit<ButtonProps, "children"> & DataAttributes & { label: ReactNode }) | undefined;
  dismissProps?: (Omit<IconButtonProps, "label" | "icon"> & DataAttributes) | undefined;
};

export type ToastProviderProps = {
  children?: ReactNode;
  label?: string | undefined;
  dismissLabel?: string | undefined;
};

type ToastEntry = ToastOptions & { id: string };

const longestTimeout = 2 ** 31 - 1;
const none: ToastEntry[] = [];
let entries = none;
let count = 0;
const listeners = new Set<() => void>();

function publish(next: ToastEntry[]) {
  entries = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toast(options: ToastOptions) {
  const id = `pc-toast-${++count}`;
  publish([...entries, { ...options, id }]);
  return id;
}

toast.dismiss = (id?: string) => {
  publish(id === undefined ? none : entries.filter((entry) => entry.id !== id));
};

const marks: Record<ToastSeverity, { disc: string; path: string }> = {
  info: { disc: "bg-pc-info text-pc-on-info", path: "M8 7.5v3.5M8 5v.01" },
  success: { disc: "bg-pc-success text-pc-on-success", path: "M5.5 8.25l1.75 1.75 3.25-3.75" },
  warning: { disc: "bg-pc-warning text-pc-on-warning", path: "M8 4.75v3.75M8 11v.01" },
  danger: { disc: "bg-pc-danger text-pc-on-danger", path: "M6 6l4 4M10 6l-4 4" },
};

function Close() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </svg>
  );
}

function ToastAction({
  label,
  onClick,
  onDone,
  ...props
}: NonNullable<ToastOptions["action"]> & {
  onDone: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <Button
      size="sm"
      variant="secondary"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        onDone(event);
      }}
    >
      {label}
    </Button>
  );
}

function ToastItem({
  id,
  title,
  description,
  severity = "info",
  duration = 5000,
  action,
  dismissProps,
  dismissLabel,
  paused,
  onDismiss,
}: ToastEntry & { dismissLabel: string; paused: boolean; onDismiss: (item: HTMLElement) => void }) {
  const remaining = useRef(Math.min(duration, longestTimeout));
  const item = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (paused || duration === Infinity) return;
    const started = Date.now();
    const timer = setTimeout(() => toast.dismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [id, duration, paused]);

  const dismiss = (event: MouseEvent<HTMLButtonElement>) => {
    if (item.current && event.detail === 0) onDismiss(item.current);
    toast.dismiss(id);
  };

  return (
    <li
      ref={item}
      className="pointer-events-auto flex w-80 max-w-full items-start gap-3 rounded-pc-lg pc-glass p-3 text-pc-body text-pc-fg motion-safe:animate-pc-enter"
    >
      <span
        aria-hidden="true"
        className={cx(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full shadow-pc-filled",
          marks[severity].disc,
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={marks[severity].path} />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-medium">{title}</div>
        {description != null && <div className="text-pc-fg-muted">{description}</div>}
      </div>
      {action && <ToastAction {...action} onDone={dismiss} />}
      <IconButton
        size="sm"
        {...dismissProps}
        data-toast-dismiss=""
        label={dismissLabel}
        icon={<Close />}
        onClick={(event) => {
          dismissProps?.onClick?.(event);
          dismiss(event);
        }}
      />
    </li>
  );
}

export function ToastProvider({
  children,
  label = "Notifications",
  dismissLabel = "Dismiss",
}: ToastProviderProps) {
  const current = useSyncExternalStore(
    subscribe,
    () => entries,
    () => none,
  );
  const region = useRef<HTMLElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const section = region.current;
    if (!section) return;
    const controller = new AbortController();
    const { signal } = controller;
    section.addEventListener("pointerenter", () => setHovered(true), { signal });
    section.addEventListener("pointerleave", () => setHovered(false), { signal });
    section.addEventListener(
      "focusin",
      (event) => {
        const from = event.relatedTarget as HTMLElement | null;
        if (from && !section.contains(from)) returnTo.current = from;
        setFocused(true);
      },
      { signal },
    );
    section.addEventListener(
      "focusout",
      (event) => setFocused(section.contains(event.relatedTarget as Node | null)),
      { signal },
    );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setFocused(region.current?.contains(document.activeElement) ?? false);
    if (current.length === 0) setHovered(false);
  }, [current]);

  const handOff = (item: HTMLElement) => {
    if (!item.contains(document.activeElement)) return;
    const buttons = [
      ...(region.current?.querySelectorAll<HTMLElement>("[data-toast-dismiss]") ?? []),
    ];
    const index = buttons.findIndex((button) => item.contains(button));
    (buttons[index + 1] ?? buttons[index - 1] ?? returnTo.current)?.focus();
  };

  const group = (assertive: boolean) => (
    <div role={assertive ? "alert" : "status"} aria-atomic="false">
      <ol className="flex flex-col items-end gap-2">
        {current
          .filter((entry) => (entry.severity === "danger") === assertive)
          .map((entry) => (
            <ToastItem
              key={entry.id}
              {...entry}
              dismissLabel={dismissLabel}
              paused={hovered || focused}
              onDismiss={handOff}
            />
          ))}
      </ol>
    </div>
  );

  return (
    <>
      {children}
      <section
        ref={region}
        aria-label={label}
        className="pointer-events-none fixed right-0 bottom-0 z-50 flex max-h-screen w-full flex-col gap-2 overflow-y-auto p-4 sm:w-auto"
      >
        {group(true)}
        {group(false)}
      </section>
    </>
  );
}
