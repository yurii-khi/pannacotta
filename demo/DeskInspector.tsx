import { useState } from "react";
import type { ChangeEvent, ComponentProps } from "react";
import { DateField, Segment, SegmentedControl, Select, TextField } from "../src";
import { addDays, gutter, pressChoices, sheetCount, sheetLayout, stages, stocks } from "./deskJobs";
import type { Job, Press, Stage, Stock } from "./deskJobs";

const count = new Intl.NumberFormat("en-GB");
const plural = (value: number, word: string) =>
  `${count.format(value)} ${word}${value === 1 ? "" : "s"}`;

type DraftFieldProps = Omit<ComponentProps<typeof TextField>, "value" | "onChange" | "label"> & {
  label: string;
  value: string;
  check: (draft: string) => string | undefined;
  onCommit: (value: string) => void;
};

function DraftField({ value, check, onCommit, error, ...props }: DraftFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string>();

  const change = (next: string | null) => {
    setDraft(next);
    setProblem(undefined);
  };
  const commit = () => {
    if (draft === null) return;
    const found = check(draft);
    if (found) return setProblem(found);
    onCommit(draft.trim());
    change(null);
  };

  return (
    <TextField
      {...props}
      value={draft ?? value}
      error={problem ?? error}
      onChange={(event) => change(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
        if (event.key !== "Escape" || draft === null) return;
        event.preventDefault();
        event.stopPropagation();
        change(null);
      }}
    />
  );
}

const within = (low: number, high: number) => (draft: string) => {
  const value = Number(draft);
  return Number.isInteger(value) && value >= low && value <= high
    ? undefined
    : `Enter ${count.format(low)} to ${count.format(high)}`;
};

const required = (draft: string) => (draft.trim() ? undefined : "Enter a name");
const anything = () => undefined;

function DueField({
  value,
  mixed,
  today,
  onCommit,
}: {
  value: string;
  mixed: boolean;
  today: string;
  onCommit: (due: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <DateField
      label="Due"
      value={draft ?? value}
      description={mixed && !draft ? "Different dates" : undefined}
      error={draft === "" ? "Enter a date" : undefined}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value;
        const complete = next >= "2000";
        setDraft(complete ? null : next);
        if (complete) onCommit(next);
      }}
      onBlur={() => setDraft(null)}
      presetsLabel="Quick dates"
      presets={[
        { label: "Tomorrow", value: addDays(today, 1) },
        { label: "In a week", value: addDays(today, 7) },
      ]}
    />
  );
}

function ChoiceField<Value extends string>({
  label,
  options,
  value,
  error,
  onCommit,
}: {
  label: string;
  options: readonly Value[];
  value: Value | undefined;
  error?: string | undefined;
  onCommit: (value: Value) => void;
}) {
  return (
    <Select
      label={label}
      value={value ?? ""}
      error={error}
      className="min-w-0 truncate"
      onChange={(event) => onCommit(event.target.value as Value)}
    >
      {value === undefined && (
        <option value="" disabled>
          Mixed
        </option>
      )}
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </Select>
  );
}

