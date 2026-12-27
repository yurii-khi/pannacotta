import type { ComponentPropsWithRef, ReactNode } from "react";
import { currentMark, IconSlot, idleMark } from "./buttonParts.js";
import type { RenderLinkTarget } from "./buttonParts.js";
import { cx } from "./cx.js";
import { Tooltip } from "./Tooltip.js";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type IconRailProps = Omit<
  ComponentPropsWithRef<"nav">,
  "aria-label" | "aria-labelledby" | "children"
> &
  Name & { children: ReactNode };

type Target =
  | (Omit<ComponentPropsWithRef<"a">, "children" | "aria-label"> & {
      href: string;
      render?: undefined;
    })
  | (Omit<ComponentPropsWithRef<"button">, "children" | "aria-label"> & {
      href?: undefined;
      render?: undefined;
    })
  | RenderLinkTarget;

export type IconRailItemProps = Target & {
  label: string;
  icon: ReactNode;
  selected?: boolean | undefined;
};

export function IconRail({ children, className, ...props }: IconRailProps) {
  return (
    <nav {...props} className={cx("pc-icon-rail pc-glass", className)}>
      <ul className="dark flex flex-col gap-1 rounded-pc-pill bg-pc-surface p-1.5 text-pc-body text-pc-fg shadow-pc-raised pc-icon-rail-scheme forced-colors:border">
        {children}
      </ul>
    </nav>
  );
}

export function IconRailItem({
  label,
  icon,
  selected = false,
  className,
  ...props
}: IconRailItemProps) {
  const look = cx(
    "pc-button transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary motion-reduce:transition-none",
    idleMark,
    currentMark,
    className,
  );
  const current = selected ? "page" : undefined;
  const glyph = <IconSlot>{icon}</IconSlot>;

  return (
    <li className="list-none">
      <Tooltip content={label} placement="right" describes={false}>
        {props.render ? (
          props.render({
            className: look,
            children: glyph,
            "aria-label": label,
            "aria-current": current,
          })
        ) : props.href === undefined ? (
          <button
            type="button"
            {...props}
            aria-label={label}
            aria-current={current}
            className={look}
          >
            {glyph}
          </button>
        ) : (
          <a {...props} aria-label={label} aria-current={current} className={look}>
            {glyph}
          </a>
        )}
      </Tooltip>
    </li>
  );
}
