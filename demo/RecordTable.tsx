import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { flushSync } from "react-dom";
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
  TableSelectionBar,
  TableSkeletonRows,
  TableSortButton,
  TableStateRow,
} from "../src";
import { Icon } from "./FeedbackSection";
import { focusFirstRow, focusStop, gridTarget, setStop, useGridStop } from "./gridKeys";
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

const keysHandled = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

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
          tabIndex={-1}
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

type Extension = { anchor: string; base: Set<string> };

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
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<{ text: string; before: Set<string> } | null>(null);
  const table = useRef<HTMLTableElement>(null);
  const extension = useRef<Extension | null>(null);
  const lastToggled = useRef<string | null>(null);
  useGridStop(table, busy);

  const sorted = useMemo(() => sortRecords(records, sort.key, sort.descending), [records, sort]);
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const start = page * pageSize;
  const shown = busy ? [] : sorted.slice(start, start + pageSize);
  const shownIds = shown.map(({ reference }) => reference);
  const everyShown = shown.length > 0 && shownIds.every((id) => selection.has(id));

  const select = (next: Set<string>) => {
    setSelection(next);
    setNotice(null);
  };

  const toggle = (id: string) => {
    extension.current = null;
    lastToggled.current = id;
    const next = new Set(selection);
    if (!next.delete(id)) next.add(id);
    select(next);
  };

  const extendTo = (id: string, from: string) => {
    extension.current ??= { anchor: from, base: selection };
    const { anchor, base } = extension.current;
    const ends = [shownIds.indexOf(anchor), shownIds.indexOf(id)];
    const span = shownIds.slice(Math.max(0, Math.min(...ends)), Math.max(...ends) + 1);
    select(new Set([...base, ...span]));
  };

  const extendFromLast = (id: string) => {
    extension.current = null;
    extendTo(id, lastToggled.current ?? id);
  };

  const selectPage = (on: boolean) => {
    const next = new Set(selection);
    for (const id of shownIds) {
      if (on) next.add(id);
      else next.delete(id);
    }
    extension.current = null;
    select(next);
  };

  const clear = () => {
    focusStop(table.current);
    select(new Set());
  };

  const turnTo = (next: number) => {
    setPage(next);
    extension.current = null;
    lastToggled.current = null;
    if (table.current?.parentElement) table.current.parentElement.scrollTop = 0;
  };

  const request = () => {
    const chosen = records.filter(({ reference }) => selection.has(reference));
    const open = chosen.filter(({ restricted }) => !restricted);
    const barred = chosen.length - open.length;
    focusStop(table.current);
    setSelection(new Set());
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
    const grid = event.currentTarget;
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || event.altKey || !grid.contains(target)) return;
    const id = target.closest("tr")?.dataset.record;
    const onRow = target.matches("tr");

    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() !== "a") return;
      event.preventDefault();
      selectPage(true);
      return;
    }
    if (event.key === "Escape" && selection.size > 0) {
      event.preventDefault();
      select(new Set());
      return;
    }
    if (onRow && id && event.key === " ") {
      event.preventDefault();
      if (event.shiftKey) extendFromLast(id);
      else toggle(id);
      return;
    }
    if (onRow && event.key === "Enter") {
      event.preventDefault();
      target.querySelector<HTMLElement>("[data-details]")?.click();
      return;
    }
    if (!keysHandled.has(event.key)) return;
    event.preventDefault();

    if (event.key === "PageDown" || event.key === "PageUp") {
      const next = page + (event.key === "PageDown" ? 1 : -1);
      if (next < 0 || next >= pageCount) return;
      flushSync(() => turnTo(next));
      focusFirstRow(grid);
      return;
    }

    const destination = gridTarget(event);
    const destinationId = destination?.closest("tr")?.dataset.record;
    const vertical = event.key === "ArrowDown" || event.key === "ArrowUp";
    if (event.shiftKey && vertical && id && destinationId) extendTo(destinationId, id);
    else extension.current = null;
    destination?.focus();
  };

  return (
    <>
      <TableSelectionBar className="gap-y-1 justify-self-end max-md:col-span-full max-md:w-full">
        {selection.size > 0 && (
          <>
            <bdi className="me-1">{plural(selection.size)} selected</bdi>
            <Button size="sm" variant="primary" onClick={request}>
              Request
            </Button>
            {everyShown && selection.size < records.length && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  focusStop(table.current);
                  select(new Set(records.map(({ reference }) => reference)));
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
          <>
            <bdi className="me-1">{notice.text}</bdi>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                focusStop(table.current);
                onRequestedChange(notice.before);
                setNotice(null);
              }}
            >
              Undo
            </Button>
          </>
        )}
      </TableSelectionBar>

      <div className="[container-type:size] col-span-full min-h-48 self-stretch [--pc-table-max-height:100cqh]">
        <Table
          ref={table}
          role="grid"
          aria-labelledby={labelledBy}
          aria-multiselectable
          aria-busy={busy || undefined}
          aria-rowcount={busy ? -1 : records.length + 1}
          density="compact"
          className="min-w-[42rem] [--pc-table-cell-py:0.25rem]"
          onKeyDown={onGridKeyDown}
          onFocus={(event) => {
            if (event.currentTarget.contains(event.target))
              setStop(event.currentTarget, event.target);
          }}
        >
          <TableHeader>
            <TableRow aria-rowindex={1}>
              <TableHead className="w-0">
                <Checkbox
                  aria-label="Select all records on this page"
                  tabIndex={-1}
                  checked={everyShown}
                  indeterminate={!everyShown && shownIds.some((id) => selection.has(id))}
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
                      tabIndex={-1}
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
                  tabIndex={-1}
                  data-record={id}
                  selected={selection.has(id)}
                  aria-rowindex={start + index + 2}
                  aria-labelledby={`${cell("reference")} ${cell("title")}`}
                >
                  <TableCell>
                    <Checkbox
                      aria-label={`Select ${id}`}
                      tabIndex={-1}
                      checked={selection.has(id)}
                      onChange={({ nativeEvent }) => {
                        if (nativeEvent instanceof MouseEvent && nativeEvent.shiftKey)
                          extendFromLast(id);
                        else toggle(id);
                      }}
                    />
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
