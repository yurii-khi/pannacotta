import { IconButton, Toolbar } from "pannacotta";
import { Folder, Plus, Print } from "../icons";

export default function ToolbarExample() {
  return (
    <Toolbar data-inspect="Toolbar" surface aria-label="Ticket">
      <IconButton label="Add" icon={<Plus />} />
      <IconButton label="Print" icon={<Print />} />
      <IconButton label="File away" icon={<Folder />} />
    </Toolbar>
  );
}
