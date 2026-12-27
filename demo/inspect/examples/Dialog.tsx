import { useState } from "react";
import { Button, Dialog } from "pannacotta";

export default function DialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Cancel repair
      </Button>
      <Dialog
        data-inspect="Dialog"
        open={open}
        onOpenChange={setOpen}
        title="Cancel this repair?"
        description="The customer gets a message and the stand is free again."
        closeLabel="Close"
      >
        <div className="flex justify-end gap-2">
          <Button onClick={() => setOpen(false)}>Keep it</Button>
          <Button variant="danger" onClick={() => setOpen(false)}>
            Cancel repair
          </Button>
        </div>
      </Dialog>
    </>
  );
}
