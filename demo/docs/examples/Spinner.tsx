import { Spinner } from "pannacotta";

export function Example() {
  return (
    <>
      <Spinner label="Loading orders" className="size-6" />
      <Spinner /> Saving…
    </>
  );
}
