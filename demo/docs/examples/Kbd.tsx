import { Kbd } from "pannacotta";

export function Example() {
  return (
    <>
      <span>
        <Kbd>Shift</Kbd> <Kbd>↓</Kbd>
      </span>
      <span className="text-pc-fg-muted">
        Extend the selection
      </span>
    </>
  );
}
