import { useId } from "react";
import type { AriaAttributes, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";
import { joinIds } from "./floating";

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
        "grid content-start gap-1 text-pc-body text-pc-fg has-[>[data-pc-field]>[data-part=input]:disabled]:opacity-50",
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
