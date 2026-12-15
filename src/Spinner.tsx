import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";

export type SpinnerProps = Omit<ComponentPropsWithRef<"svg">, "children" | "role"> & {
  label?: string | undefined;
  "aria-label"?: undefined;
  "aria-labelledby"?: undefined;
};

export function Spinner({ label, className, ...props }: SpinnerProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      {...props}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cx(
        "pc-spinner motion-safe:animate-spin forced-colors:text-[CanvasText]",
        className,
      )}
    >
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
