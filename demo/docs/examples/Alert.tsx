import { useState } from "react";
import { Alert, Button } from "pannacotta";

export function Example() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(true);
  const publish = (
    <Button size="sm" onClick={() => setReady(true)}>
      Publish
    </Button>
  );

  return (
    <>
      <Alert tone="danger" toneLabel="Error" role={undefined}>
        Enter a price above zero.
      </Alert>
      <Alert
        band
        tone={ready ? "success" : "warning"}
        action={!ready && publish}
      >
        {ready
          ? "Your listing is live."
          : "Your listing is a draft."}
      </Alert>
      {open && (
        <Alert
          band
          dismiss={{
            label: "Dismiss",
            onClick: () => setOpen(false),
          }}
        >
          The shop is closed on Sunday.
        </Alert>
      )}
    </>
  );
}
