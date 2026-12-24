import type { ReactNode } from "react";
import { SearchField, Segment, SegmentedControl } from "pannacotta";
import { Moon, Sun } from "./icons";
import { useWide } from "./useWide";

export type Theme = "light" | "dark";
export type Direction = "ltr" | "rtl";

type Option<Value> = { value: Value; label: string; short: ReactNode };

const themes: Option<Theme>[] = [
  { value: "light", label: "Light", short: <Sun /> },
  { value: "dark", label: "Dark", short: <Moon /> },
];

const directions: Option<Direction>[] = [
  { value: "ltr", label: "Left to right", short: "LTR" },
  { value: "rtl", label: "Right to left", short: "RTL" },
];

function Choice<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const wide = useWide();

  return (
    <SegmentedControl aria-label={label} className={wide ? "" : "text-pc-label"}>
      {options.map((option) =>
        wide ? (
          <Segment
            key={option.value}
            selected={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Segment>
        ) : (
          <Segment
            key={option.value}
            aria-label={option.label}
            selected={option.value === value}
            onClick={() => onChange(option.value)}
            className="[--pc-px:0.75em]"
          >
            <span className="flex h-[1lh] items-center *:size-4">{option.short}</span>
          </Segment>
        ),
      )}
    </SegmentedControl>
  );
}

type TopBarProps = {
  query: string;
  onQueryChange: (query: string) => void;
  found: string;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  direction: Direction;
  onDirectionChange: (direction: Direction) => void;
};

export function TopBar(props: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 pt-3 before:absolute before:inset-x-0 before:top-0 before:h-3 before:bg-pc-canvas">
      <div className="flex items-center gap-2 rounded-pc-lg pc-glass p-2 md:gap-4">
        <a
          href="#top"
          className="hidden rounded-pc-sm px-2 py-1 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary lg:block"
        >
          pannacotta
        </a>
        <div role="search" className="min-w-0 flex-1 md:max-w-80">
          <SearchField
            aria-label="Filter components"
            placeholder="Filter"
            clearLabel="Clear filter"
            value={props.query}
            onChange={(event) => props.onQueryChange(event.target.value)}
          />
        </div>
        <p role="status" className="hidden flex-1 text-pc-fg-muted md:block">
          <bdi>{props.found}</bdi>
        </p>
        <Choice label="Theme" options={themes} value={props.theme} onChange={props.onThemeChange} />
        <Choice
          label="Direction"
          options={directions}
          value={props.direction}
          onChange={props.onDirectionChange}
        />
      </div>
    </header>
  );
}
