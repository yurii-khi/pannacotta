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
  TableRowCheckbox,
  TableSortButton,
  TableStateRow,
} from "../src";
import { dueText, sheetCount } from "./deskJobs";
import type { Job, Sort, SortKey } from "./deskJobs";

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

const toggled = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id];

export type DeskTableProps = {
  label: string;
  jobs: Job[];
  today: string;
  sort: Sort;
  onSort: (sort: Sort) => void;
  selection: string[];
  onSelect: (selection: string[]) => void;
  onOpen: () => void;
  onDelete: (ids?: string[]) => void;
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
  const columns = twoLine ? compactColumns : wideColumns;
  const ids = jobs.map((job) => job.id);

  const tap = (event: MouseEvent, id: string) => {
    event.preventDefault();
    onSelect(picking ? toggled(selection, id) : [id]);
    if (!picking) onOpen();
  };

  const onRowKeyDown = (event: KeyboardEvent, id: string) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter") {
      if (!picking && (phone || !selection.includes(id))) onSelect([id]);
      onOpen();
    } else if (event.key === "Delete" || event.key === "Backspace") {
      onDelete(!picking && phone ? [id] : undefined);
    } else return;
    event.preventDefault();
  };

  return (
    <Table
      role="grid"
      aria-label={label}
      selected={phone && !picking ? undefined : selection}
      onSelectedChange={onSelect}
      selectionFollowsFocus={!phone}
      density={twoLine ? "comfortable" : "compact"}
      className="whitespace-nowrap"
    >
      <TableHeader>
        <TableRow>
          {picking && (
            <TableHead className="pe-0!">
              <Checkbox
                aria-label="Select all jobs"
                checked={ids.length > 0 && selection.length === ids.length}
                indeterminate={selection.length > 0 && selection.length < ids.length}
                onChange={(event) => onSelect(event.target.checked ? ids : [])}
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
        {jobs.map((job) => (
          <TableRow
            key={job.id}
            value={job.id}
            data-job={job.id}
            className="cursor-default select-none aria-selected:bg-pc-primary/15!"
            onClick={phone ? (event) => tap(event, job.id) : undefined}
            onDoubleClick={phone ? undefined : onOpen}
            onKeyDown={(event) => onRowKeyDown(event, job.id)}
          >
            {picking && (
              <TableCell className="pe-0!">
                <TableRowCheckbox
                  aria-label={`Select ${job.name}`}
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
        ))}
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
