import { StatCard } from "pannacotta";

export function Example() {
  return (
    <>
      <StatCard
        label="Pieces sold"
        value="184"
        trend="+12%"
        tone="success"
      />
      <StatCard
        glass
        label="Kiln hours"
        value="96"
        footer="Two firings left"
      />
    </>
  );
}
