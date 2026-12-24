import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type {
  RowSelectionState,
  SortDirection,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table";
import { useRef, useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Pagination,
  PaginationButton,
  PaginationLink,
  PaginationPageSize,
  Popover,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSelectionBar,
  TableSkeletonRows,
  TableSortButton,
  TableState,
  TableStateRow,
} from "../src";
import type { BadgeTone, PaginationLinkProps } from "../src";
import { Section } from "./Section";

const invoices = [
  ["INV-1042", "Linden Studio", "Paid", 1280],
  ["INV-1043", "North Bakery", "Due", 342.5],
  ["INV-1044", "Harbour Books", "Paid", 96],
  ["INV-1045", "Fern & Field", "Overdue", 2150],
  ["INV-1046", "Quiet Lamp Co.", "Due", 610],
] as const;

const amount = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });

type Order = { id: string; customer: string; items: number; total: number };

const orders: Order[] = Array.from({ length: 24 }, (_, index) => ({
  id: `#${3100 + index}`,
  customer:
    ["Ada Park", "Ben Ito", "Cleo Ruiz", "Dev Shah", "Eli Moss", "Fay Lund"][index % 6] ?? "",
  items: ((index * 7) % 9) + 1,
  total: ((index * 37) % 400) + 12.5,
}));

const column = createColumnHelper<Order>();

