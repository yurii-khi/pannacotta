import { useEffect, useRef, useState } from "react";
import { Button, Card, DateField, Select, TextField } from "pannacotta";
import { addDays, jobs, me, today } from "./repairs";
import type { Repair } from "./repairs";

export function NewRepair({
  onSave,
  onCancel,
}: {
  onSave: (repair: Omit<Repair, "id">) => void;
  onCancel: () => void;
}) {
  const [bike, setBike] = useState("");
  const [job, setJob] = useState("Puncture");
  const [due, setDue] = useState(today);
  const [missing, setMissing] = useState(false);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => first.current?.focus(), []);

  const save = () => {
    if (bike.trim())
      return onSave({ bike: bike.trim(), job, due, mechanic: me, status: "Booked in" });
    setMissing(true);
    first.current?.focus();
  };

  return (
    <Card data-inspect="Card">
      <form
        aria-label="New repair"
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid items-start gap-4 @xl:grid-cols-3">
          <div data-inspect="TextField">
            <TextField
              ref={first}
              required
              label="Bike"
              placeholder="Blue city bike"
              value={bike}
              error={missing && !bike.trim() && "Say which bike it is"}
              onChange={(event) => setBike(event.target.value)}
            />
          </div>
          <div data-inspect="Select">
            <Select label="Job" value={job} onChange={(event) => setJob(event.target.value)}>
              {jobs.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </Select>
          </div>
          <div data-inspect="DateField">
            <DateField
              label="Due"
              min={today}
              value={due}
              presetsLabel="Common dates"
              presets={[
                { label: "Today", value: today },
                { label: "In a week", value: addDays(7) },
              ]}
              onChange={(event) => setDue(event.target.value || today)}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button data-inspect="Button/cancel" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button data-inspect="Button/save" variant="primary" type="submit">
            Save repair
          </Button>
        </div>
      </form>
    </Card>
  );
}
