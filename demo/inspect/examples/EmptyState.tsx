import { EmptyState } from "pannacotta";
import { Wrench } from "../icons";

export default function EmptyStateExample() {
  return (
    <EmptyState data-inspect="EmptyState/example" icon={<Wrench />}>
      No repairs booked in
    </EmptyState>
  );
}
