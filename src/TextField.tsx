import { useEffect, useId, useRef } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";
import { joinIds } from "./floating";

export type FieldName =
  | { label: ReactNode }
  | { label?: undefined; "aria-label": string }
  | { label?: undefined; "aria-labelledby": string };

type FieldProps = Omit<ComponentPropsWithRef<"input">, "children"> & {
  description?: ReactNode;
  error?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
};

export type TextFieldProps = FieldProps & FieldName;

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
  ...props
}: TextFieldProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const descriptionId = hasContent(description) ? `${inputId}-description` : undefined;
  const errorId = hasContent(error) ? `${inputId}-error` : undefined;
  const invalid = errorId !== undefined || String(props["aria-invalid"]) === "true";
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
    <div className="grid gap-1 text-pc-body text-pc-fg has-[>[data-pc-field]>[data-part=input]:disabled]:opacity-50">
      {hasContent(label) && (
        <label htmlFor={inputId} className="text-pc-label font-medium">
          {label}
          {props.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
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
          id={inputId}
          aria-invalid={invalid || props["aria-invalid"]}
          aria-describedby={joinIds(descriptionId, errorId, props["aria-describedby"])}
          className={cx(
            "peer min-w-0 flex-1 bg-transparent py-1.5 outline-none placeholder:text-pc-fg-muted disabled:cursor-not-allowed",
            className,
          )}
        />
        {end}
      </div>
      {descriptionId && (
        <div id={descriptionId} className="text-pc-label text-pc-fg-muted">
          {description}
        </div>
      )}
      {errorId && (
        <div id={errorId} className="text-pc-label text-pc-danger">
          {error}
        </div>
      )}
    </div>
  );
}
