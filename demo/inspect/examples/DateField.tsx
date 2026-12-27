import { DateField } from "pannacotta";

export default function DateFieldExample() {
  return (
    <div data-inspect="DateField/example">
      <DateField
        label="Due"
        defaultValue="2027-03-11"
        presetsLabel="Common dates"
        presets={[
          { label: "Today", value: "2027-03-11" },
          { label: "In a week", value: "2027-03-18" },
        ]}
      />
    </div>
  );
}
