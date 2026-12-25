import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";
import type { Tone } from "./tone.js";

export type BadgeTone = Tone;

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  tone?: BadgeTone | undefined;
};

const tones: Record<BadgeTone, string> = {
  info: "bg-pc-info text-pc-on-info",
  success: "bg-pc-success text-pc-on-success",
  warning: "bg-pc-warning text-pc-on-warning",
  danger: "bg-pc-danger text-pc-on-danger",
};

export function Badge({ tone, className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cx(
        "pc-badge shrink-0 items-center justify-center whitespace-nowrap tabular-nums forced-color-adjust-auto forced-colors:border",
        tone
          ? `pc-badge-tone font-medium shadow-pc-filled ${tones[tone]}`
          : "bg-pc-inset text-pc-fg-muted shadow-pc-raised",
        className,
      )}
    />
  );
}
