import type { ComponentPropsWithRef, MouseEvent, ReactElement, ReactNode } from "react";
import { buttonBase, buttonSizes } from "./buttonParts";
import { cx } from "./cx";

type Name = { "aria-label": string } | { "aria-labelledby": string };

export type PaginationProps = Omit<ComponentPropsWithRef<"nav">, "aria-label" | "aria-labelledby"> &
  Name;

export function Pagination({ className, ...props }: PaginationProps) {
  return (
    <nav
      {...props}
      className={cx(
        "flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-pc-label text-pc-fg-muted",
        className,
      )}
    />
  );
}

const pagerLook = cx(
  buttonBase,
  buttonSizes.sm,
  "bg-pc-raised text-pc-fg shadow-pc-raised not-aria-disabled:hover:bg-pc-inset aria-disabled:cursor-not-allowed aria-disabled:opacity-50 forced-colors:border",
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
  render: (link: {
    className: string;
    children: ReactNode;
    "aria-disabled"?: true | undefined;
    onClick?: ((event: MouseEvent) => void) | undefined;
  }) => ReactElement;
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
          "rounded-pc-sm bg-pc-raised py-0.5 ps-2 pe-1 text-pc-fg shadow-pc-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed disabled:opacity-50 forced-colors:border",
          className,
        )}
      />
    </label>
  );
}
