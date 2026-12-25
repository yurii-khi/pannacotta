import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button.js";
import type { ButtonProps } from "./Button.js";
import { IconButton } from "./IconButton.js";
import type { IconButtonProps } from "./IconButton.js";
import { PortalRoot } from "./floating.js";
import { followModals, raise } from "./modals.js";
import { Close, firstLine, ToneMark } from "./tone.js";
import type { DataAttributes, Tone } from "./tone.js";

export type ToastSeverity = Tone;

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
  severityLabels?: { [severity in ToastSeverity]?: string | undefined } | undefined;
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

type Host = HTMLElement & { moveBefore?: (node: Node, child: Node | null) => void };

function move(node: HTMLElement, host: Host, fallen: HTMLDialogElement[] = []) {
  if (host.moveBefore && host.isConnected && node.isConnected) {
    host.moveBefore(node, null);
    return;
  }
  host.append(node);
  raise(fallen);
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
  severityLabel,
  paused,
  onDismiss,
}: ToastEntry & {
  dismissLabel: string;
  severityLabel: string | undefined;
  paused: boolean;
  onDismiss: (item: HTMLElement, byKeyboard: boolean) => void;
}) {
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
    if (item.current) onDismiss(item.current, event.detail === 0);
    toast.dismiss(id);
  };

  return (
    <li
      ref={item}
      className="pointer-events-auto flex w-80 max-w-full items-start gap-3 rounded-pc-lg pc-glass p-3 text-pc-body text-pc-fg motion-safe:animate-pc-enter"
    >
      <ToneMark tone={severity} label={severityLabel} />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{title}</div>
        {description != null && <div className="text-pc-fg-muted">{description}</div>}
      </div>
      {action && (
        <div className={firstLine}>
          <ToastAction {...action} onDone={dismiss} />
        </div>
      )}
      <div className={firstLine}>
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
      </div>
    </li>
  );
}

function LiveRegion({ role, children }: { role: "alert" | "status"; children: ReactNode }) {
  const [region, setRegion] = useState<HTMLElement | null>(null);

  return (
    <div ref={setRegion} role={role} aria-atomic="false">
      {region &&
        createPortal(<ol className="flex flex-col items-end gap-2">{children}</ol>, region)}
    </div>
  );
}

export function ToastProvider({
  children,
  label = "Notifications",
  dismissLabel = "Dismiss",
  severityLabels,
}: ToastProviderProps) {
  const current = useSyncExternalStore(
    subscribe,
    () => entries,
    () => none,
  );
  const home = useRef<HTMLDivElement>(null);
  const region = useRef<HTMLElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const inside = useRef<Event>(undefined);
  const [host, setHost] = useState<HTMLElement>();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useLayoutEffect(() => {
    const section = region.current;
    const origin = home.current;
    if (!section || !origin) return;
    const unfollow = followModals((modals) => {
      const modal = modals.findLast((other) => !section.contains(other));
      const host = modal ?? origin;
      if (section.parentNode === host) return;
      const own = modals.findIndex((other) => section.contains(other));
      move(section, host, own < 0 ? [] : modals.slice(own));
      setHost(modal);
      setHovered(false);
      setFocused(section.contains(document.activeElement));
    });
    return () => {
      unfollow();
      move(section, origin);
      setHost(undefined);
      setHovered(false);
    };
  }, []);

  useEffect(() => {
    const section = region.current;
    if (!section) return;
    const controller = new AbortController();
    const { signal } = controller;
    section.addEventListener("pointerenter", () => setHovered(true), { signal });
    section.addEventListener("pointerleave", () => setHovered(false), { signal });
    section.addEventListener(
      "pointerdown",
      () => {
        const from = document.activeElement as HTMLElement | null;
        if (from !== document.body && !section.contains(from)) returnTo.current = from;
      },
      { signal },
    );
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
      (event) => {
        setFocused(section.contains(event.relatedTarget as Node | null));
      },
      { signal },
    );
    for (const type of ["focusin", "pointerdown"])
      document.addEventListener(
        type,
        (event) => {
          if (event !== inside.current) returnTo.current = null;
        },
        { signal },
      );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setFocused(region.current?.contains(document.activeElement) ?? false);
    if (current.length === 0) {
      setHovered(false);
      returnTo.current = null;
    }
  }, [current]);

  const handOff = (item: HTMLElement, byKeyboard: boolean) => {
    const focused = document.activeElement;
    if (!byKeyboard && (focused === document.body || item.contains(focused))) {
      returnTo.current?.focus({ preventScroll: true });
      return;
    }
    if (!item.contains(focused)) return;
    const buttons = [
      ...(region.current?.querySelectorAll<HTMLElement>("[data-toast-dismiss]") ?? []),
    ];
    const index = buttons.findIndex((button) => item.contains(button));
    (buttons[index + 1] ?? buttons[index - 1] ?? returnTo.current)?.focus();
  };

  const items = (assertive: boolean) =>
    current
      .filter((entry) => (entry.severity === "danger") === assertive)
      .map((entry) => (
        <ToastItem
          key={entry.id}
          {...entry}
          dismissLabel={dismissLabel}
          severityLabel={severityLabels?.[entry.severity ?? "info"]}
          paused={hovered || focused}
          onDismiss={handOff}
        />
      ));

  return (
    <>
      {children}
      <div ref={home} className="contents">
        <section
          ref={region}
          aria-label={label}
          onFocusCapture={(event) => {
            inside.current = event.nativeEvent;
          }}
          onPointerDownCapture={(event) => {
            inside.current = event.nativeEvent;
          }}
          className="pointer-events-none fixed end-0 bottom-0 z-50 flex max-h-screen w-full flex-col gap-2 overflow-y-auto p-4 sm:w-auto"
        >
          <PortalRoot value={host}>
            <LiveRegion role="alert">{items(true)}</LiveRegion>
            <LiveRegion role="status">{items(false)}</LiveRegion>
          </PortalRoot>
        </section>
      </div>
    </>
  );
}
