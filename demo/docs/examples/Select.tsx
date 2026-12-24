import { Select } from "pannacotta";

export function Example() {
  return (
    <>
      <Select
        label="Category"
        description="Where it is listed."
      >
        <option>Bowls</option>
        <option>Vases</option>
      </Select>
      <Select label="Shelf" required error="Choose a shelf.">
        <option value="">Choose…</option>
        <option>Upper</option>
        <option>Lower</option>
      </Select>
    </>
  );
}
