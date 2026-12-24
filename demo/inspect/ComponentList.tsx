import { useState } from "react";
import { EmptyState, NavItem, NavSection, SearchField } from "pannacotta";
import { families } from "./catalogue";
import type { ComponentName } from "./catalogue";

export function ComponentList({
  current,
  onPoint,
}: {
  current: ComponentName;
  onPoint: (name: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const groups = Object.entries(families)
    .map(([family, entries]) => ({
      family,
      names: Object.entries(entries)
        .filter(([name, { says }]) => `${family} ${name} ${says}`.toLowerCase().includes(wanted))
        .map(([name]) => name),
    }))
    .filter(({ names }) => names.length > 0);
  const count = groups.reduce((sum, { names }) => sum + names.length, 0);

  return (
    <div className="grid gap-4">
      <SearchField
        aria-label="Filter components"
        placeholder="Filter by name or purpose"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div role="status">
        <p className="sr-only">{count === 1 ? "1 component" : `${count} components`}</p>
        {count === 0 && <EmptyState>No component matches</EmptyState>}
      </div>
      <nav aria-label="All components" className="columns-2 gap-3">
        {groups.map(({ family, names }) => (
          <NavSection key={family} label={family} className="mb-4 break-inside-avoid">
            {names.map((name) => (
              <NavItem
                key={name}
                href={`#${name}`}
                selected={name === current}
                className="ps-3! pe-1!"
                onPointerEnter={() => onPoint(name)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(name)}
                onBlur={() => onPoint(null)}
              >
                {name}
              </NavItem>
            ))}
          </NavSection>
        ))}
      </nav>
    </div>
  );
}
