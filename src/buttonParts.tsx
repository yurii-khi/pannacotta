import type { MouseEvent, ReactElement, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export const buttonBase =
  "pc-button shrink-0 font-medium whitespace-nowrap transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress aria-disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 forced-colors:border motion-reduce:transition-none";

export const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-pc-primary text-pc-on-primary shadow-pc-filled not-disabled:not-aria-busy:not-aria-disabled:hover:bg-pc-primary/90",
  secondary:
    "bg-pc-raised text-pc-fg shadow-pc-raised not-disabled:not-aria-busy:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-pc-raised)_95%,var(--color-pc-fg))]",
  ghost:
    "text-pc-fg not-disabled:not-aria-busy:not-aria-disabled:hover:bg-pc-inset not-disabled:not-aria-busy:not-aria-disabled:active:bg-pc-inset",
  danger:
    "bg-pc-danger text-pc-on-danger shadow-pc-filled not-disabled:not-aria-busy:not-aria-disabled:hover:bg-pc-danger/90",
};

export const buttonSizes: Record<ButtonSize, string> = {
  sm: "pc-button-sm",
  md: "pc-button-md",
  lg: "pc-button-lg",
};

export const selectedMark =
  "bg-pc-raised-picked text-pc-fg shadow-pc-raised forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

export const currentMark =
  "aria-[current=page]:bg-pc-raised-picked aria-[current=page]:text-pc-fg aria-[current=page]:shadow-pc-raised aria-[current=page]:forced-color-adjust-none forced-colors:aria-[current=page]:bg-[Highlight] forced-colors:aria-[current=page]:text-[HighlightText] forced-colors:aria-[current=page]:focus-visible:outline-[CanvasText]";

export const idleMark =
  "text-pc-fg-muted not-aria-[current=page]:not-disabled:hover:bg-pc-inset not-aria-[current=page]:not-disabled:hover:text-pc-fg disabled:cursor-not-allowed disabled:opacity-50";

export type LinkRenderProps = {
  className: string;
  children: ReactNode;
  "aria-current"?: "page" | undefined;
  "aria-label"?: string | undefined;
  "aria-disabled"?: true | undefined;
  onClick?: ((event: MouseEvent) => void) | undefined;
};

export type RenderLink = (link: LinkRenderProps) => ReactElement;

export type RenderLinkTarget = {
  render: RenderLink;
  href?: undefined;
  className?: string | undefined;
};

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
