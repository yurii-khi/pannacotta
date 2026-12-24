import { useState } from "react";
import { Button, Drawer, TextField } from "pannacotta";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Edit delivery
      </Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        side="end"
        title="Delivery"
        closeLabel="Close"
        footer={
          <Button
            variant="primary"
            onClick={() => setOpen(false)}
          >
            Done
          </Button>
        }
      >
        <TextField label="Street" />
        <TextField label="Town" />
      </Drawer>
    </>
  );
}
