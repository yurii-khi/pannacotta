import { Field } from "pannacotta";

export default function FieldExample() {
  return (
    <div data-inspect="Field">
      <Field label="Notes" description="Printed on the ticket.">
        {(control) => (
          <textarea
            {...control}
            rows={3}
            defaultValue="Creaks when climbing."
            className="rounded-pc-md border border-pc-fg-muted bg-pc-inset px-3 py-1.5 shadow-pc-well"
          />
        )}
      </Field>
    </div>
  );
}
