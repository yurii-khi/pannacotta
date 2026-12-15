import { useState } from "react";
import { Segment, SegmentedControl } from "../src";
import { Section } from "./Section";

const views = ["List", "Grid", "Map"] as const;
const periods = ["Week", "Month", "Year"] as const;

export function DialogSection() {
  const [view, setView] = useState<(typeof views)[number]>("List");

  return (
    <Section title="Segmented control">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="View">
          {views.map((name) => (
            <Segment key={name} selected={view === name} onClick={() => setView(name)}>
              {name}
            </Segment>
          ))}
        </SegmentedControl>
        <SegmentedControl aria-label="Period">
          {periods.map((name) => (
            <Segment key={name} href={`#period-${name.toLowerCase()}`} selected={name === "Month"}>
              {name}
            </Segment>
          ))}
        </SegmentedControl>
      </div>
    </Section>
  );
}
