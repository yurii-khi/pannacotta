import { useState } from "react";
import {
  Avatar,
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
} from "pannacotta";
import type { BadgeTone } from "pannacotta";
import type { Ref } from "react";
import { dueLabel, initials } from "./repairs";
import type { Repair, Status } from "./repairs";

const tones: Record<Status, BadgeTone | undefined> = {
  "Booked in": undefined,
  "On the stand": "info",
  Ready: "success",
};

export function RepairTable({
  repairs,
  chosen,
  onChosenChange,
  selectAllRef,
}: {
  repairs: Repair[];
  chosen: number[];
  onChosenChange: (ids: number[]) => void;
  selectAllRef: Ref<HTMLInputElement>;
}) {
  const [latestFirst, setLatestFirst] = useState(false);
  const rows = repairs.toSorted((a, b) => a.due.localeCompare(b.due) * (latestFirst ? -1 : 1));
  const picked = rows.filter((row) => chosen.includes(row.id)).length;

  const toggle = (id: number) =>
    onChosenChange(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);

  return (
    <Table data-inspect="Table" className="min-w-[36rem]">
      <TableCaption data-inspect="TableCaption" className="sr-only">
        Repairs
      </TableCaption>
      <TableHeader data-inspect="TableHeader">
        <TableRow>
          <TableHead className="w-10">
            <Checkbox
              ref={selectAllRef}
              data-inspect="Checkbox/all"
              aria-label="Select all repairs"
              checked={rows.length > 0 && picked === rows.length}
              indeterminate={picked > 0 && picked < rows.length}
              onChange={() => onChosenChange(picked ? [] : rows.map((row) => row.id))}
            />
          </TableHead>
          <TableHead data-inspect="TableHead">Bike</TableHead>
          <TableHead>Job</TableHead>
          <TableHead
            data-inspect="TableHead/due"
            aria-sort={latestFirst ? "descending" : "ascending"}
          >
            <TableSortButton
              data-inspect="TableSortButton"
              onClick={() => setLatestFirst(!latestFirst)}
            >
              Due
            </TableSortButton>
          </TableHead>
          <TableHead>Mechanic</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody data-inspect="TableBody">
        {rows.map((row) => (
          <TableRow key={row.id} data-inspect="TableRow" selected={chosen.includes(row.id)}>
            <TableCell>
              <Checkbox
                data-inspect="Checkbox/row"
                aria-label={`Select ${row.bike}`}
                checked={chosen.includes(row.id)}
                onChange={() => toggle(row.id)}
              />
            </TableCell>
            <TableHead scope="row" data-inspect="TableHead/row">
              {row.bike}
            </TableHead>
            <TableCell data-inspect="TableCell">{row.job}</TableCell>
            <TableCell data-inspect="TableCell/due">{dueLabel(row.due)}</TableCell>
            <TableCell>
              <Avatar
                data-inspect="Avatar"
                className="-my-1.5 size-7"
                initials={initials(row.mechanic)}
                label={row.mechanic}
              />
            </TableCell>
            <TableCell>
              <Badge data-inspect="Badge" tone={tones[row.status]}>
                {row.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
