import { Select } from "pannacotta";

export default function SelectExample() {
  return (
    <div data-inspect="Select/example">
      <Select label="Job" description="Sets the time on the stand." defaultValue="Gear tune">
        <option>Puncture</option>
        <option>Gear tune</option>
        <option>Full service</option>
      </Select>
    </div>
  );
}
