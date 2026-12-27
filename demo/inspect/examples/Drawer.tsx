import { useState } from "react";
import { Button, Drawer, NavItem } from "pannacotta";

export default function DrawerExample() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open menu</Button>
      <Drawer
        data-inspect="Drawer"
        open={open}
        onOpenChange={setOpen}
        title="Workshop"
        closeLabel="Close menu"
      >
        <ul>
          <NavItem selected onClick={close}>
            Repairs
          </NavItem>
          <NavItem onClick={close}>Parts</NavItem>
          <NavItem onClick={close}>Customers</NavItem>
        </ul>
      </Drawer>
    </>
  );
}
