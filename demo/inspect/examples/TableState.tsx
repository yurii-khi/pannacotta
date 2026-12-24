import { useState } from "react";
import { Button, TableState } from "pannacotta";

export default function TableStateExample() {
  const [tries, setTries] = useState(0);

  return (
    <div className="grid justify-items-center">
      <TableState data-inspect="TableState" error>
        {tries ? `Still no answer after ${tries + 1} tries.` : "The repairs did not load."}
      </TableState>
      <Button size="sm" onClick={() => setTries(tries + 1)}>
        Try again
      </Button>
    </div>
  );
}
