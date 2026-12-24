import { Card } from "pannacotta";

export function Example() {
  return (
    <>
      <Card>A solid pane.</Card>
      <Card glass className="[--pc-card-padding:0.5rem]">
        <p className="pc-nested bg-pc-inset p-3">
          Frosted, with a well that follows the curve of its
          card.
        </p>
      </Card>
    </>
  );
}
