import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

export type CardProps = ComponentPropsWithRef<"div"> & { glass?: boolean | undefined };

export function Card({ glass = false, className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cx(
        "rounded-(--pc-card-radius) p-(--pc-card-padding) text-pc-fg forced-colors:border",
        glass ? "pc-glass" : "bg-pc-surface shadow-pc-pane",
        className,
      )}
    />
  );
}
