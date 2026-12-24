import { useState } from "react";
import {
  Button,
  Segment,
  SegmentedControl,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableSelectionBar,
  TableSkeletonRows,
  TableState,
  TableStateRow,
} from "pannacotta";

const states = ["Loading", "Empty", "Error", "Picked"];

export function Example() {
  const [state, setState] = useState("Empty");
  const loading = state === "Loading";

  return (
    <div className="grid gap-3">
      <SegmentedControl aria-label="Table state" className="justify-self-start">
        {states.map((name) => (
          <Segment key={name} selected={name === state} onClick={() => setState(name)}>
            {name}
          </Segment>
        ))}
      </SegmentedControl>
      <TableSelectionBar
        actions={
          state === "Picked" && (
            <Button size="sm" variant="ghost">
              Select all 214
            </Button>
          )
        }
      >
        {state === "Picked" && "All 20 parcels on this page are selected."}
      </TableSelectionBar>
      <Table aria-label="Parcels" aria-busy={loading}>
        <TableHeader>
          <TableRow>
            <TableHead>Parcel</TableHead>
            <TableHead align="number">Weight</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && <TableSkeletonRows rows={2} columns={2} />}
          {state === "Empty" && <TableStateRow colSpan={2}>No parcels today.</TableStateRow>}
        </TableBody>
      </Table>
      <TableState error>{state === "Error" && "Parcels could not be loaded."}</TableState>
    </div>
  );
}
