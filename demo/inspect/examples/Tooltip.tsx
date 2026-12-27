import { Button, Tooltip } from "pannacotta";

export default function TooltipExample() {
  return (
    <Tooltip data-inspect="Tooltip" content="Prints on the workshop printer">
      <Button>Print ticket</Button>
    </Tooltip>
  );
}
