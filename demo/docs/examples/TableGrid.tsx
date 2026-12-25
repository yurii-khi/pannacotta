import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowCheckbox } from "pannacotta";

const files = [
  { name: "Contract.pdf", size: "212 KB" },
  { name: "Invoice.pdf", size: "48 KB" },
  { name: "Sketch.png", size: "1.4 MB" },
];

export function Example() {
  const [selected, setSelected] = useState(["Invoice.pdf"]);

  return (
    <Table role="grid" aria-label="Files" selected={selected} onSelectedChange={setSelected}>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">
            <span className="sr-only">Select</span>
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead align="number">Size</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map(({ name, size }) => (
          <TableRow key={name} value={name} aria-label={name}>
            <TableCell>
              <TableRowCheckbox aria-label={`Select ${name}`} />
            </TableCell>
            <TableCell>{name}</TableCell>
            <TableCell align="number">{size}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
