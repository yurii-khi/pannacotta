import { useRef, useState } from "react";
import {
  Avatar,
  Button,
  EmptyState,
  IconButton,
  SearchField,
  Segment,
  SegmentedControl,
  TableSelectionBar,
  toast,
  Tooltip,
  WindowDots,
  WindowFrame,
} from "pannacotta";
import { Plus, Sidebar } from "../icons";
import { NewRepair } from "./NewRepair";
import { firstRepairs, initials, me } from "./repairs";
import type { Repair, Status } from "./repairs";
import { RepairTable } from "./RepairTable";
import { StatusNav } from "./StatusNav";
import { Totals } from "./Totals";

export function Workshop({ roomy }: { roomy: boolean }) {
  const [repairs, setRepairs] = useState(firstRepairs);
  const [status, setStatus] = useState<Status>();
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [chosen, setChosen] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);
  const [sidebar, setSidebar] = useState<boolean>();
  const addButton = useRef<HTMLButtonElement>(null);
  const selectAll = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const sidebarShown = sidebar ?? roomy;
  const shown = repairs.filter(
    (repair) =>
      (!status || repair.status === status) &&
      (!onlyMine || repair.mechanic === me) &&
      `${repair.bike} ${repair.job}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const picked = shown.filter((repair) => chosen.includes(repair.id));

  const closeForm = () => {
    setAdding(false);
    addButton.current?.focus();
  };

  const add = (repair: Omit<Repair, "id">) => {
    setRepairs([...repairs, { ...repair, id: Math.max(0, ...repairs.map(({ id }) => id)) + 1 }]);
    closeForm();
    toast({ title: "Repair saved", description: repair.bike, severity: "success" });
  };

  const collect = () => {
    (picked.length < shown.length ? selectAll : search).current?.focus();
    setRepairs(repairs.filter((repair) => !picked.includes(repair)));
    setChosen([]);
    toast({
      title: picked.length === 1 ? "1 bike collected" : `${picked.length} bikes collected`,
      severity: "success",
      action: {
        label: "Undo",
        onClick: () => setRepairs((current) => [...current, ...picked]),
      },
    });
  };

  const showAll = () => {
    setQuery("");
    setStatus(undefined);
    setOnlyMine(false);
    search.current?.focus();
  };

  return (
    <WindowFrame
      data-inspect="WindowFrame"
      title="Repairs"
      controls={
        <div className="flex items-center gap-2">
          <WindowDots data-inspect="WindowDots" />
          <Tooltip content={sidebarShown ? "Hide the sidebar" : "Show the sidebar"}>
            <IconButton
              data-inspect="IconButton"
              label="Sidebar"
              icon={<Sidebar />}
              size="sm"
              aria-expanded={sidebarShown}
              onClick={() => setSidebar(!sidebarShown)}
            />
          </Tooltip>
        </div>
      }
      actions={
        <Avatar data-inspect="Avatar/me" className="size-7" initials={initials(me)} label={me} />
      }
    >
      <div className="@container">
        <div className="flex flex-col gap-5 @3xl:flex-row">
          {sidebarShown && (
            <div className="shrink-0 @3xl:w-48">
              <StatusNav repairs={repairs} status={status} onStatusChange={setStatus} />
            </div>
          )}
          <div className="@container grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-4">
            <Totals repairs={repairs} />
            <div className="flex flex-wrap items-center gap-3">
              <div data-inspect="SearchField" className="min-w-40 flex-1">
                <SearchField
                  ref={search}
                  aria-label="Search repairs"
                  placeholder="Search repairs"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <SegmentedControl data-inspect="SegmentedControl" aria-label="Whose repairs">
                <Segment
                  data-inspect="Segment/everyone"
                  selected={!onlyMine}
                  onClick={() => setOnlyMine(false)}
                >
                  Everyone
                </Segment>
                <Segment
                  data-inspect="Segment/mine"
                  selected={onlyMine}
                  onClick={() => setOnlyMine(true)}
                >
                  Mine
                </Segment>
              </SegmentedControl>
              <Button
                ref={addButton}
                data-inspect="Button/new"
                variant="primary"
                iconStart={<Plus />}
                aria-expanded={adding}
                onClick={() => setAdding(!adding)}
              >
                New repair
              </Button>
            </div>
            {adding && <NewRepair onSave={add} onCancel={closeForm} />}
            <div>
              <TableSelectionBar
                data-inspect="TableSelectionBar"
                className="not-empty:mb-4"
                actions={
                  picked.length > 0 && (
                    <Button data-inspect="Button/collected" size="sm" onClick={collect}>
                      Mark as collected
                    </Button>
                  )
                }
              >
                {picked.length > 0 && `${picked.length} selected`}
              </TableSelectionBar>
              {shown.length > 0 ? (
                <RepairTable
                  repairs={shown}
                  chosen={chosen}
                  onChosenChange={setChosen}
                  selectAllRef={selectAll}
                />
              ) : (
                <EmptyState
                  data-inspect="EmptyState"
                  role="status"
                  action={
                    <Button data-inspect="Button/show-all" onClick={showAll}>
                      Show all repairs
                    </Button>
                  }
                >
                  No repairs match
                </EmptyState>
              )}
            </div>
          </div>
        </div>
      </div>
    </WindowFrame>
  );
}
