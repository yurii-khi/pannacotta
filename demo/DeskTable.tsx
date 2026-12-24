import { useState } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
  TableStateRow,
} from "../src";
import { dueText, sheetCount } from "./deskJobs";
import type { Job, Sort, SortKey } from "./deskJobs";

export type Selection = { ids: string[]; anchor: string | null };

const count = new Intl.NumberFormat("en-GB");

type Column = {
  key: SortKey;
  label: string;
  numeric?: boolean;
  className?: string;
  cell: (job: Job, today: string) => ReactNode;
};

const nameColumn = "w-full max-w-0 min-w-40 truncate";

function Due({ job, today }: { job: Job; today: string }) {
  return (
    <span className={job.due < today ? "font-medium text-pc-danger" : undefined}>
      {dueText(job.due, today)}
    </span>
  );
}

const stageCell = ({ stage }: Job) =>
  stage === "On hold" ? <Badge tone="warning">{stage}</Badge> : stage;

const wideColumns: Column[] = [
  { key: "id", label: "No.", className: "tabular-nums", cell: (job) => job.id },
  { key: "name", label: "Job", className: nameColumn, cell: (job) => job.name },
  { key: "client", label: "Client", cell: (job) => job.client },
  { key: "stage", label: "Stage", cell: stageCell },
  { key: "press", label: "Press", className: "hidden @3xl:table-cell", cell: (job) => job.press },
  {
    key: "quantity",
    label: "Quantity",
    numeric: true,
    cell: (job) => count.format(job.quantity),
  },
  {
    key: "sheets",
    label: "Sheets",
    numeric: true,
    className: "hidden @3xl:table-cell",
    cell: (job) => (sheetCount(job) ? count.format(sheetCount(job)) : "–"),
  },
  { key: "due", label: "Due", cell: (job, today) => <Due job={job} today={today} /> },
];

const compactColumns: Column[] = [
  {
    key: "name",
    label: "Job",
    className: nameColumn,
    cell: (job) => (
      <>
        <span className="block truncate">{job.name}</span>
        <span className="block truncate text-pc-label font-normal text-pc-fg-muted">
          {job.client || "No client"}, {count.format(job.quantity)}
        </span>
      </>
    ),
  },
  {
    key: "due",
    label: "Due",
    numeric: true,
    cell: (job, today) => (
      <>
        <span className="block">
          <Due job={job} today={today} />
        </span>
        <span className="block text-pc-label text-pc-fg-muted">{stageCell(job)}</span>
      </>
    ),
  },
];

function rowTarget(key: string, index: number, last: number) {
  const target = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    PageDown: index + 10,
    PageUp: index - 10,
    Home: 0,
    End: last,
  }[key];
  return target === undefined ? undefined : Math.min(last, Math.max(0, target));
}

const range = (ids: string[], from: string, to: string) => {
  const [start, end] = [ids.indexOf(from), ids.indexOf(to)].sort((a, b) => a - b) as [
    number,
    number,
  ];
  return ids.slice(start, end + 1);
};

const toggled = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id];

export type DeskTableProps = {
  label: string;
  jobs: Job[];
  today: string;
  sort: Sort;
  onSort: (sort: Sort) => void;
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onOpen: () => void;
  onDelete: () => void;
  onClear: () => void;
  twoLine: boolean;
  phone: boolean;
  picking: boolean;
};

