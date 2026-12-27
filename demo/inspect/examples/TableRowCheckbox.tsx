import { useState } from "react";
import { Table, TableBody, TableCell, TableRow, TableRowCheckbox } from "pannacotta";

const parts = ["Brake pads", "Inner tube", "Chain"];

export default function TableRowCheckboxExample() {
  const [selected, setSelected] = useState(["Inner tube"]);

  return (
    <Table role="grid" aria-label="Parts" selected={selected} onSelectedChange={setSelected}>
      <TableBody>
        {parts.map((part) => (
          <TableRow key={part} value={part} aria-label={part}>
            <TableCell className="w-10">
              <TableRowCheckbox data-inspect="TableRowCheckbox" aria-label={`Select ${part}`} />
            </TableCell>
            <TableCell>{part}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
