import { Skeleton, Spinner } from "../src";
import { Section } from "./Section";

export function ProgressSection() {
  return (
    <Section title="Loading and progress">
      <div className="grid gap-4 sm:grid-cols-2">
        <p className="flex items-center gap-2 text-pc-fg-muted">
          <Spinner /> Loading orders…
        </p>
        <Spinner label="Loading" className="size-6 text-pc-primary" />
        <div aria-busy="true" className="grid gap-1">
          <Skeleton className="w-2/5" />
          <Skeleton />
          <Skeleton className="w-3/4" />
        </div>
        <Skeleton className="h-16 rounded-pc-lg" />
      </div>
    </Section>
  );
}
