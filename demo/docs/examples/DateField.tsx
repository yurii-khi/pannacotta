import { DateField } from "pannacotta";

export function Example() {
  return (
    <DateField
      label="Opening day"
      presetsLabel="Likely days"
      presets={[
        { label: "First of March", value: "2027-03-01" },
        { label: "After Easter", value: "2027-03-30" },
      ]}
    />
  );
}
