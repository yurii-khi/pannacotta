import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import { Field } from "./Field";
import type { FieldName } from "./TextField";

export type SelectProps = Omit<ComponentPropsWithRef<"select">, "multiple" | "size"> &
  FieldName & {
    description?: ReactNode;
    error?: ReactNode;
  };

export function Select({
  label,
  description,
  error,
  id,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: SelectProps) {
  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={props.required}
      id={id}
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid}
    >
      {(control, { invalid }) => (
        <div data-pc-field="" className="relative grid">
          <select
            {...props}
            data-part="input"
            {...control}
            className={cx(
              "appearance-none rounded-pc-md border bg-pc-inset py-1.5 ps-3 pe-9 text-pc-fg scheme-light shadow-pc-well focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed dark:scheme-dark",
              invalid ? "border-pc-danger forced-colors:border-s-4" : "border-pc-fg-muted",
              className,
            )}
          />
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-pc-fg-muted forced-colors:text-[CanvasText]"
          >
            <path d="M4.5 6.5L8 10l3.5-3.5" />
          </svg>
        </div>
      )}
    </Field>
  );
}
