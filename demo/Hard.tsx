import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, Popover, Segment, SegmentedControl, Spinner, Tree, TreeItem } from "../src";
import { Icon } from "./FeedbackSection";
import { Readout } from "./Readout";
import { archive, countOf, findSeries, recordsOf } from "./records";
import type { Series } from "./records";
import { RecordTable } from "./RecordTable";

const icons = {
  folder: "M3 7h7l2 2h9v10H3z",
  volume: "M6 3h12v18H6zM9 3v18M12 8h3",
  chevron: "M6 9l6 6 6-6",
  retry: "M4 4v5h5M4.6 9a8 8 0 1 1-.4 5",
};

type Direction = "ltr" | "rtl";
type Theme = "light" | "dark";
type Load = "loading" | "failed" | "ready";

const seriesDelayMs = 700;
const recordsDelayMs = 450;

const waitingId = (id: string) => `${id}-waiting`;

function usePageSettings(direction: Direction, theme: Theme) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dir = direction;
    root.style.colorScheme = theme;
    root.classList.toggle("dark", theme === "dark");
    return () => {
      root.removeAttribute("dir");
      root.style.colorScheme = "";
      root.classList.remove("dark");
    };
  }, [direction, theme]);
}

function useSeriesLoads(ready: string[]) {
  const [loads, setLoads] = useState<Record<string, Load>>(() =>
    Object.fromEntries(ready.map((id) => [id, "ready"])),
  );
  const [message, setMessage] = useState("");
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const load = (series: Series) => {
    const before = loads[series.id];
    if (before === "loading" || before === "ready") return;
    const outcome = series.failsOnce && before !== "failed" ? "failed" : "ready";
    setLoads((current) => ({ ...current, [series.id]: "loading" }));
    setMessage(`Loading ${series.label}`);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      const placeholder = document.getElementById(waitingId(series.id));
      const hadFocus = placeholder !== null && placeholder === document.activeElement;
      flushSync(() => {
        setLoads((current) => ({ ...current, [series.id]: outcome }));
        setMessage(
          outcome === "failed"
            ? `${series.label} could not be loaded`
            : `${series.label} loaded, ${series.branches?.length} series`,
        );
      });
      const [first] = series.branches ?? [];
      if (hadFocus && outcome === "ready" && first) document.getElementById(first.id)?.focus();
    }, seriesDelayMs);
    timers.current.add(timer);
  };

  return { loads, load, message };
}

function SeriesItem({ series, loads }: { series: Series; loads: Record<string, Load> }) {
  const load = loads[series.id];
  const failed = load === "failed";
  return (
    <TreeItem
      id={series.id}
      value={series.id}
      label={series.label}
      count={countOf(series)}
      icon={<Icon d={series.branches ? icons.folder : icons.volume} />}
      aria-busy={load === "loading" || undefined}
    >
      {series.branches &&
        (load === "ready" ? (
          series.branches.map((branch) => (
            <SeriesItem key={branch.id} series={branch} loads={loads} />
          ))
        ) : (
          <TreeItem
            id={waitingId(series.id)}
            value={waitingId(series.id)}
            label={failed ? "Not loaded, try again" : "Loading"}
            icon={failed ? <Icon d={icons.retry} /> : <Spinner className="size-4" />}
            aria-disabled={!failed || undefined}
            className={failed ? "" : "opacity-80"}
          />
        ))}
    </TreeItem>
  );
}

function useRecords(series: Series) {
  const [arrived, setArrived] = useState<string | null>(null);
  const records = useMemo(() => recordsOf(series), [series]);
  useEffect(() => {
    const timer = setTimeout(() => setArrived(series.id), recordsDelayMs);
    return () => clearTimeout(timer);
  }, [series]);
  return { records, busy: arrived !== series.id };
}

