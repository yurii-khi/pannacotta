import { useState } from "react";
import { Alert, Button } from "pannacotta";

export default function AlertExample() {
  const [ordered, setOrdered] = useState(false);

  return (
    <Alert
      data-inspect="Alert"
      band
      tone={ordered ? "success" : "warning"}
      toneLabel={ordered ? "Done" : "Warning"}
      action={
        <Button size="sm" onClick={() => setOrdered(!ordered)}>
          {ordered ? "Undo" : "Order"}
        </Button>
      }
    >
      {ordered ? "The parts come tomorrow." : "The parts order closes at noon."}
    </Alert>
  );
}
