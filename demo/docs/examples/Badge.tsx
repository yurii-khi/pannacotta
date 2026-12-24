import { Badge } from "pannacotta";

export function Example() {
  return (
    <>
      <Badge>12</Badge>
      <Badge tone="info">New</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Due</Badge>
      <Badge tone="danger">Overdue</Badge>
    </>
  );
}
