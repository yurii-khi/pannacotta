import { Button, IconButton, Tooltip } from "pannacotta";
import { Copy } from "../icons";

export function Example() {
  return (
    <>
      <Tooltip content="Goes to the client">
        <Button>Send</Button>
      </Tooltip>
      <Tooltip content="Copy link" describes={false}>
        <IconButton label="Copy link" icon={<Copy />} />
      </Tooltip>
    </>
  );
}
