import { StatCard } from "pannacotta";
import { daysFromToday } from "./repairs";
import type { Repair } from "./repairs";

export function Totals({ repairs }: { repairs: Repair[] }) {
  const open = repairs.filter((repair) => repair.status !== "Ready");
  const late = open.filter((repair) => daysFromToday(repair.due) < 0).length;
  const due = open.filter((repair) => daysFromToday(repair.due) <= 0).length;

  return (
    <div className="grid gap-3 @xs:grid-cols-2">
      <StatCard
        data-inspect="StatCard/due"
        label="Due now"
        value={due}
        trend={late > 0 && `${late} late`}
        tone="danger"
      />
      <StatCard
        data-inspect="StatCard/ready"
        label="Ready to collect"
        value={repairs.length - open.length}
      />
    </div>
  );
}
