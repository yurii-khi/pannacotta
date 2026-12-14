import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export const buttonBase =
  "pc-button shrink-0 font-medium whitespace-nowrap transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress motion-reduce:transition-none";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-pc-primary text-pc-on-primary shadow-pc-filled enabled:not-aria-busy:hover:bg-pc-primary/90",
  secondary: "bg-pc-raised text-pc-fg shadow-pc-raised enabled:not-aria-busy:hover:bg-pc-inset",
  ghost:
    "text-pc-fg enabled:not-aria-busy:hover:bg-pc-inset enabled:not-aria-busy:active:bg-pc-inset",
  danger:
    "bg-pc-danger text-pc-on-danger shadow-pc-filled enabled:not-aria-busy:hover:bg-pc-danger/90",
};

export const buttonSizes: Record<ButtonSize, string> = {
  sm: "text-pc-label",
  md: "text-pc-body",
  lg: "text-[1rem]/[1.5rem]",
};

export const selectedMark =
  "bg-pc-raised text-pc-fg shadow-pc-raised forced-color-adjust-none forced-colors:bg-[SelectedItem] forced-colors:text-[SelectedItemText] forced-colors:focus-visible:outline-[CanvasText]";

export function hasContent(node: ReactNode) {
  return node != null && node !== false && node !== "";
}

export function IconSlot({ children }: { children: ReactNode }) {
  return (
    <span data-part="icon" aria-hidden="true">
      {children}
    </span>
  );
}