function KeyList({ direction }: { direction: Direction }) {
  const [forward, back] = direction === "rtl" ? ["←", "→"] : ["→", "←"];
  const groups = [
    [
      "Series",
      [
        [`${forward} ${back}`, "Open, close or step"],
        ["Enter", "Show the records"],
        ["A–Z", "Jump to a name"],
      ],
    ],
    [
      "Records",
      [
        ["↑ ↓", "Move by row"],
        [`${forward} ${back}`, "Go into a row and back"],
        ["Space", "Select or unselect"],
        ["Shift ↑ ↓", "Extend the selection"],
        ["Ctrl A", "Select the page"],
        ["Esc", "Clear the selection"],
        ["Enter", "Show the details"],
        ["Page Up Down", "Turn the page"],
      ],
    ],
  ] as const;

  return (
    <div className="grid gap-3">
      {groups.map(([title, keys]) => (
        <section key={title} aria-label={`${title} keys`} className="grid gap-1">
          <h3 className="font-medium">{title}</h3>
          <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-0.5">
            {keys.map(([key, does]) => (
              <div key={does} className="contents">
                <dt dir="ltr" className="rtl:text-right">
                  {key}
                </dt>
                <dd className="text-pc-fg-muted">{does}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

const roomForKeys = {
  hidden: "[@media(min-width:48rem)_and_(min-height:50rem)]:hidden",
  shown: "hidden [@media(min-width:48rem)_and_(min-height:50rem)]:block",
};

const openAtStart = ["commission", "correspondence"];

export function Hard({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const [direction, setDirection] = useState<Direction>("ltr");
  const [seriesId, setSeriesId] = useState("received");
  const [expanded, setExpanded] = useState(openAtStart);
  const [seriesShown, setSeriesShown] = useState(false);
  const [requested, setRequested] = useState<Set<string>>(new Set());
  const { loads, load, message } = useSeriesLoads(openAtStart);
  const seriesToggle = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const paneId = useId();
  usePageSettings(direction, theme);

  const series = findSeries(seriesId) ?? (archive[0] as Series);
  const { records, busy } = useRecords(series);

  const choose = (value: string) => {
    if (findSeries(value)) {
      setSeriesId(value);
      if (!seriesShown) return;
      seriesToggle.current?.focus();
      setSeriesShown(false);
      return;
    }
    const waiting = archive.find(({ id }) => waitingId(id) === value);
    if (waiting) load(waiting);
  };

  const expand = (next: string[]) => {
    const opened = next.find((id) => !expanded.includes(id));
    const branch = opened && findSeries(opened);
    if (branch) load(branch);
    setExpanded(next);
  };

  return (
    <div className="grid h-dvh min-h-[36rem] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] bg-pc-canvas text-pc-body text-pc-fg">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-3 pb-2 md:px-6">
        <h1 className="me-auto text-pc-title max-md:w-[calc(100%-5rem)]">
          Saltmere Harbour Archive
        </h1>
        <Popover
          label="Keyboard"
          placement="bottom-end"
          panelClassName="w-80 max-w-[calc(100vw-1rem)]"
          trigger={
            <Button size="sm" className={roomForKeys.hidden}>
              Keys
            </Button>
          }
        >
          <KeyList direction={direction} />
        </Popover>
        <Button
          ref={seriesToggle}
          size="sm"
          className="me-auto md:hidden"
          aria-expanded={seriesShown}
          aria-controls={paneId}
          iconEnd={<Icon d={icons.chevron} />}
          onClick={() => setSeriesShown(!seriesShown)}
        >
          Series
        </Button>
        <SegmentedControl aria-label="Reading direction" className="text-pc-label">
          <Segment selected={direction === "ltr"} onClick={() => setDirection("ltr")}>
            LTR
          </Segment>
          <Segment selected={direction === "rtl"} onClick={() => setDirection("rtl")}>
            RTL
          </Segment>
        </SegmentedControl>
        <SegmentedControl aria-label="Theme" className="text-pc-label">
          <Segment selected={theme === "light"} onClick={() => setTheme("light")}>
            Light
          </Segment>
          <Segment selected={theme === "dark"} onClick={() => setTheme("dark")}>
            Dark
          </Segment>
        </SegmentedControl>
      </header>

      <main className="grid min-h-0 grid-cols-1 gap-x-6 px-4 pb-3 md:grid-cols-[17rem_minmax(0,1fr)] md:px-6 md:pb-4">
        <section
          id={paneId}
          aria-label="Series"
          className={`${seriesShown ? "" : "max-md:hidden"} grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-4 pt-1`}
        >
          <Tree
            className="-mx-2 content-start overflow-auto px-2 py-1"
            aria-label="Series"
            selected={seriesId}
            onSelectedChange={choose}
            expanded={expanded}
            onExpandedChange={expand}
          >
            {archive.map((branch) => (
              <SeriesItem key={branch.id} series={branch} loads={loads} />
            ))}
          </Tree>
          <p role="status" className="sr-only">
            {message}
          </p>
          <div className={`${roomForKeys.shown} border-t border-pc-fg/10 pt-3 text-pc-label`}>
            <KeyList direction={direction} />
          </div>
        </section>

        <section
          aria-labelledby={headingId}
          className={`${seriesShown ? "max-md:hidden" : ""} grid min-h-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 max-md:grid-cols-1 max-md:grid-rows-[auto_auto_minmax(0,1fr)_auto]`}
        >
          <div className="flex min-h-11 flex-wrap content-center items-baseline gap-x-3">
            <h2 id={headingId} className="text-pc-title">
              {series.label}
            </h2>
            <p role="status" className="text-pc-fg-muted">
              <bdi>{busy ? "Loading records" : `${records.length} records in ${series.code}`}</bdi>
            </p>
          </div>
          <RecordTable
            key={series.id}
            records={records}
            busy={busy}
            labelledBy={headingId}
            requested={requested}
            onRequestedChange={setRequested}
          />
        </section>
      </main>

      <Readout />
    </div>
  );
}
