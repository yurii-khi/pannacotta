import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx.js";

export type KbdProps = ComponentPropsWithRef<"kbd">;

export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={cx(
        "pc-kbd shrink-0 items-center justify-center bg-pc-raised font-medium whitespace-nowrap text-pc-fg shadow-pc-raised forced-color-adjust-auto forced-colors:border",
        className,
      )}
    />
  );
}
