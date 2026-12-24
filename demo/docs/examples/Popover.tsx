import { Button, Checkbox, Popover } from "pannacotta";

export function Example() {
  return (
    <Popover
      label="Filter orders"
      trigger={<Button>Filter</Button>}
    >
      <Checkbox defaultChecked>Only mine</Checkbox>
    </Popover>
  );
}