function SheetPreview({ job }: { job: Job }) {
  const { sheet, across, down, columns, rows, perSheet } = sheetLayout(job);
  const left = (sheet.width - columns * (across + gutter) + gutter) / 2;
  const top = (sheet.height - rows * (down + gutter) + gutter) / 2;
  const name = perSheet
    ? `${plural(perSheet, "piece")} on each sheet, ${plural(rows, "row")} of ${columns}`
    : "The piece is larger than the sheet";

  return (
    <figure className="grid gap-2">
      <div className="grid place-items-center rounded-pc-lg bg-pc-inset p-4 shadow-pc-well">
        <svg
          role="img"
          aria-label={name}
          viewBox={`0 0 ${sheet.width} ${sheet.height}`}
          className="h-36 max-w-full overflow-visible stroke-pc-fg-muted forced-colors:stroke-[CanvasText]"
        >
          <rect
            width={sheet.width}
            height={sheet.height}
            className="fill-pc-raised forced-colors:fill-[Canvas]"
            vectorEffect="non-scaling-stroke"
          />
          {Array.from({ length: perSheet }, (_, index) => (
            <rect
              key={index}
              x={left + (index % columns) * (across + gutter)}
              y={top + Math.floor(index / columns) * (down + gutter)}
              width={across}
              height={down}
              className="fill-pc-primary/15 stroke-pc-primary forced-colors:fill-[Canvas] forced-colors:stroke-[CanvasText]"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
      <figcaption className="flex justify-between gap-3 text-pc-label text-pc-fg-muted tabular-nums">
        <span>
          {perSheet
            ? `${count.format(perSheet)} up, ${plural(sheetCount(job), "sheet")}`
            : "Does not fit"}
        </span>
        <span>
          {sheet.width} × {sheet.height} mm
        </span>
      </figcaption>
    </figure>
  );
}

function shared<Key extends keyof Job>(jobs: Job[], key: Key): Job[Key] | undefined {
  const value = jobs[0]?.[key];
  return jobs.every((job) => job[key] === value) ? value : undefined;
}

export type InspectorProps = {
  jobs: Job[];
  today: string;
  onChange: (change: Partial<Job>) => void;
};

function SharedFields({ jobs, today, onChange }: InspectorProps) {
  const press = shared(jobs, "press");
  const waiting = jobs.some((job) => job.stage === "On press" && job.press === "No press");

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <ChoiceField<Stage>
          label="Stage"
          options={stages}
          value={shared(jobs, "stage")}
          onCommit={(stage) => onChange({ stage })}
        />
        <ChoiceField<Press>
          label="Press"
          options={pressChoices}
          value={press}
          error={waiting ? "Choose a press" : undefined}
          onCommit={(next) => onChange({ press: next })}
        />
      </div>
      <DueField
        value={shared(jobs, "due") ?? ""}
        mixed={shared(jobs, "due") === undefined}
        today={today}
        onCommit={(due) => onChange({ due })}
      />
      <ChoiceField<Stock>
        label="Stock"
        options={stocks}
        value={shared(jobs, "stock")}
        onCommit={(stock) => onChange({ stock })}
      />
    </>
  );
}

function OneJob({ job, today, onChange }: Omit<InspectorProps, "jobs"> & { job: Job }) {
  const fits = sheetLayout(job).perSheet > 0;
  const number = { type: "number", inputMode: "numeric", className: "tabular-nums" } as const;

  return (
    <>
      <SheetPreview job={job} />
      <DraftField
        label="Job"
        value={job.name}
        check={required}
        onCommit={(name) => onChange({ name })}
      />
      <DraftField
        label="Client"
        value={job.client}
        check={anything}
        onCommit={(client) => onChange({ client })}
      />
      <div className="grid grid-cols-3 gap-3">
        <DraftField
          {...number}
          label="Quantity"
          value={String(job.quantity)}
          check={within(1, 100_000)}
          onCommit={(value) => onChange({ quantity: Number(value) })}
        />
        <DraftField
          {...number}
          label="Width, mm"
          value={String(job.width)}
          check={within(20, 700)}
          error={fits ? undefined : "Too large"}
          onCommit={(value) => onChange({ width: Number(value) })}
        />
        <DraftField
          {...number}
          label="Height, mm"
          value={String(job.height)}
          check={within(20, 700)}
          error={fits ? undefined : "Too large"}
          onCommit={(value) => onChange({ height: Number(value) })}
        />
      </div>
      <SegmentedControl aria-label="Printed sides" className="justify-self-start">
        <Segment selected={job.sides === 1} onClick={() => onChange({ sides: 1 })}>
          One side
        </Segment>
        <Segment selected={job.sides === 2} onClick={() => onChange({ sides: 2 })}>
          Both sides
        </Segment>
      </SegmentedControl>
      <SharedFields jobs={[job]} today={today} onChange={onChange} />
    </>
  );
}

function ManyJobs({ jobs, ...props }: InspectorProps) {
  const sum = (value: (job: Job) => number) =>
    count.format(jobs.reduce((total, job) => total + value(job), 0));

  return (
    <>
      <dl className="grid grid-cols-2 gap-3">
        {[
          ["Pieces", sum((job) => job.quantity)],
          ["Sheets", sum(sheetCount)],
        ].map(([term, total]) => (
          <div key={term}>
            <dt className="text-pc-label text-pc-fg-muted">{term}</dt>
            <dd className="text-pc-title tabular-nums">{total}</dd>
          </div>
        ))}
      </dl>
      <SharedFields jobs={jobs} {...props} />
    </>
  );
}

export const inspectorTitle = (jobs: Job[]) =>
  jobs.length === 1 ? `Job ${jobs[0]?.id}` : plural(jobs.length, "job");

export function DeskInspector({ jobs, ...props }: InspectorProps) {
  const [job] = jobs;
  if (!job) return null;
  return (
    <div key={jobs.map(({ id }) => id).join()} className="grid content-start gap-3">
      {jobs.length === 1 ? <OneJob job={job} {...props} /> : <ManyJobs jobs={jobs} {...props} />}
    </div>
  );
}
