import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  Badge,
  Button,
  Checkbox,
  IconButton,
  Pagination,
  PaginationButton,
  PaginationPageSize,
  Popover,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowCheckbox,
  TableSelectionBar,
  TableSkeletonRows,
  TableSortButton,
  TableStateRow,
} from "../src";
import { Icon } from "./FeedbackSection";
import type { ArchiveRecord } from "./records";

const more =
  "M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM20 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0z";

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const collator = new Intl.Collator("en", { numeric: true });

type SortKey = "reference" | "title" | "date" | "pages";

const columns: { key: SortKey; label: string; width?: string }[] = [
  { key: "reference", label: "Reference", width: "w-28" },
  { key: "title", label: "Title" },
  { key: "date", label: "Date", width: "w-30" },
  { key: "pages", label: "Pages", width: "w-20" },
];

const pinnedFocus =
  "after:pointer-events-none after:absolute after:inset-0 after:-top-px after:-start-px after:hidden after:border-2 after:border-s-0 after:border-pc-primary [tr:focus-visible>&]:after:block forced-colors:after:border-current";

const plural = (count: number) => `${count} ${count === 1 ? "record" : "records"}`;

function sortRecords(records: ArchiveRecord[], key: SortKey, descending: boolean) {
  const sign = descending ? -1 : 1;
  return records.toSorted(
    (a, b) =>
      sign * collator.compare(String(a[key]), String(b[key])) ||
      collator.compare(a.reference, b.reference),
  );
}

function Access({ restricted, requested }: { restricted: boolean; requested: boolean }) {
  if (requested) return <Badge tone="info">Requested</Badge>;
  if (restricted) return <Badge tone="warning">Restricted</Badge>;
  return <span className="text-pc-fg-muted forced-colors:text-inherit">Open</span>;
}

function Details({
  record,
  requested,
  onRequest,
}: {
  record: ArchiveRecord;
  requested: boolean;
  onRequest: () => void;
}) {
  const facts = [
    ["Reference", record.reference],
    ["Date", day.format(new Date(record.date))],
    ["Extent", `${record.pages} ${record.pages === 1 ? "page" : "pages"}`],
    ["Shelf", record.shelf],
  ] as const;

  return (
    <Popover
      label={`Details of ${record.reference}`}
      placement="bottom-end"
      panelClassName="w-72"
      trigger={
        <IconButton
          label={`Details of ${record.reference}`}
          icon={<Icon d={more} />}
          size="sm"
          data-details=""
        />
      }
    >
      <div className="grid gap-3">
        <p className="font-medium">
          <bdi>{record.title}</bdi>
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-pc-fg-muted">{label}</dt>
              <dd>
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        {record.restricted ? (
          <p className="text-pc-fg-muted">Restricted: ask the archivist to see this record</p>
        ) : (
          <Button variant={requested ? "secondary" : "primary"} onClick={onRequest}>
            {requested ? "Cancel request" : "Request record"}
          </Button>
        )}
      </div>
    </Popover>
  );
}

export type RecordTableProps = {
  records: ArchiveRecord[];
  busy: boolean;
  labelledBy: string;
  requested: Set<string>;
  onRequestedChange: (requested: Set<string>) => void;
};

