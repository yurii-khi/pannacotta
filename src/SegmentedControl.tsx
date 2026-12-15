import type { ComponentPropsWithRef, ReactNode } from "react";
import { currentMark, idleMark, selectedMark } from "./buttonParts";
import type { RenderLinkTarget } from "./buttonParts";
import { cx } from "./cx";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type SegmentedControlProps = Omit<
  ComponentPropsWithRef<"div">,
  "aria-label" | "aria-labelledby" | "children" | "role"
> &
  Name & { children: ReactNode };

type Target =
  | (Omit<ComponentPropsWithRef<"a">, "children"> & {
      href: string;
      render?: undefined;
      "aria-current"?: undefined;
    })
  | (Omit<ComponentPropsWithRef<"button">, "children"> & {
      href?: undefined;
      render?: undefined;
      "aria-pressed"?: undefined;
    })
  | RenderLinkTarget;

export type SegmentProps = Target & {
  children: ReactNode;
  selected?: boolean | undefined;
};

export function SegmentedControl({ className, ...props }: SegmentedControlProps) {
  return (
    <div
      {...props}
      role="group"
      className={cx(
        "inline-flex gap-0.5 rounded-full bg-pc-fg/10 p-0.5 text-pc-body shadow-pc-well forced-colors:border",
        className,
      )}
    />
  );
}

export function Segment({ children, selected = false, className, ...props }: SegmentProps) {
  const base =
    "pc-button font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary motion-reduce:transition-none";
  const look = cx(base, idleMark, currentMark, className);
  const current = selected ? "page" : undefined;

  if (props.render) return props.render({ className: look, children, "aria-current": current });
  if (props.href === undefined)
    return (
      <button
        type="button"
        {...props}
        aria-pressed={selected}
        className={cx(
          base,
          selected ? `${selectedMark} disabled:cursor-not-allowed disabled:opacity-50` : idleMark,
          className,
        )}
      >
        {children}
      </button>
    );
  return (
    <a {...props} aria-current={current} className={look}>
      {children}
    </a>
  );
}
