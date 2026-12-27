import { Button, Checkbox, Popover } from "pannacotta";

export default function PopoverExample() {
  return (
    <Popover data-inspect="Popover" label="Columns" trigger={<Button>Columns</Button>}>
      <div className="grid gap-2">
        <Checkbox defaultChecked>Job</Checkbox>
        <Checkbox defaultChecked>Mechanic</Checkbox>
      </div>
    </Popover>
  );
}
