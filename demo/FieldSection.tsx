import { SearchField, TextField } from "../src";
import { Section } from "./Section";

export function FieldSection() {
  return (
    <Section title="Fields">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Name"
          placeholder="Ada Lovelace"
          description="As it appears on invoices."
        />
        <TextField
          label="Email"
          type="email"
          required
          defaultValue="ada@"
          error="Enter a full address."
        />
        <TextField label="Team" defaultValue="Analytical Engine" disabled />
        <SearchField label="Search" placeholder="Search files" defaultValue="report" />
      </div>
    </Section>
  );
}
