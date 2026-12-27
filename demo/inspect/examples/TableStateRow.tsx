import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
  TableStateRow,
} from "pannacotta";

export default function TableStateRowExample() {
  return (
    <Table>
      <TableCaption>Parts to order</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Part</TableHead>
          <TableHead align="number">Count</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableStateRow data-inspect="TableStateRow" colSpan={2}>
          Nothing to order
        </TableStateRow>
      </TableBody>
    </Table>
  );
}
