import { useState } from "react";
import { Button, Dialog } from "pannacotta";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Delete recipe
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this recipe?"
        description="Anyone who saved it loses it too."
        closeLabel="Close"
      >
        <div className="flex justify-end gap-2">
          <Button onClick={() => setOpen(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            onClick={() => setOpen(false)}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </>
  );
}
