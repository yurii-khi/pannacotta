import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeletonRows,
} from "pannacotta";

export default function TableExtrasExample() {
  return (
    <Table aria-busy="true" density="compact">
      <TableCaption>Invoice</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Part</TableHead>
          <TableHead align="number">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody data-inspect="TableSkeletonRows">
        <TableSkeletonRows rows={2} columns={2} />
      </TableBody>
      <TableFooter data-inspect="TableFooter">
        <TableRow>
          <TableCell>Total so far</TableCell>
          <TableCell align="number">€ 64.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
