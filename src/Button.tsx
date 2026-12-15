import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { buttonBase, buttonSizes, buttonVariants, hasContent, IconSlot } from "./buttonParts";
import type { ButtonSize, ButtonVariant } from "./buttonParts";
import { cx } from "./cx";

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

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="motion-safe:animate-spin">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path
        d="M14.5 8A6.5 6.5 0 0 0 8 1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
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
              <span className="size-[1lh]">
                <Spinner />
              </span>
            </span>
          )}
        </span>
      )}
      {withEnd && <IconSlot>{loading && !withStart ? <Spinner /> : iconEnd}</IconSlot>}
    </button>
  );
}
