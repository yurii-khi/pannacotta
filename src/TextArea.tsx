import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";
import { Field, wellLook } from "./Field.js";
import type { FieldName } from "./TextField.js";

export type TextAreaProps = Omit<ComponentPropsWithRef<"textarea">, "children"> &
  FieldName & {
    description?: ReactNode;
    error?: ReactNode;
  };

export function TextArea({
  label,
  description,
  error,
  id,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextAreaProps) {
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
        <div data-pc-field="" className="grid">
          <textarea
            {...props}
            data-part="input"
            {...control}
            className={cx("pc-textarea placeholder:text-pc-fg-muted", wellLook(invalid), className)}
          />
        </div>
      )}
    </Field>
  );
}