const columns = [
  column.accessor("id", { header: "Order" }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor("items", { header: "Items" }),
  column.accessor("total", {
    header: "Total",
    cell: (cell) => amount.format(cell.getValue()),
  }),
  column.display({
    id: "actions",
    enableHiding: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: (cell) => (
      <Button variant="ghost" size="sm" aria-label={`Open order ${cell.row.original.id}`}>
        Open
      </Button>
    ),
  }),
];

const numeric = new Set(["items", "total"]);

const columnLabels: Record<string, string> = {
  id: "Order",
  customer: "Customer",
  items: "Items",
  total: "Total",
};

const sortStates = { asc: "ascending", desc: "descending" } as const;

const sortHints = { asc: "Sort ascending", desc: "Sort descending" } as const;

const sortHint = (next: SortDirection | false) => (next ? sortHints[next] : "Clear sort");

const statusTones: Record<(typeof invoices)[number][2], BadgeTone> = {
  Paid: "success",
  Due: "warning",
  Overdue: "danger",
};

function InvoiceTable() {
  return (
    <Table>
      <TableCaption>Invoices this month</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map(([id, client, status, total]) => (
          <TableRow key={id} tabIndex={0} selected={id === "INV-1044"}>
            <TableCell>{id}</TableCell>
            <TableCell>{client}</TableCell>
            <TableCell>
              <Badge tone={statusTones[status]}>{status}</Badge>
            </TableCell>
            <TableCell align="end">{amount.format(total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell align="end">
            {amount.format(invoices.reduce((sum, [, , , total]) => sum + total, 0))}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

function OrderTable() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const selectPage = useRef<HTMLInputElement>(null);
  const table = useReactTable({
    data: orders,
    columns,
    state: { sorting, rowSelection, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getRowId: (order) => order.id,
    enableMultiSort: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });
  const page = table.getRowModel().rows;
  const everyRow = table.getIsAllRowsSelected();
  const { pageIndex, pageSize } = table.getState().pagination;
  const first = pageIndex * pageSize + 1;

  return (
    <div className="space-y-2 [--pc-table-max-height:16rem]">
      <div className="flex justify-end">
        <Popover
          label="Columns"
          trigger={
            <Button variant="secondary" size="sm" data-track="orders-columns">
              Columns
            </Button>
          }
        >
          <div className="grid gap-2">
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <Checkbox
                  key={column.id}
                  checked={column.getIsVisible()}
                  onChange={column.getToggleVisibilityHandler()}
                  data-track={`orders-column-${column.id}`}
                >
                  {columnLabels[column.id]}
                </Checkbox>
              ))}
          </div>
        </Popover>
      </div>
      <TableSelectionBar
        actions={
          table.getIsAllPageRowsSelected() && (
            <Button
              variant="ghost"
              size="sm"
              data-track={everyRow ? "orders-clear-selection" : "orders-select-all"}
              onClick={() => {
                if (everyRow) {
                  table.resetRowSelection();
                  selectPage.current?.focus();
                } else {
                  table.toggleAllRowsSelected(true);
                }
              }}
            >
              {everyRow ? "Clear selection" : `Select all ${orders.length} orders`}
            </Button>
          )
        }
      >
        {table.getIsAllPageRowsSelected() &&
          (everyRow
            ? `All ${orders.length} orders are selected.`
            : `All ${page.length} orders on this page are selected.`)}
      </TableSelectionBar>
      <Table density="compact" striped className="min-w-[36rem]">
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              <TableHead>
                <Checkbox
                  ref={selectPage}
                  aria-label="Select all orders on this page"
                  checked={table.getIsAllPageRowsSelected()}
                  indeterminate={table.getIsSomePageRowsSelected()}
                  onChange={table.getToggleAllPageRowsSelectedHandler()}
                />
              </TableHead>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                const label = flexRender(header.column.columnDef.header, header.getContext());
                return (
                  <TableHead
                    key={header.id}
                    align={numeric.has(header.column.id) ? "end" : "start"}
                    sticky={header.column.id === "actions" ? "end" : undefined}
                    aria-sort={sorted ? sortStates[sorted] : undefined}
                  >
                    {header.column.getCanSort() ? (
                      <TableSortButton
                        onClick={header.column.getToggleSortingHandler()}
                        aria-description={sortHint(header.column.getNextSortingOrder())}
                        data-track={`orders-sort-${header.column.id}`}
                      >
                        {label}
                      </TableSortButton>
                    ) : (
                      label
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {page.map((row) => (
            <TableRow key={row.id} selected={row.getIsSelected()}>
              <TableCell>
                <Checkbox
                  aria-label={`Select order ${row.original.id}`}
                  checked={row.getIsSelected()}
                  onChange={row.getToggleSelectedHandler()}
                />
              </TableCell>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  align={numeric.has(cell.column.id) ? "end" : "start"}
                  sticky={cell.column.id === "actions" ? "end" : undefined}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination aria-label="Order pages">
        <PaginationPageSize
          label="Rows per page"
          value={pageSize === orders.length ? "all" : String(pageSize)}
          onChange={(event) =>
            table.setPageSize(
              event.target.value === "all" ? orders.length : Number(event.target.value),
            )
          }
        >
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="all">All</option>
        </PaginationPageSize>
        <span>
          Rows {first}–{Math.min(first + pageSize - 1, orders.length)} of {orders.length}
        </span>
        <PaginationButton
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
          data-track="orders-previous-page"
        >
          Previous
        </PaginationButton>
        <PaginationButton
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
          data-track="orders-next-page"
        >
          Next
        </PaginationButton>
      </Pagination>
    </div>
  );
}

const loads = { loading: "Loading", empty: "Empty", error: "Error" } as const;

function StatesTable() {
  const [load, setLoad] = useState<keyof typeof loads>("loading");
  const [page, setPage] = useState(1);
  const pages = 3;
  const pageLink =
    (to: number): PaginationLinkProps["render"] =>
    ({ children, ...link }) => (
      <a
        href={`?page=${to}`}
        onClick={(event) => {
          event.preventDefault();
          setPage(to);
        }}
        {...link}
      >
        {children}
      </a>
    );

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {Object.entries(loads).map(([state, label]) => (
          <Button
            key={state}
            variant={state === load ? "primary" : "secondary"}
            size="sm"
            aria-pressed={state === load}
            onClick={() => setLoad(state as keyof typeof loads)}
          >
            {label}
          </Button>
        ))}
      </div>
      <Table aria-label="Shipments" aria-busy={load === "loading" || undefined}>
        <TableHeader>
          <TableRow>
            <TableHead>Shipment</TableHead>
            <TableHead>Carrier</TableHead>
            <TableHead align="end">Weight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {load === "loading" && <TableSkeletonRows rows={3} columns={3} />}
          {load === "empty" && (
            <TableStateRow colSpan={3}>No shipments match these filters.</TableStateRow>
          )}
        </TableBody>
      </Table>
      {load === "error" && (
        <TableState error>
          Shipments could not be loaded. Check the connection and try again.
        </TableState>
      )}
      <Pagination aria-label="Shipment pages">
        <span>
          Page {page} of {pages}
        </span>
        <PaginationLink disabled={page === 1} render={pageLink(page - 1)}>
          Previous
        </PaginationLink>
        <PaginationLink disabled={page === pages} render={pageLink(page + 1)}>
          Next
        </PaginationLink>
      </Pagination>
    </div>
  );
}

export function TableSection() {
  return (
    <Section title="Table">
      <InvoiceTable />
      <OrderTable />
      <StatesTable />
    </Section>
  );
}
