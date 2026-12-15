import { useMergeRefs } from "@floating-ui/react";
import { useRef } from "react";
import { cx } from "./cx";
import { IconButton } from "./IconButton";
import { TextField } from "./TextField";
import type { FieldName, TextFieldProps } from "./TextField";

export type SearchFieldProps = Omit<TextFieldProps, "type" | "end"> &
  FieldName & { clearLabel?: string | undefined };

function Glyph({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
    >
      <path d={d} />
    </svg>
  );
}

function clear(field: HTMLInputElement) {
  // React tracks the value through the element's own setter; the prototype's lets onChange see the change.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, "");
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

export function SearchField({
  clearLabel = "Clear",
  start = (
    <span aria-hidden="true" className="flex size-4 shrink-0 text-pc-fg-muted">
      <Glyph d="M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM10.75 10.75L14 14" />
    </span>
  ),
  placeholder,
  className,
  ref,
  onKeyDown,
  ...props
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMergeRefs([ref, input]);

  return (
    <TextField
      {...props}
      ref={inputRef}
      type="search"
      className={cx("[&::-webkit-search-cancel-button]:appearance-none", className)}
      placeholder={placeholder || " "}
      start={start}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const field = event.currentTarget;
        const composing = event.nativeEvent.isComposing || event.keyCode === 229;
        if (
          composing ||
          event.defaultPrevented ||
          event.key !== "Escape" ||
          !field.value ||
          field.readOnly
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        clear(field);
      }}
      end={
        <IconButton
          label={clearLabel}
          icon={<Glyph d="M5 5l6 6M11 5l-6 6" />}
          size="sm"
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          className="-me-2 peer-placeholder-shown:hidden peer-read-only:hidden peer-disabled:hidden"
          onClick={() => {
            if (!input.current) return;
            clear(input.current);
            input.current.focus();
          }}
        />
      }
    />
  );
}
