import type { ComponentPropsWithRef, ReactNode } from "react";
import { IconSlot } from "./buttonParts";
import { cx } from "./cx";
import { selectedMark } from "./Nav";
import { Tooltip } from "./Tooltip";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type IconRailProps = Omit<
  ComponentPropsWithRef<"nav">,
  "aria-label" | "aria-labelledby" | "children"
> &
  Name & { children: ReactNode };

type Target =
  | (Omit<ComponentPropsWithRef<"a">, "children" | "aria-label"> & { href: string })
  | (Omit<ComponentPropsWithRef<"button">, "children" | "aria-label"> & { href?: undefined });

export type IconRailItemProps = Target & {
  label: string;
  icon: ReactNode;
  selected?: boolean;
};

export function IconRail({ children, className, ...props }: IconRailProps) {
  return (
    <nav {...props} className={cx("w-fit rounded-full pc-glass p-1.5", className)}>
      <ul className="dark flex flex-col gap-1 rounded-full bg-pc-surface p-1.5 text-pc-body text-pc-fg shadow-pc-raised">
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
    selected
      ? selectedMark
      : "text-pc-fg-muted not-disabled:hover:bg-pc-inset not-disabled:hover:text-pc-fg disabled:cursor-not-allowed disabled:opacity-50",
    className,
  );
  const current = selected ? "page" : undefined;
  const glyph = <IconSlot>{icon}</IconSlot>;

  return (
    <li className="list-none">
      <Tooltip content={label} placement="right" describes={false}>
        {props.href === undefined ? (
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
