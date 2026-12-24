import { Skeleton } from "pannacotta";

export function Example() {
  return (
    <div aria-busy="true" className="flex gap-3">
      <Skeleton className="size-12 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="w-1/2" />
        <Skeleton />
      </div>
    </div>
  );
}
