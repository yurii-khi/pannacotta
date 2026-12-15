import { useEffect, useRef } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import { Field } from "./Field";

export type FieldName =
  | { label: ReactNode }
  | { label?: undefined; "aria-label": string }
  | { label?: undefined; "aria-labelledby": string };

type InputFieldProps = Omit<ComponentPropsWithRef<"input">, "children"> & {
  description?: ReactNode;
  error?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
};

export type TextFieldProps = InputFieldProps & FieldName;

const interactive =
  'button, a[href], input, select, textarea, label, summary, [tabindex], [contenteditable]:not([contenteditable="false"])';

export function TextField({
  label,
  description,
  error,
  start,
  end,
  id,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextFieldProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const focusInput = (event: MouseEvent) => {
      const hit = (event.target as Element).closest(interactive);
      if (event.defaultPrevented || event.button !== 0 || node.contains(hit)) return;
      event.preventDefault();
      node.querySelector<HTMLInputElement>(':scope > [data-part="input"]')?.focus();
    };
    node.addEventListener("mousedown", focusInput);
    return () => node.removeEventListener("mousedown", focusInput);
  }, []);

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
        <div
          ref={box}
          data-pc-field=""
          className={cx(
            "flex items-center gap-2 rounded-pc-md border bg-pc-inset px-3 shadow-pc-well has-[>[data-part=input]:focus-visible]:outline-2 has-[>[data-part=input]:focus-visible]:outline-offset-2 has-[>[data-part=input]:focus-visible]:outline-pc-primary",
            invalid ? "border-pc-danger" : "border-pc-fg-muted",
          )}
        >
          {start}
          <input
            {...props}
            data-part="input"
            id={control.id}
            aria-invalid={control["aria-invalid"]}
            aria-describedby={control["aria-describedby"]}
            className={cx(
              "peer min-w-0 flex-1 bg-transparent py-1.5 scheme-light outline-none placeholder:text-pc-fg-muted disabled:cursor-not-allowed dark:scheme-dark",
              className,
            )}
          />
          {end}
        </div>
      )}
    </Field>
  );
}
