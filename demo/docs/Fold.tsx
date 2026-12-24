import type { ReactNode } from "react";
import { useWide } from "./useWide";

type FoldProps = { label: string; count: number; children: ReactNode };

export function Fold({ label, count, children }: FoldProps) {
  if (useWide()) return children;
  return (
    <details>
      <summary className="cursor-pointer rounded-pc-sm py-1 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary">
        {label} <span className="font-normal text-pc-fg-muted">{count}</span>
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}
