import { useState } from "react";
import {
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
} from "pannacotta";

const orders = [
  { id: "1048", client: "Harbour Café", state: "Paid", total: 412 },
  { id: "1047", client: "Lena Ortiz", state: "Due", total: 96 },
  { id: "1046", client: "Moss & Fern", state: "Paid", total: 1280 },
  { id: "1045", client: "Tomas Berg", state: "Late", total: 342 },
] as const;

const tones = { Paid: "success", Due: "warning", Late: "danger" } as const;

export function Example() {
  const [sort, setSort] = useState<"ascending" | "descending">("descending");
  const [picked, setPicked] = useState<string[]>(["1046"]);
  const sign = sort === "ascending" ? 1 : -1;
  const rows = orders.toSorted((a, b) => sign * (a.total - b.total));

  return (
    <Table striped className="min-w-[32rem]">
      <TableCaption>Orders in March</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <span className="sr-only">Select</span>
          </TableHead>
          <TableHead>Order</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>State</TableHead>
          <TableHead align="number" aria-sort={sort}>
            <TableSortButton onClick={() => setSort(sign > 0 ? "descending" : "ascending")}>Total</TableSortButton>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, client, state, total }) => (
          <TableRow key={id} selected={picked.includes(id)}>
            <TableCell>
              <Checkbox
                aria-label={`Select order ${id}`}
                checked={picked.includes(id)}
                onChange={(event) => setPicked(event.target.checked ? [...picked, id] : picked.filter((other) => other !== id))}
              />
            </TableCell>
            <TableHead scope="row">{id}</TableHead>
            <TableCell>{client}</TableCell>
            <TableCell>
              <Badge tone={tones[state]}>{state}</Badge>
            </TableCell>
            <TableCell align="number">€{total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={4}>Total</TableCell>
          <TableCell align="number">€2130</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
