import { NavItem, NavSection, ProgressBar } from "pannacotta";
import { All, Booked, Check, Wrench } from "../icons";
import type { Repair, Status } from "./repairs";

const stands = 4;

const views = [
  { status: undefined, label: "All repairs", icon: <All /> },
  { status: "Booked in", label: "Booked in", icon: <Booked /> },
  { status: "On the stand", label: "On the stand", icon: <Wrench /> },
  { status: "Ready", label: "Ready", icon: <Check /> },
] as const;

export function StatusNav({
  repairs,
  status,
  onStatusChange,
}: {
  repairs: Repair[];
  status: Status | undefined;
  onStatusChange: (status: Status | undefined) => void;
}) {
  const count = (wanted: Status | undefined) =>
    repairs.filter((repair) => !wanted || repair.status === wanted).length;
  const taken = count("On the stand");

  return (
    <div className="grid content-start gap-6">
      <nav aria-label="Repairs by status">
        <NavSection data-inspect="NavSection" label="Workshop">
          {views.map((view) => (
            <NavItem
              key={view.label}
              data-inspect="NavItem"
              icon={view.icon}
              count={count(view.status)}
              selected={view.status === status}
              onClick={() => onStatusChange(view.status)}
            >
              {view.label}
            </NavItem>
          ))}
        </NavSection>
      </nav>
      <div data-inspect="ProgressBar" className="mx-3">
        <ProgressBar
          segmented
          label="Stands in use"
          value={taken}
          max={stands}
          aria-valuetext={`${taken} of ${stands} stands`}
        />
      </div>
    </div>
  );
}
