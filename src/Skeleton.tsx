import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

export type SkeletonProps = Omit<ComponentPropsWithRef<"span">, "children">;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <span
      {...props}
      className={cx(
        "pc-skeleton bg-pc-fg-tint motion-safe:animate-pulse forced-colors:bg-[GrayText]",
        className,
      )}
      aria-hidden="true"
    />
  );
}
