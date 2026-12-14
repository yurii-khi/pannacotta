import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { RowSelectionState, SortDirection, SortingState } from "@tanstack/react-table";
import { useRef, useState } from "react";
import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSelectionBar,
  TableSortButton,
} from "../src";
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
    header: () => <span className="sr-only">Actions</span>,
    cell: (cell) => (
      <Button variant="ghost" size="sm" aria-label={`Open order ${cell.row.original.id}`}>
        Open
      </Button>
    ),
  }),
];

const numeric = new Set(["items", "total"]);

const sortStates = { asc: "ascending", desc: "descending" } as const;

const sortHints = { asc: "Sort ascending", desc: "Sort descending" } as const;

const sortHint = (next: SortDirection | false) => (next ? sortHints[next] : "Clear sort");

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
            <TableCell>{status}</TableCell>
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
  const selectPage = useRef<HTMLInputElement>(null);
  const table = useReactTable({
    data: orders,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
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

  return (
    <div className="space-y-2 [--pc-table-max-height:16rem]">
      <TableSelectionBar>
        {table.getIsAllPageRowsSelected() && (
          <>
            <span>
              {everyRow
                ? `All ${orders.length} orders are selected.`
                : `All ${page.length} orders on this page are selected.`}
            </span>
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
          </>
        )}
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
      <div className="flex items-center justify-end gap-2 text-pc-label text-pc-fg-muted">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export function TableSection() {
  return (
    <Section title="Table">
      <InvoiceTable />
      <OrderTable />
    </Section>
  );
}
