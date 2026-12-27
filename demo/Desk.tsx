import { useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  Button,
  Card,
  Dialog,
  Drawer,
  EmptyState,
  IconButton,
  Popover,
  SearchField,
  toast,
  ToastProvider,
  Toolbar,
  Tooltip,
  Tree,
  TreeItem,
  WindowDots,
  WindowFrame,
} from "../src";
import { DeskInspector, inspectorTitle } from "./DeskInspector";
import {
  blankJob,
  copyJobs,
  matches,
  presses,
  seedJobs,
  sortJobs,
  sources,
  stages,
} from "./deskJobs";
import type { Job, Sort } from "./deskJobs";
import { DeskTable } from "./DeskTable";
import { Icon } from "./FeedbackSection";
import { useMedia } from "./useMedia";

const icons = {
  add: "M12 5v14M5 12h14",
  copy: "M8 8h11v11H8zM5 16V5h11",
  bin: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12",
  sources: "M4 5h16v14H4zM9 5v14",
  details: "M4 5h16v14H4zM15 5v14",
  light:
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v1M12 20v1M3 12h1M20 12h1M5.6 5.6l.7.7M17.7 17.7l.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7",
  dark: "M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z",
};

const shortcuts = [
  ["Next or previous job", "↑ ↓"],
  ["Extend the selection", "Shift ↑ ↓"],
  ["Move without selecting", "Ctrl or ⌘ ↑ ↓"],
  ["Add or remove a job", "Space"],
  ["Select every job", "Ctrl or ⌘ A"],
  ["Edit the details", "Enter"],
  ["Back to the list", "Escape"],
  ["Delete", "Delete"],
  ["Next pane", "F6"],
] as const;

const count = new Intl.NumberFormat("en-GB");

const firstField = '[data-pane="details"] :is(input, select)';

const paneStops = `:is([role="tree"], [role="grid"]) [tabindex="0"], ${firstField}`;

const focusRow = () =>
  ['tbody [tabindex="0"]', 'tbody [aria-selected="true"]', 'tbody [tabindex="-1"]']
    .map((row) => document.querySelector<HTMLElement>(row))
    .find(Boolean)
    ?.focus();

const reveal = (id: string) =>
  document.querySelector(`[data-job="${id}"]`)?.scrollIntoView?.({ block: "nearest" });

function focusNextPane(from: Element, step: number) {
  const panes = [...document.querySelectorAll<HTMLElement>("[data-pane]")].filter((pane) =>
    pane.querySelector(paneStops),
  );
  const index = panes.findIndex((pane) => pane.contains(from));
  const next = index < 0 ? 0 : (index + step + panes.length) % panes.length;
  panes[next]?.querySelector<HTMLElement>(paneStops)?.focus();
}

function toggleFullScreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}

function Sources({
  jobs,
  today,
  source,
  onSource,
}: {
  jobs: Job[];
  today: string;
  source: string;
  onSource: (source: string) => void;
}) {
  const item = (value: string, children?: ReactNode) => {
    const { label = "", holds } = sources[value] ?? {};
    return (
      <TreeItem
        key={value}
        value={value}
        label={label}
        count={jobs.filter((job) => holds?.(job, today)).length}
      >
        {children}
      </TreeItem>
    );
  };

  return (
    <Tree
      aria-label="Job lists"
      selected={source}
      onSelectedChange={onSource}
      defaultExpanded={["all", "week", "presses"]}
    >
      {item(
        "all",
        stages.map((stage) => item(`stage:${stage}`)),
      )}
      {item("week", [item("late"), item("today")])}
      {item(
        "presses",
        presses.map((press) => item(`press:${press}`)),
      )}
      {item("unassigned")}
    </Tree>
  );
}

function Shortcuts() {
  return (
    <Popover
      label="Keyboard shortcuts"
      placement="top-end"
      trigger={
        <Button size="sm" variant="ghost">
          Keyboard
        </Button>
      }
    >
      <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1.5">
        {shortcuts.map(([action, keys]) => (
          <div key={action} className="contents">
            <dt>{action}</dt>
            <dd className="text-end text-pc-fg-muted">{keys}</dd>
          </div>
        ))}
      </dl>
    </Popover>
  );
}

function DetailsPane(props: Pick<ComponentProps<typeof Card>, "children" | "onKeyDown">) {
  return (
    <Card
      {...props}
      role="region"
      aria-label="Details"
      data-pane="details"
      className="flex w-76 shrink-0 flex-col gap-3 overflow-y-auto"
    />
  );
}

const jobCount = (value: number) => `${count.format(value)} ${value === 1 ? "job" : "jobs"}`;

export type DeskProps = { initialTheme: "light" | "dark"; today: string };

