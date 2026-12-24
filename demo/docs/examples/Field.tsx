import { useState } from "react";
import { Field } from "pannacotta";

export function Example() {
  const [note, setNote] = useState("Handle with care");

  return (
    <Field
      label="Note for the packer"
      description={`${note.length} of 40 characters`}
      error={note.length > 40 && "Shorten the note."}
    >
      {(control) => (
        <textarea
          {...control}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="rounded-pc-md border bg-pc-inset p-3 aria-invalid:border-pc-danger"
        />
      )}
    </Field>
  );
}
