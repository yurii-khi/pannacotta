import { useId } from "react";
import type { ComponentPropsWithRef } from "react";
import { hasContent } from "./buttonParts.js";
import { cx } from "./cx.js";
import type { FieldName } from "./TextField.js";

export type ProgressBarProps = Omit<ComponentPropsWithRef<"div">, "children" | "role"> &
  FieldName & {
    value: number;
    max?: number | undefined;
    segmented?: boolean | undefined;
  };

const fill = "bg-pc-primary shadow-pc-filled forced-colors:bg-[Highlight]";
const track = "bg-pc-fg-tint shadow-pc-well forced-colors:border forced-colors:bg-[Canvas]";

export function ProgressBar({
  label,
  value,
  max = 100,
  segmented,
  id,
  className,
  ...props
}: ProgressBarProps) {
  const fallbackId = useId();
  const top = Number.isFinite(max) && max > 0 ? max : 100;
  const now = Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), top);
  const barId = id ?? fallbackId;
  const labelId = hasContent(label) ? `${barId}-label` : undefined;

  const bar = (
    <div
      {...props}
      aria-labelledby={props["aria-labelledby"] ?? labelId}
      id={barId}
      role="progressbar"
      aria-valuenow={now}
      aria-valuemin={0}
      aria-valuemax={top}
      className={cx(
        "pc-progress forced-color-adjust-auto",
        segmented ? "pc-progress-segmented" : `overflow-hidden ${track}`,
        className,
      )}
    >
      {segmented ? (
        Array.from({ length: Math.ceil(top) }, (_, cell) => (
          <span
            key={cell}
            className={cx(
              "flex-1 rounded-pc-pill forced-colors:border",
              Math.min(cell + 1, top) <= now ? fill : track,
            )}
          />
        ))
      ) : (
        <span
          className={`block h-full rounded-pc-pill transition-[width] motion-reduce:transition-none ${fill}`}
          style={{ width: `${(now / top) * 100}%` }}
        />
      )}
    </div>
  );

  if (!labelId) return bar;
  return (
    <div className="grid gap-1 text-pc-body text-pc-fg forced-colors:text-inherit">
      <span id={labelId}>{label}</span>
      {bar}
    </div>
  );
}
