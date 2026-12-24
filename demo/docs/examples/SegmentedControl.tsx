import { useState } from "react";
import { Segment, SegmentedControl } from "pannacotta";

export function Example() {
  const [view, setView] = useState("List");

  return (
    <SegmentedControl aria-label="View">
      {["List", "Grid", "Map"].map((name) => (
        <Segment
          key={name}
          selected={name === view}
          onClick={() => setView(name)}
        >
          {name}
        </Segment>
      ))}
      <Segment disabled>Globe</Segment>
    </SegmentedControl>
  );
}
