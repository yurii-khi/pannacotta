import { useId } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts.js";
import { cx } from "./cx.js";
import type { DataAttributes } from "./tone.js";

export type WindowDot = Omit<ComponentPropsWithRef<"button">, "children" | "aria-label"> &
  DataAttributes & { label: string };

export type WindowDotsProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  close?: WindowDot | undefined;
  minimize?: WindowDot | undefined;
  zoom?: WindowDot | undefined;
};

const dots = [
  { role: "close", fill: "bg-pc-danger text-pc-on-danger", path: "M5 5l4 4M9 5l-4 4" },
  { role: "minimize", fill: "bg-pc-warning text-pc-on-warning", path: "M4.5 7h5" },
  { role: "zoom", fill: "bg-pc-success text-pc-on-success", path: "M4.5 7h5M7 4.5v5" },
] as const;

const glyph =
  "size-full opacity-0 transition-opacity group-hover/dots:opacity-100 group-focus-within/dots:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100 forced-colors:opacity-100";

export function WindowDots({ close, minimize, zoom, className, ...props }: WindowDotsProps) {
  return (
    <div {...props} className={cx("group/dots pc-window-dots", className)}>
      {dots.map(({ role, fill, path }) => {
        const dot = { close, minimize, zoom }[role];
        if (!dot) {
          return (
            <span
              key={role}
              aria-hidden="true"
              className={cx("pc-window-dot forced-colors:border", fill)}
            />
          );
        }
        const { label, type = "button", className: dotClassName, ...rest } = dot;
        return (
          <button
            key={role}
            {...rest}
            type={type}
            aria-label={label}
            className={cx(
              "relative pc-window-dot after:absolute after:-inset-[5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed disabled:opacity-50 forced-colors:border",
              fill,
              dotClassName,
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className={glyph}
            >
              <path d={path} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export type WindowFrameProps = Omit<ComponentPropsWithRef<"section">, "title"> & {
  title?: ReactNode;
  controls?: ReactNode;
  actions?: ReactNode;
};

export function WindowFrame({
  title,
  controls,
  actions,
  children,
  className,
  ...props
}: WindowFrameProps) {
  const id = useId();
  const titleId = hasContent(title) ? `${id}-title` : undefined;

  return (
    <section
      {...props}
      aria-labelledby={props["aria-labelledby"] ?? (props["aria-label"] ? undefined : titleId)}
      className={cx("pc-window pc-glass text-pc-fg", className)}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center">{controls}</div>
        <div id={titleId} className="truncate text-pc-body font-medium *:truncate">
          {title}
        </div>
        <div className="flex items-center justify-self-end">{actions}</div>
      </div>
      <div>{children}</div>
    </section>
  );
}
