import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";

export type EmptyStateProps = ComponentPropsWithRef<"div"> & {
  icon?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ icon, action, className, children, ...props }: EmptyStateProps) {
  return (
    <div
      {...props}
      className={cx(
        "grid justify-items-center gap-3 px-3 py-8 text-center text-pc-body text-pc-fg-muted",
        className,
      )}
    >
      {hasContent(icon) && (
        <span aria-hidden="true" className="flex size-8 [&>svg]:size-full">
          {icon}
        </span>
      )}
      <div>{children}</div>
      {hasContent(action) && <div>{action}</div>}
    </div>
  );
}
