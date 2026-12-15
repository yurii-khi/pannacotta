import type { ComponentPropsWithRef, ReactNode } from "react";
import { buttonBase, buttonSizes, buttonVariants, IconSlot } from "./buttonParts";
import type { ButtonSize, ButtonVariant } from "./buttonParts";
import { cx } from "./cx";

export type IconButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> & {
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
};

export function IconButton({
  label,
  icon,
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={label}
      className={cx(buttonBase, buttonVariants[variant], buttonSizes[size], className)}
    >
      <IconSlot>{icon}</IconSlot>
    </button>
  );
}