export function RecordTable({
  records,
  busy,
  labelledBy,
  requested,
  onRequestedChange,
}: RecordTableProps) {
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
    key: "reference",
    descending: false,
  });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [selection, setSelection] = useState<string[]>([]);
  const [notice, setNotice] = useState<{ text: string; before: Set<string> } | null>(null);
  const table = useRef<HTMLTableElement>(null);

  const sorted = useMemo(() => sortRecords(records, sort.key, sort.descending), [records, sort]);
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const start = page * pageSize;
  const shown = busy ? [] : sorted.slice(start, start + pageSize);
  const shownIds = shown.map(({ reference }) => reference);
  const everyShown = shown.length > 0 && shownIds.every((id) => selection.includes(id));

  const select = (next: string[]) => {
    setSelection(next);
    setNotice(null);
  };

  const selectPage = (on: boolean) => {
    const others = selection.filter((id) => !shownIds.includes(id));
    select(on ? [...others, ...shownIds] : others);
  };

  const focusGrid = () => table.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();

  const clear = () => {
    focusGrid();
    select([]);
  };

  const turnTo = (next: number) => {
    setPage(next);
    if (table.current?.parentElement) table.current.parentElement.scrollTop = 0;
  };

  const request = () => {
    const chosen = records.filter(({ reference }) => selection.includes(reference));
    const open = chosen.filter(({ restricted }) => !restricted);
    const barred = chosen.length - open.length;
    focusGrid();
    setSelection([]);
    onRequestedChange(new Set([...requested, ...open.map(({ reference }) => reference)]));
    setNotice({
      text: [`${plural(open.length)} requested`, barred > 0 && `${barred} restricted, left out`]
        .filter(Boolean)
        .join(", "),
      before: requested,
    });
  };

  const requestOne = (id: string) => {
    const next = new Set(requested);
    if (!next.delete(id)) next.add(id);
    onRequestedChange(next);
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const target = event.target as HTMLElement;
    if (event.altKey || event.ctrlKey || event.metaKey || !event.currentTarget.contains(target))
      return;
    if (event.key === "Enter" && target.matches("tbody tr")) {
      event.preventDefault();
      target.querySelector<HTMLElement>("[data-details]")?.click();
    } else if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      const next = page + (event.key === "PageDown" ? 1 : -1);
      if (next >= 0 && next < pageCount) turnTo(next);
    }
  };

  return (
    <>
      <TableSelectionBar
        className="gap-y-1 justify-self-end max-md:col-span-full max-md:w-full"
        actions={
          <>
            {selection.length > 0 && (
              <>
                <Button size="sm" variant="primary" onClick={request}>
                  Request
                </Button>
                {everyShown && selection.length < records.length && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      focusGrid();
                      select(records.map(({ reference }) => reference));
                    }}
                  >
                    Select all {records.length}
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={clear}>
                  Clear
                </Button>
              </>
            )}
            {notice && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  focusGrid();
                  onRequestedChange(notice.before);
                  setNotice(null);
                }}
              >
                Undo
              </Button>
            )}
          </>
        }
      >
        {selection.length > 0 && <bdi className="me-1">{plural(selection.length)} selected</bdi>}
        {notice && <bdi className="me-1">{notice.text}</bdi>}
      </TableSelectionBar>

      <div className="[container-type:size] col-span-full min-h-48 self-stretch [--pc-table-max-height:100cqh]">
        <Table
          ref={table}
          role="grid"
          aria-labelledby={labelledBy}
          selected={selection}
          onSelectedChange={select}
          aria-busy={busy || undefined}
          aria-rowcount={busy ? -1 : records.length + 1}
          density="compact"
          className="min-w-[42rem] [--pc-table-cell-py:0.25rem]"
          onKeyDown={onGridKeyDown}
        >
          <TableHeader>
            <TableRow aria-rowindex={1}>
              <TableHead className="w-0">
                <Checkbox
                  aria-label="Select all records on this page"
                  checked={everyShown}
                  indeterminate={!everyShown && shownIds.some((id) => selection.includes(id))}
                  onChange={(event) => selectPage(event.target.checked)}
                />
              </TableHead>
              {columns.map(({ key, label, width }) => {
                const current = sort.key === key;
                const next = current && !sort.descending ? "descending" : "ascending";
                return (
                  <TableHead
                    key={key}
                    className={width}
                    align={key === "pages" ? "end" : "start"}
                    aria-sort={current ? (sort.descending ? "descending" : "ascending") : undefined}
                  >
                    <TableSortButton
                      aria-description={`Sort ${next}`}
                      onClick={() => {
                        setSort({ key, descending: next === "descending" });
                        turnTo(0);
                      }}
                    >
                      {label}
                    </TableSortButton>
                  </TableHead>
                );
              })}
              <TableHead className="w-30">Access</TableHead>
              <TableHead sticky="end" className="w-0">
                <span className="sr-only">Details</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {busy && <TableSkeletonRows rows={24} columns={7} />}
            {!busy && records.length === 0 && (
              <TableStateRow colSpan={7}>Nothing catalogued here yet</TableStateRow>
            )}
            {shown.map((record, index) => {
              const id = record.reference;
              const cell = (part: string) => `${labelledBy}-${id}-${part}`;
              return (
                <TableRow
                  key={id}
                  value={id}
                  aria-rowindex={start + index + 2}
                  aria-labelledby={`${cell("reference")} ${cell("title")}`}
                >
                  <TableCell>
                    <TableRowCheckbox aria-label={`Select ${id}`} />
                  </TableCell>
                  <TableCell id={cell("reference")} className="whitespace-nowrap tabular-nums">
                    <bdi>{id}</bdi>
                  </TableCell>
                  <TableCell id={cell("title")}>
                    <bdi>{record.title}</bdi>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    <bdi>{day.format(new Date(record.date))}</bdi>
                  </TableCell>
                  <TableCell align="end">{record.pages}</TableCell>
                  <TableCell>
                    <Access restricted={record.restricted} requested={requested.has(id)} />
                  </TableCell>
                  <TableCell sticky="end" className={pinnedFocus}>
                    <Details
                      record={record}
                      requested={requested.has(id)}
                      onRequest={() => requestOne(id)}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Pagination aria-label="Record pages" className="col-span-full">
        <PaginationPageSize
          label="Rows"
          value={pageSize}
          onChange={(event) => {
            setPageSize(Number(event.target.value));
            turnTo(0);
          }}
        >
          {[25, 50, 100].map((size) => (
            <option key={size}>{size}</option>
          ))}
        </PaginationPageSize>
        <bdi className="tabular-nums">
          {shown.length === 0
            ? "No rows shown"
            : `${start + 1}–${Math.min(start + pageSize, records.length)} of ${records.length}`}
        </bdi>
        <PaginationButton disabled={page === 0} onClick={() => turnTo(page - 1)}>
          Previous
        </PaginationButton>
        <PaginationButton
          disabled={busy || page === pageCount - 1}
          onClick={() => turnTo(page + 1)}
        >
          Next
        </PaginationButton>
      </Pagination>
    </>
  );
}
