import { useMergeRefs } from "@floating-ui/react";
import { useLayoutEffect, useRef } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";

type Name =
  | { children: ReactNode }
  | { children?: undefined; "aria-label": string }
  | { children?: undefined; "aria-labelledby": string };

export type CheckboxProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> &
  Name & { indeterminate?: boolean | undefined };

export function Checkbox({
  indeterminate = false,
  className,
  children,
  ref,
  ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMergeRefs([ref, input]);

  useLayoutEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });

  return (
    <label className="inline-flex items-center gap-2 text-pc-body text-pc-fg has-disabled:cursor-not-allowed has-disabled:opacity-50">
      <span className="relative inline-grid shrink-0 place-items-center forced-color-adjust-auto">
        <input
          {...props}
          ref={inputRef}
          type="checkbox"
          className={cx(
            "peer pc-checkbox appearance-none border border-pc-fg-muted bg-pc-raised shadow-pc-lip transition-colors checked:border-0 checked:bg-pc-primary checked:shadow-pc-filled indeterminate:border-0 indeterminate:bg-pc-primary indeterminate:shadow-pc-filled focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed aria-invalid:border-pc-danger aria-invalid:checked:bg-pc-danger aria-invalid:indeterminate:bg-pc-danger motion-reduce:transition-none forced-colors:checked:border forced-colors:indeterminate:border forced-colors:aria-invalid:border-2",
            className,
          )}
        />
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="pointer-events-none absolute hidden size-3 text-pc-on-primary peer-checked:block peer-indeterminate:hidden forced-colors:text-[CanvasText]"
        >
          <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="pointer-events-none absolute hidden size-3 text-pc-on-primary peer-indeterminate:block forced-colors:text-[CanvasText]"
        >
          <path d="M4 8h8" strokeLinecap="round" />
        </svg>
      </span>
      {children != null && <span>{children}</span>}
    </label>
  );
}
