import { IconButton } from "pannacotta";
import { Copy, Plus, Trash } from "../icons";

export function Example() {
  return (
    <>
      <IconButton label="Copy" icon={<Copy />} />
      <IconButton
        label="Add"
        icon={<Plus />}
        variant="secondary"
      />
      <IconButton
        label="Add first"
        icon={<Plus />}
        variant="primary"
        size="lg"
      />
      <IconButton
        label="Delete"
        icon={<Trash />}
        variant="danger"
        size="sm"
      />
      <IconButton
        label="Delete all"
        icon={<Trash />}
        disabled
      />
    </>
  );
}
