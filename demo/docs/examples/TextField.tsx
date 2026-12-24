import { TextField } from "pannacotta";

export function Example() {
  return (
    <>
      <TextField
        label="Name"
        description="As it appears on invoices."
      />
      <TextField
        label="Email"
        required
        defaultValue="mira@"
        error="Enter a full address."
      />
      <TextField
        label="Price"
        type="number"
        start="€"
        defaultValue={48}
      />
      <TextField
        label="Workshop"
        defaultValue="East yard"
        disabled
      />
    </>
  );
}
