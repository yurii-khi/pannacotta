import { useId } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Badge } from "./Badge";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";

type Target =
  | (Omit<ComponentPropsWithRef<"a">, "children"> & { href: string })
  | (Omit<ComponentPropsWithRef<"button">, "children"> & { href?: undefined });

export type NavItemProps = Target & {
  children: ReactNode;
  icon?: ReactNode;
  count?: ReactNode;
  selected?: boolean;
};

export type NavSectionProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  label: ReactNode;
  children: ReactNode;
};

export const selectedMark =
  "bg-pc-raised text-pc-fg shadow-pc-raised forced-colors:bg-[SelectedItem] forced-colors:text-[SelectedItemText]";

export function NavItem({
  children,
  icon,
  count,
  selected = false,
  className,
  ...props
}: NavItemProps) {
  const look = cx(
    "flex w-full items-center gap-3 rounded-pc-md px-3 py-1.5 text-start text-pc-body transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary motion-reduce:transition-none",
    selected
      ? selectedMark
      : "text-pc-fg-muted not-disabled:hover:bg-pc-inset not-disabled:hover:text-pc-fg disabled:cursor-not-allowed disabled:opacity-50",
    className,
  );
  const content = (
    <>
      {hasContent(icon) && (
        <span aria-hidden="true" className="flex size-4 shrink-0">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hasContent(count) && (
        <>
          {" "}
          <Badge>{count}</Badge>
        </>
      )}
    </>
  );
  const current = selected ? "page" : undefined;

  return (
    <li className="list-none">
      {props.href === undefined ? (
        <button type="button" {...props} aria-current={current} className={look}>
          {content}
        </button>
      ) : (
        <a {...props} aria-current={current} className={look}>
          {content}
        </a>
      )}
    </li>
  );
}

export function NavSection({ label, children, className, ...props }: NavSectionProps) {
  const labelId = useId();

  return (
    <div {...props} role="group" aria-labelledby={labelId} className={cx("grid gap-1", className)}>
      <div id={labelId} className="px-3 text-pc-label font-medium text-pc-fg-muted uppercase">
        {label}
      </div>
      <ul className="grid gap-0.5">{children}</ul>
    </div>
  );
}
