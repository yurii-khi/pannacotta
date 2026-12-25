import { TextArea } from "pannacotta";

export function Example() {
  return (
    <>
      <TextArea
        label="Glaze notes"
        description="Printed on the shelf label."
        rows={3}
        defaultValue="Two coats, thin at the rim."
      />
      <TextArea
        label="What went wrong?"
        rows={3}
        required
        error="Say what you saw."
      />
    </>
  );
}
