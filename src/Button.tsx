import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { buttonBase, buttonSizes, buttonVariants, hasContent, IconSlot } from "./buttonParts";
import type { ButtonSize, ButtonVariant } from "./buttonParts";
import { cx } from "./cx";
import { Spinner } from "./Spinner";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  loading?: boolean | undefined;
};

function blockClick(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
}

export function Button({
  variant = "secondary",
  size = "md",
  iconStart,
  iconEnd,
  loading = false,
  type = "button",
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const withStart = hasContent(iconStart);
  const withEnd = hasContent(iconEnd);
  const spinnerOverLabel = loading && !withStart && !withEnd;

  return (
    <button
      {...props}
      type={type}
      aria-busy={loading || props["aria-busy"]}
      aria-disabled={loading || props["aria-disabled"]}
      onClick={loading ? blockClick : onClick}
      className={cx(buttonBase, buttonVariants[variant], buttonSizes[size], className)}
    >
      {withStart && <IconSlot>{loading ? <Spinner /> : iconStart}</IconSlot>}
      {hasContent(children) && (
        <span data-part="label" className="relative">
          <span className={spinnerOverLabel ? "opacity-0" : undefined}>{children}</span>
          {spinnerOverLabel && (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <Spinner />
            </span>
          )}
        </span>
      )}
      {withEnd && <IconSlot>{loading && !withStart ? <Spinner /> : iconEnd}</IconSlot>}
    </button>
  );
}
