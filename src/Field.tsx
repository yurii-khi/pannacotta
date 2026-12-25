import { useId } from "react";
import type { AriaAttributes, ReactNode } from "react";
import { hasContent } from "./buttonParts.js";
import { cx } from "./cx.js";
import { joinIds } from "./floating.js";

export type FieldControl = {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": AriaAttributes["aria-invalid"];
  required: boolean | undefined;
};

export type FieldProps = {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean | undefined;
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
  className?: string | undefined;
  children: (control: FieldControl, state: { invalid: boolean }) => ReactNode;
};

export function wellLook(invalid: boolean) {
  return cx(
    "border bg-pc-inset text-pc-fg scheme-light shadow-pc-well focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed dark:scheme-dark",
    invalid ? "border-pc-danger forced-colors:border-s-4" : "border-pc-fg-muted",
  );
}

export function Field({
  label,
  description,
  error,
  required,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  className,
  children,
}: FieldProps) {
  const fallbackId = useId();
  const controlId = id ?? fallbackId;
  const descriptionId = hasContent(description) ? `${controlId}-description` : undefined;
  const errorId = hasContent(error) ? `${controlId}-error` : undefined;
  const invalid = errorId !== undefined || String(ariaInvalid) === "true";

  return (
    <div
      className={cx(
        "pc-field content-start text-pc-fg has-[>[data-pc-field]>[data-part=input]:disabled]:opacity-50",
        className,
      )}
    >
      {hasContent(label) && (
        <label htmlFor={controlId} className="text-pc-label font-medium">
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {children(
        {
          id: controlId,
          "aria-invalid": invalid || ariaInvalid,
          "aria-describedby": joinIds(descriptionId, errorId, describedBy),
          required,
        },
        { invalid },
      )}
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
