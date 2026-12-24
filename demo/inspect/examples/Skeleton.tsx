import { Skeleton } from "pannacotta";

export default function SkeletonExample() {
  return (
    <div aria-busy="true" className="grid gap-2">
      <Skeleton data-inspect="Skeleton" className="w-1/2" />
      <Skeleton className="w-full" />
      <Skeleton className="w-3/4" />
    </div>
  );
}
