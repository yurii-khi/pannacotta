import { TextArea } from "pannacotta";

export default function TextAreaExample() {
  return (
    <div data-inspect="TextArea">
      <TextArea
        label="Notes"
        description="Printed on the ticket."
        rows={3}
        defaultValue="Creaks when climbing."
      />
    </div>
  );
}
