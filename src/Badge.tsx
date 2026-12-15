import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";

export type BadgeProps = ComponentPropsWithRef<"span">;

export function Badge({ className, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cx(
        "inline-flex min-w-5 shrink-0 justify-center rounded-full bg-pc-inset px-1.5 text-pc-label text-pc-fg-muted tabular-nums shadow-pc-raised forced-color-adjust-auto forced-colors:border",
        className,
      )}
    />
  );
}
