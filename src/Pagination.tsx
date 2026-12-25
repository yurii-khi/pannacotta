import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { buttonBase, buttonSizes } from "./buttonParts.js";
import type { RenderLink } from "./buttonParts.js";
import { cx } from "./cx.js";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type PaginationProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "aria-labelledby"> &
  Name;

export function Pagination({ className, ...props }: PaginationProps) {
  return (
    <nav
      {...props}
      className={cx("pc-pagination flex-wrap items-center justify-end text-pc-fg-muted", className)}
    />
  );
}

const pagerLook = cx(
  buttonBase,
  buttonSizes.sm,
  "bg-pc-raised text-pc-fg shadow-pc-raised not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-pc-raised)_95%,var(--color-pc-fg))]",
);

function blockClick(event: MouseEvent) {
  event.preventDefault();
}

export type PaginationButtonProps = ComponentPropsWithRef<"button">;

export function PaginationButton({
  disabled,
  onClick,
  className,
  children,
  ...props
}: PaginationButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-disabled={disabled || props["aria-disabled"]}
      onClick={disabled ? blockClick : onClick}
      className={cx(pagerLook, className)}
    >
      <span data-part="label">{children}</span>
    </button>
  );
}

export type PaginationLinkProps = {
  render: RenderLink;
  disabled?: boolean | undefined;
  className?: string | undefined;
  children: ReactNode;
};

export function PaginationLink({ render, disabled, className, children }: PaginationLinkProps) {
  const link = {
    className: cx(pagerLook, className),
    children: <span data-part="label">{children}</span>,
  };
  return render(disabled ? { ...link, "aria-disabled": true, onClick: blockClick } : link);
}

export type PaginationPageSizeProps = ComponentPropsWithRef<"select"> & { label: ReactNode };

export function PaginationPageSize({ label, className, ...props }: PaginationPageSizeProps) {
  return (
    <label className="flex items-center gap-2">
      {label}
      <select
        {...props}
        className={cx(
          "pc-page-size bg-pc-raised text-pc-fg shadow-pc-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed disabled:opacity-50 forced-colors:border",
          className,
        )}
      />
    </label>
  );
}
