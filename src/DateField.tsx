import { useMergeRefs } from "@floating-ui/react";
import { useRef } from "react";
import type { ReactNode } from "react";
import { Button } from "./Button";
import type { ButtonProps } from "./Button";
import { setValue } from "./setValue";
import { TextField } from "./TextField";
import type { FieldName, TextFieldProps } from "./TextField";
import type { DataAttributes } from "./tone";

export type DatePreset = Omit<ButtonProps, "children" | "value"> &
  DataAttributes & { label: ReactNode; value: string };

type Presets =
  | { presets?: undefined; presetsLabel?: undefined }
  | { presets: DatePreset[]; presetsLabel: string };

export type DateFieldProps = Omit<TextFieldProps, "type"> & FieldName & Presets;

export function DateField({ presets, presetsLabel, ref, ...props }: DateFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMergeRefs([ref, input]);

  return (
    <div className="grid content-start gap-2">
      <TextField {...props} ref={inputRef} type="date" />
      {presets?.length && !props.disabled && !props.readOnly ? (
        <div role="group" aria-label={presetsLabel} className="flex flex-wrap gap-1">
          {presets.map(({ label, value, onClick, ...preset }, index) => (
            <Button
              key={index}
              size="sm"
              variant="secondary"
              {...preset}
              onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented || !input.current) return;
                setValue(input.current, value);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
