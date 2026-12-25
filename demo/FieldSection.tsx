import { DateField, SearchField, Select, TextArea, TextField } from "../src";
import { Section } from "./Section";

const day = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString("sv");
};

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
        <Select label="Category" defaultValue="cars" description="Where the ad is listed.">
          <option value="cars">Cars</option>
          <option value="homes">Homes</option>
          <option value="jobs">Jobs</option>
        </Select>
        <Select label="Region" required defaultValue="" error="Choose a region.">
          <option value="" disabled>
            Choose…
          </option>
          <option value="north">North</option>
          <option value="south">South</option>
        </Select>
        <TextField
          label="Price"
          type="number"
          inputMode="decimal"
          min={0}
          step={0.01}
          defaultValue={1200}
          className="text-end tabular-nums"
        />
        <TextArea
          label="Note"
          rows={3}
          placeholder="Ring twice, then wait"
          description="Printed on the parcel label."
        />
        <TextArea
          label="Description"
          rows={3}
          required
          defaultValue="Oak table, seats six."
          error="Say what state it is in."
        />
        <DateField
          label="Publish on"
          presetsLabel="Quick dates"
          presets={[
            { label: "Today", value: day(0) },
            { label: "Tomorrow", value: day(1) },
          ]}
        />
      </div>
    </Section>
  );
}
