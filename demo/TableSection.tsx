import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Button,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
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
          <TableRow key={id} selected={id === "INV-1044"}>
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
  const table = useReactTable({ data: orders, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="[--pc-table-max-height:16rem]">
      <Table density="compact" striped className="min-w-[32rem]">
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  align={numeric.has(header.column.id) ? "end" : "start"}
                  sticky={header.column.id === "actions" ? "end" : undefined}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id} tabIndex={0}>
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
