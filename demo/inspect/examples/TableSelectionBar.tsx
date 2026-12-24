import { useState } from "react";
import { Button, TableSelectionBar } from "pannacotta";

export default function TableSelectionBarExample() {
  const [all, setAll] = useState(false);

  return (
    <TableSelectionBar data-inspect="TableSelectionBar">
      <span className="me-auto">{all ? "All 48 selected" : "10 on this page selected"}</span>
      <Button size="sm" onClick={() => setAll(!all)}>
        {all ? "Only this page" : "Select all 48"}
      </Button>
    </TableSelectionBar>
  );
}
