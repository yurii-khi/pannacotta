import {
  Button,
  IconButton,
  SearchField,
  Toolbar,
} from "pannacotta";
import { Copy, Plus, Trash } from "../icons";

export function Example() {
  return (
    <Toolbar surface aria-label="Books">
      <IconButton label="Add" icon={<Plus />} />
      <IconButton label="Copy" icon={<Copy />} />
      <IconButton label="Delete" icon={<Trash />} disabled />
      <SearchField aria-label="Search titles" />
      <Button variant="primary">Export</Button>
    </Toolbar>
  );
}
