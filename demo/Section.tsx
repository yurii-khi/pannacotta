import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-pc-label font-medium text-pc-fg-muted uppercase">{title}</h3>
      {children}
    </section>
  );
}
