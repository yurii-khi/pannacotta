import { useId } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Badge } from "./Badge.js";
import { currentMark, hasContent, idleMark } from "./buttonParts.js";
import type { RenderLinkTarget } from "./buttonParts.js";
import { cx } from "./cx.js";

type Target =
  | (Omit<ComponentPropsWithRef<"a">, "children"> & { href: string; render?: undefined })
  | (Omit<ComponentPropsWithRef<"button">, "children"> & {
      href?: undefined;
      render?: undefined;
    })
  | RenderLinkTarget;

export type NavItemProps = Target & {
  children: ReactNode;
  icon?: ReactNode;
  count?: ReactNode;
  selected?: boolean | undefined;
};

export type NavSectionProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  label: ReactNode;
  children: ReactNode;
};

export function NavItem({
  children,
  icon,
  count,
  selected = false,
  className,
  ...props
}: NavItemProps) {
  const look = cx(
    "pc-nav-item items-center text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary motion-reduce:transition-none",
    idleMark,
    currentMark,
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
      {props.render ? (
        props.render({ className: look, children: content, "aria-current": current })
      ) : props.href === undefined ? (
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
    <div
      {...props}
      role="group"
      aria-labelledby={labelId}
      className={cx("pc-nav-section", className)}
    >
      <div id={labelId} className="px-3 text-pc-label font-medium pc-overline text-pc-fg-muted">
        {label}
      </div>
      <ul className="grid gap-0.5">{children}</ul>
    </div>
  );
}