export function DeskTable({
  label,
  jobs,
  today,
  sort,
  onSort,
  selection,
  onSelect,
  onOpen,
  onDelete,
  onClear,
  twoLine,
  phone,
  picking,
}: DeskTableProps) {
  const [cursor, setCursor] = useState<string | null>(null);
  const [headStop, setHeadStop] = useState<SortKey>("name");
  const columns = twoLine ? compactColumns : wideColumns;
  const ids = jobs.map((job) => job.id);
  const stop = [cursor, ...selection.ids].find((id) => id && ids.includes(id)) ?? ids[0];
  const showSelection = !phone || picking;

  const selectRange = (id: string) => {
    const anchor =
      selection.anchor && ids.includes(selection.anchor) ? selection.anchor : (stop ?? id);
    onSelect({ ids: range(ids, anchor, id), anchor });
  };
  const toggle = (id: string) => onSelect({ ids: toggled(selection.ids, id), anchor: id });

  const press = (event: MouseEvent, id: string) => {
    setCursor(id);
    if (picking) return toggle(id);
    if (phone) {
      onSelect({ ids: [id], anchor: id });
      return onOpen();
    }
    if (event.shiftKey) selectRange(id);
    else if (event.metaKey || event.ctrlKey) toggle(id);
    else onSelect({ ids: [id], anchor: id });
  };

  const moveTo = (event: KeyboardEvent<HTMLElement>, id: string) => {
    event.currentTarget.parentElement?.querySelector<HTMLElement>(`[data-job="${id}"]`)?.focus();
    if (event.shiftKey) selectRange(id);
    else if (!event.metaKey && !event.ctrlKey && !phone) onSelect({ ids: [id], anchor: id });
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLElement>, id: string) => {
    if (event.target !== event.currentTarget || event.altKey) return;
    const target = ids[rowTarget(event.key, ids.indexOf(id), ids.length - 1) ?? -1];
    const command = event.metaKey || event.ctrlKey;
    if (target) moveTo(event, target);
    else if (event.key === " ") toggle(id);
    else if (event.key === "Enter") {
      if (!picking && (phone || !selection.ids.includes(id))) onSelect({ ids: [id], anchor: id });
      onOpen();
    } else if (event.key === "Delete" || event.key === "Backspace") onDelete();
    else if (event.key === "a" && command) onSelect({ ids, anchor: id });
    else return;
    event.preventDefault();
  };

  const onHeadKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    const buttons = [...event.currentTarget.querySelectorAll("button")].filter(
      (button) => button.checkVisibility?.() ?? true,
    );
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    event.preventDefault();
    buttons[(index + step + buttons.length) % buttons.length]?.focus();
  };

  return (
    <Table
      role="grid"
      aria-label={label}
      aria-multiselectable={showSelection}
      density={twoLine ? "comfortable" : "compact"}
      className="whitespace-nowrap"
    >
      <TableHeader>
        <TableRow onKeyDown={onHeadKeyDown}>
          {picking && (
            <TableHead className="pe-0!">
              <Checkbox
                aria-label="Select all jobs"
                checked={ids.length > 0 && selection.ids.length === ids.length}
                indeterminate={selection.ids.length > 0 && selection.ids.length < ids.length}
                onChange={(event) =>
                  onSelect({ ids: event.target.checked ? ids : [], anchor: null })
                }
              />
            </TableHead>
          )}
          {columns.map(({ key, label: heading, numeric, className }) => {
            const descending = sort.key === key && sort.descending;
            return (
              <TableHead
                key={key}
                align={numeric ? "end" : "start"}
                className={className}
                aria-sort={sort.key === key ? (descending ? "descending" : "ascending") : undefined}
              >
                <TableSortButton
                  tabIndex={key === headStop ? 0 : -1}
                  onFocus={() => setHeadStop(key)}
                  onClick={() => onSort({ key, descending: sort.key === key && !descending })}
                >
                  {heading}
                </TableSortButton>
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {jobs.map((job) => {
          const selected = showSelection && selection.ids.includes(job.id);
          return (
            <TableRow
              key={job.id}
              data-job={job.id}
              tabIndex={job.id === stop ? 0 : -1}
              selected={showSelection ? selected : undefined}
              className={`cursor-default select-none ${selected ? "bg-pc-primary/15!" : ""}`}
              onFocus={() => setCursor(job.id)}
              onClick={(event) => press(event, job.id)}
              onDoubleClick={phone ? undefined : onOpen}
              onKeyDown={(event) => onRowKeyDown(event, job.id)}
            >
              {picking && (
                <TableCell className="pe-0!">
                  <Checkbox
                    aria-label={`Select ${job.name}`}
                    tabIndex={-1}
                    checked={selection.ids.includes(job.id)}
                    onChange={() => toggle(job.id)}
                    onClick={(event) => event.stopPropagation()}
                  />
                </TableCell>
              )}
              {columns.map(({ key, numeric, className, cell }) =>
                key === "name" ? (
                  <TableHead key={key} scope="row" className={className}>
                    {cell(job, today)}
                  </TableHead>
                ) : (
                  <TableCell key={key} align={numeric ? "end" : "start"} className={className}>
                    {cell(job, today)}
                  </TableCell>
                ),
              )}
            </TableRow>
          );
        })}
        {jobs.length === 0 && (
          <TableStateRow colSpan={columns.length + (picking ? 1 : 0)}>
            <span className="grid justify-items-center gap-3">
              No jobs here.
              <Button size="sm" onClick={onClear}>
                Show all jobs
              </Button>
            </span>
          </TableStateRow>
        )}
      </TableBody>
    </Table>
  );
}