export function Desk({ initialTheme, today }: DeskProps) {
  const [dark, setDark] = useState(initialTheme === "dark");
  const [jobs, setJobs] = useState(() => seedJobs(today));
  const [source, setSource] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "due", descending: false });
  const [selection, setSelection] = useState(["4189"]);
  const [picking, setPicking] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const [showDetails, setShowDetails] = useState(true);
  const deleted = useRef(false);
  const phone = !useMedia("(min-width: 48rem)", true);
  const twoLine = !useMedia("(min-width: 64rem)", true);
  const wide = useMedia("(min-width: 75rem)", true);

  if (wide && menuOpen) setMenuOpen(false);
  if (!phone && sheetOpen) setSheetOpen(false);
  if (!phone && picking) setPicking(false);

  const inList = (job: Job, list: string, text: string) =>
    Boolean(sources[list]?.holds(job, today)) && matches(job, text);
  const visible = sortJobs(
    jobs.filter((job) => inList(job, source, query)),
    sort,
  );
  const chosen = jobs.filter((job) => selection.includes(job.id));
  const title = sources[source]?.label;

  const show = (list: string, text: string) => {
    setSource(list);
    setQuery(text);
    setSelection((ids) =>
      ids.filter((id) => jobs.some((job) => job.id === id && inList(job, list, text))),
    );
  };

  const openDetails = () => {
    flushSync(() => (phone ? setSheetOpen(true) : setShowDetails(true)));
    const field = document.querySelector<HTMLInputElement>(firstField);
    if (!phone) field?.focus();
    return field;
  };

  const addJob = () => {
    const job = blankJob(jobs, today);
    flushSync(() => {
      setJobs([...jobs, job]);
      setSource("all");
      setQuery("");
      setPicking(false);
      setSelection([job.id]);
    });
    reveal(job.id);
    const field = openDetails();
    field?.focus();
    field?.select();
  };

  const duplicate = () => {
    const copies = copyJobs(jobs, chosen);
    const [first] = copies;
    if (!first) return;
    flushSync(() => {
      setJobs([...jobs, ...copies]);
      setSelection(copies.map((job) => job.id));
    });
    reveal(first.id);
    toast({ title: `${jobCount(copies.length)} duplicated`, severity: "success" });
  };

  const change = (next: Partial<Job>) =>
    setJobs((all) => all.map((job) => (selection.includes(job.id) ? { ...job, ...next } : job)));

  const askToDelete = (target?: string[]) => {
    if (!(target ?? chosen).length) return;
    if (target) setSelection(target);
    deleted.current = false;
    setConfirming(true);
  };

  const remove = () => {
    const last = visible.findLastIndex((job) => selection.includes(job.id));
    const rest = (job: Job) => !selection.includes(job.id);
    const neighbour = visible.slice(last + 1).find(rest) ?? visible.findLast(rest);
    deleted.current = true;
    setJobs(jobs.filter(rest));
    setSelection(neighbour && !phone ? [neighbour.id] : []);
    setPicking(false);
    setSheetOpen(false);
    setConfirming(false);
    toast({
      title:
        chosen.length === 1 ? `${chosen[0]?.name} deleted` : `${jobCount(chosen.length)} deleted`,
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () => {
          setJobs((all) => [...all, ...chosen]);
          if (!phone) setSelection(chosen.map((job) => job.id));
          focusRow();
        },
      },
    });
  };

  const settleFocus = () => {
    if (deleted.current) focusRow();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "F6") return;
    event.preventDefault();
    focusNextPane(event.target as Element, event.shiftKey ? -1 : 1);
  };

  const onDetailsKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && !event.defaultPrevented) focusRow();
  };

  const search = (
    <SearchField
      aria-label="Search jobs"
      placeholder="Search"
      value={query}
      onChange={(event) => show(source, event.target.value)}
      className="w-40"
    />
  );
  const tree = (
    <Sources
      jobs={jobs}
      today={today}
      source={source}
      onSource={(next) => {
        show(next, query);
        setMenuOpen(false);
      }}
    />
  );
  const inspector = <DeskInspector jobs={chosen} today={today} onChange={change} />;

  const sourcesToggle = (
    <IconButton
      label="Job lists"
      icon={<Icon d={icons.sources} />}
      aria-expanded={wide ? showSources : menuOpen}
      onClick={() => (wide ? setShowSources(!showSources) : setMenuOpen(true))}
    />
  );

  return (
    <main className={`${dark ? "dark" : ""} bg-pc-canvas text-pc-body text-pc-fg`}>
      <ToastProvider>
        <WindowFrame
          className="h-dvh rounded-none bg-transparent!"
          title={<h1>{title}</h1>}
          onKeyDown={onKeyDown}
          controls={
            <div className="flex items-center gap-3">
              <WindowDots
                className="hidden md:flex"
                zoom={{ label: "Full screen", onClick: toggleFullScreen }}
              />
              {sourcesToggle}
            </div>
          }
          actions={
            phone ? (
              <div className="flex items-center gap-1">
                <IconButton label="New job" icon={<Icon d={icons.add} />} onClick={addJob} />
                <Button
                  size="sm"
                  onClick={() => {
                    setPicking(!picking);
                    setSelection([]);
                  }}
                >
                  {picking ? "Done" : "Select"}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Toolbar aria-label="Jobs">
                  <Tooltip content="New job" describes={false}>
                    <IconButton label="New job" icon={<Icon d={icons.add} />} onClick={addJob} />
                  </Tooltip>
                  <Tooltip content="Duplicate" describes={false}>
                    <IconButton
                      label="Duplicate"
                      icon={<Icon d={icons.copy} />}
                      aria-disabled={!chosen.length}
                      onClick={duplicate}
                    />
                  </Tooltip>
                  <Tooltip content="Delete" describes={false}>
                    <IconButton
                      label="Delete"
                      icon={<Icon d={icons.bin} />}
                      aria-disabled={!chosen.length}
                      onClick={() => askToDelete()}
                    />
                  </Tooltip>
                </Toolbar>
                {search}
                <IconButton
                  label="Details"
                  icon={<Icon d={icons.details} />}
                  aria-expanded={showDetails}
                  onClick={() => setShowDetails(!showDetails)}
                />
              </div>
            )
          }
        >
          <div className="grid h-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-3">
            <div>{phone && search}</div>
            <div className="flex min-h-0 gap-4">
              {wide && showSources && (
                <nav
                  aria-label="Job lists"
                  data-pane="sources"
                  className="-m-1 w-52 shrink-0 overflow-y-auto p-1"
                >
                  {tree}
                </nav>
              )}
              <div
                data-pane="jobs"
                className="@container min-w-0 flex-1 [--pc-table-max-height:100%] *:h-full [&>div>div]:h-full"
              >
                <DeskTable
                  label={title ?? ""}
                  jobs={visible}
                  today={today}
                  sort={sort}
                  onSort={setSort}
                  selection={selection}
                  onSelect={setSelection}
                  onOpen={openDetails}
                  onDelete={askToDelete}
                  onClear={() => show("all", "")}
                  twoLine={twoLine}
                  phone={phone}
                  picking={picking}
                />
              </div>
              {!phone && showDetails && (
                <DetailsPane onKeyDown={onDetailsKeyDown}>
                  {chosen.length ? (
                    <>
                      <h2 className="text-pc-title">{inspectorTitle(chosen)}</h2>
                      {inspector}
                    </>
                  ) : (
                    <EmptyState>Select a job to see and edit its details.</EmptyState>
                  )}
                </DetailsPane>
              )}
            </div>
            <div className="flex min-h-7 items-center gap-3 text-pc-label text-pc-fg-muted">
              <p role="status">{jobCount(visible.length)}</p>
              {chosen.length > 0 && !phone && <p>{count.format(chosen.length)} selected</p>}
              <div className="ms-auto flex items-center gap-1">
                {picking ? (
                  <>
                    <Button size="sm" disabled={!chosen.length} onClick={openDetails}>
                      Edit {chosen.length || ""}
                    </Button>
                    <Button size="sm" disabled={!chosen.length} onClick={() => askToDelete()}>
                      Delete {chosen.length || ""}
                    </Button>
                  </>
                ) : (
                  <>
                    {!phone && <Shortcuts />}
                    <IconButton
                      size="sm"
                      label={dark ? "Use light theme" : "Use dark theme"}
                      icon={<Icon d={dark ? icons.light : icons.dark} />}
                      onClick={() => setDark(!dark)}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </WindowFrame>

        <Drawer
          open={menuOpen}
          onOpenChange={setMenuOpen}
          title="Job lists"
          closeLabel="Close job lists"
        >
          {!wide && tree}
        </Drawer>

        <Drawer
          side="end"
          className="w-full max-w-none rounded-none"
          data-pane={phone ? "details" : undefined}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          onClose={settleFocus}
          title={inspectorTitle(chosen)}
          closeLabel="Close details"
        >
          {phone && inspector}
          <Button onClick={() => askToDelete()}>Delete {chosen.length > 1 ? "jobs" : "job"}</Button>
        </Drawer>

        <Dialog
          open={confirming}
          onOpenChange={setConfirming}
          onClose={settleFocus}
          title={`Delete ${chosen.length === 1 ? "this job" : jobCount(chosen.length)}?`}
          description={chosen.map((job) => job.name).join(", ")}
        >
          <div className="flex justify-end gap-2">
            <Button onClick={() => setConfirming(false)}>Cancel</Button>
            <Button variant="danger" onClick={remove}>
              Delete
            </Button>
          </div>
        </Dialog>
      </ToastProvider>
    </main>
  );
}
