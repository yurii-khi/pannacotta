import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";
import { Field, wellLook } from "./Field.js";
import type { FieldName } from "./TextField.js";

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
            className={cx("appearance-none pc-select", wellLook(invalid), className)}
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
