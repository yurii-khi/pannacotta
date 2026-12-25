import { Button } from "pannacotta";
import { ArrowRight, Plus } from "../icons";

export function Example() {
  return (
    <>
      <div>
        <Button variant="primary">Save</Button>
        <Button>Cancel</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="danger">Delete</Button>
      </div>
      <div>
        <Button size="sm">Small</Button>
        <Button iconStart={<Plus />}>Add</Button>
        <Button size="lg" iconEnd={<ArrowRight />}>
          Next
        </Button>
      </div>
      <div>
        <Button loading>Saving</Button>
        <Button disabled>Disabled</Button>
        <Button href="#iconbutton">A link</Button>
      </div>
    </>
  );
}
