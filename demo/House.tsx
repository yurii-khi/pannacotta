import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SubmitEvent } from "react";
import {
  Alert,
  Button,
  Card,
  DateField,
  Dialog,
  EmptyState,
  NavItem,
  NavSection,
  SearchField,
  Segment,
  SegmentedControl,
  Select,
  Skeleton,
  StatCard,
  TextField,
  toast,
  ToastProvider,
} from "../src";
import { Icon } from "./FeedbackSection";

const kinds = ["Home", "Online", "Travel"] as const;

export type Renewal = {
  id: string;
  name: string;
  kind: (typeof kinds)[number];
  due: string;
  price: number;
  every: "month" | "year";
  note: string;
};

const blank: Renewal = {
  id: "",
  name: "",
  kind: "Home",
  due: "",
  price: 0,
  every: "year",
  note: "",
};

const euros = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
  trailingZeroDisplay: "stripIfInteger",
});
const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const cost = ({ price, every }: Renewal) => `${euros.format(price)} a ${every}`;
const perYear = ({ price, every }: Renewal) => price * (every === "year" ? 1 : 12);
const day = ({ due }: Renewal) => longDate.format(new Date(due));

function daysLeft({ due }: Renewal) {
  const today = new Date().toLocaleDateString("sv");
  return (Date.parse(due) - Date.parse(today)) / 864e5;
}

function timeLeft(item: Renewal) {
  const days = daysLeft(item);
  return Math.abs(days) < 60
    ? relative.format(days, "day")
    : relative.format(Math.round(days / 30.4), "month");
}

function renewed(item: Renewal): Renewal {
  const date = new Date(item.due);
  const dayOfMonth = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + (item.every === "year" ? 12 : 1));
  if (date.getUTCDate() !== dayOfMonth) date.setUTCDate(0);
  return { ...item, due: date.toISOString().slice(0, 10) };
}

const groups = [
  { label: "Overdue", holds: (days: number) => days < 0 },
  { label: "Next 30 days", holds: (days: number) => days >= 0 && days <= 30 },
  { label: "Later", holds: (days: number) => days > 30 },
];

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("resize", onChange);
  };
}
const useAddress = () => useSyncExternalStore(subscribe, () => location.hash.slice(2));
const useWide = () =>
  useSyncExternalStore(subscribe, () => matchMedia("(min-width: 48rem)").matches);
const show = (id: string) => (location.hash = `/${id}`);

function List({ items, current }: { items: Renewal[]; current: string | undefined }) {
  return (
    <Card className="[--pc-card-padding:0.5rem]">
      <nav aria-label="Renewals" className="grid gap-4 pt-2">
        {groups.map(({ label, holds }) => {
          const members = items.filter((item) => holds(daysLeft(item)));
          return (
            members.length > 0 && (
              <NavSection key={label} label={label}>
                {members.map((item) => (
                  <NavItem
                    key={item.id}
                    id={item.id}
                    href={`#/${item.id}`}
                    selected={item.id === current}
                    count={timeLeft(item)}
                  >
                    <span className="block truncate font-medium text-pc-fg forced-colors:text-inherit">
                      {item.name}
                    </span>
                    <span className="text-pc-label">{cost(item)}</span>
                  </NavItem>
                ))}
              </NavSection>
            )
          );
        })}
      </nav>
    </Card>
  );
}

type DetailProps = { item: Renewal; onRenew: () => void; onEdit: () => void; onDelete: () => void };

function Detail({ item, onRenew, onEdit, onDelete }: DetailProps) {
  const days = daysLeft(item);
  const urgency =
    days < 0
      ? ({ trend: "Overdue", tone: "danger" } as const)
      : days <= 30 && ({ trend: "Soon", tone: "warning" } as const);
  const facts = [
    ["Date", day(item)],
    ["Price", cost(item)],
    ["Kind", item.kind],
    ["Note", item.note || "None"],
  ];

  return (
    <section aria-labelledby="detail" className="grid gap-4">
      <h2 id="detail" tabIndex={-1} className="justify-self-start text-pc-title">
        {item.name}
      </h2>
      <StatCard
        label="Due"
        value={timeLeft(item)}
        {...urgency}
        footer={
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {facts.map(([term, value]) => (
              <div key={term} className="contents">
                <dt>{term}</dt>
                <dd className="text-pc-fg">{value}</dd>
              </div>
            ))}
          </dl>
        }
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={onRenew}>Mark as renewed</Button>
        <Button onClick={onEdit}>Edit</Button>
        <Button variant="ghost" onClick={onDelete}>
          Delete
        </Button>
      </div>
    </section>
  );
}

type FormProps = { item: Renewal; onSave: (item: Renewal) => void; onCancel: () => void };

function Form({ item, onSave, onCancel }: FormProps) {
  const [errors, setErrors] = useState<{ name?: string; due?: string; price?: string }>({});

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<keyof Renewal, string>;
    const found = {
      ...(!values.name.trim() && { name: "Give it a name." }),
      ...(!values.due && { due: "Choose a date." }),
      ...((!values.price || Number(values.price) < 0) && { price: "Enter 0 or more." }),
    };
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
    else
      onSave({
        ...item,
        ...values,
        name: values.name.trim(),
        price: Number(values.price),
      } as Renewal);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <TextField
        label="Name"
        name="name"
        defaultValue={item.name}
        error={errors.name}
        autoComplete="off"
        required
      />
      <DateField label="Due" name="due" defaultValue={item.due} error={errors.due} required />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Price"
          name="price"
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          start="€"
          defaultValue={item.id && item.price}
          error={errors.price}
          required
        />
        <Select label="Every" name="every" defaultValue={item.every}>
          <option value="month">Month</option>
          <option value="year">Year</option>
        </Select>
      </div>
      <Select label="Kind" name="kind" defaultValue={item.kind}>
        {kinds.map((kind) => (
          <option key={kind}>{kind}</option>
        ))}
      </Select>
      <TextField label="Note" name="note" defaultValue={item.note} autoComplete="off" />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" type="submit">
          Save
        </Button>
      </div>
    </form>
  );
}

export function House({ load }: { load: () => Promise<Renewal[]> }) {
  const [items, setItems] = useState<Renewal[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const [editing, setEditing] = useState<Renewal>();
  const title = useRef<HTMLHeadingElement>(null);
  const address = useAddress();
  const wide = useWide();
  const lastAddress = useRef(address);

  const start = useCallback(() => void load().then(setItems, () => setFailed(true)), [load]);
  useEffect(start, [start]);

  useEffect(() => {
    if (address !== lastAddress.current && document.activeElement === document.body)
      document.getElementById(address ? "detail" : lastAddress.current)?.focus();
    lastAddress.current = address;
  }, [address]);

  const sorted = items?.toSorted((a, b) => a.due.localeCompare(b.due)) ?? [];
  const shown = sorted.filter(
    (item) =>
      (kind === "All" || item.kind === kind) &&
      `${item.name} ${item.note}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const current = sorted.find(({ id }) => id === address) ?? (wide ? sorted[0] : undefined);
  const total = euros.format(Math.round(shown.reduce((sum, item) => sum + perYear(item), 0)));
  const summary = shown.length > 0 ? `${shown.length} listed, about ${total} a year` : "None found";

  function put(item: Renewal) {
    setItems((list = []) => [...list.filter(({ id }) => id !== item.id), item]);
    show(item.id);
  }

  function save(draft: Renewal) {
    put({ ...draft, id: draft.id || String(Date.now()) });
    setEditing(undefined);
    toast({ title: `${draft.name} saved`, severity: "success" });
  }

  function renew(item: Renewal) {
    const next = renewed(item);
    put(next);
    toast({
      title: `Renewed until ${day(next)}`,
      severity: "success",
      duration: 10_000,
      action: { label: "Undo", onClick: () => put(item) },
    });
  }

  function remove(item: Renewal) {
    setItems((list) => list?.filter(({ id }) => id !== item.id));
    show("");
    title.current?.focus();
    toast({
      title: `${item.name} deleted`,
      duration: 10_000,
      action: { label: "Undo", onClick: () => put(item) },
    });
  }

  function retry() {
    setFailed(false);
    title.current?.focus();
    start();
  }

  return (
    <ToastProvider>
      <main className="mx-auto grid max-w-4xl gap-5 px-4 py-6 text-pc-body text-pc-fg sm:py-14 pointer-coarse:[&_:is(input,select)]:text-base">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 ref={title} tabIndex={-1} className="text-2xl font-semibold">
              Renewals
            </h1>
            <p role="status" className="text-pc-fg-muted">
              {items ? items.length > 0 && summary : !failed && "Loading"}
            </p>
          </div>
          {items?.length !== 0 && (
            <Button
              variant="primary"
              iconStart={<Icon d="M12 5v14M5 12h14" />}
              disabled={!items}
              onClick={() => setEditing(blank)}
            >
              Add
            </Button>
          )}
        </header>

        {failed && (
          <Alert
            band
            tone="danger"
            toneLabel="Error"
            action={
              <Button size="sm" onClick={retry}>
                Try again
              </Button>
            }
          >
            The list could not be loaded.
          </Alert>
        )}
        {!items && !failed && (
          <div className="grid gap-8 md:grid-cols-2">
            <Card aria-busy className="grid gap-5">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="grid gap-1">
                  <Skeleton className="w-1/2" />
                  <Skeleton className="w-1/4" />
                </div>
              ))}
            </Card>
          </div>
        )}
        {items?.length === 0 && (
          <Card>
            <EmptyState
              action={
                <Button variant="primary" onClick={() => setEditing(blank)}>
                  Add the first one
                </Button>
              }
            >
              Insurance, domains, inspections: add what runs out, and it is listed here by date.
            </EmptyState>
          </Card>
        )}
        {sorted.length > 0 && (
          <div className="grid items-start gap-8 md:grid-cols-2">
            {(wide || !current) && (
              <div className="grid gap-3">
                <SearchField
                  aria-label="Search renewals"
                  placeholder="Search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <SegmentedControl aria-label="Kind" className="flex *:flex-1">
                  {["All", ...kinds].map((name) => (
                    <Segment key={name} selected={name === kind} onClick={() => setKind(name)}>
                      {name}
                    </Segment>
                  ))}
                </SegmentedControl>
                {shown.length > 0 ? (
                  <List items={shown} current={current?.id} />
                ) : (
                  <EmptyState
                    action={
                      <Button
                        onClick={() => {
                          setQuery("");
                          setKind("All");
                          title.current?.focus();
                        }}
                      >
                        Show all
                      </Button>
                    }
                  >
                    No renewal matches this search.
                  </EmptyState>
                )}
              </div>
            )}
            {current && (
              <div className="grid gap-3 md:sticky md:top-6">
                {!wide && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="-ms-2 justify-self-start"
                    iconStart={<Icon d="M15 6l-6 6 6 6" />}
                    onClick={() => show("")}
                  >
                    All renewals
                  </Button>
                )}
                <Detail
                  key={current.id}
                  item={current}
                  onRenew={() => renew(current)}
                  onEdit={() => setEditing(current)}
                  onDelete={() => remove(current)}
                />
              </div>
            )}
          </div>
        )}

        <Dialog
          open={editing !== undefined}
          onOpenChange={() => setEditing(undefined)}
          closedby="closerequest"
          title={editing?.id ? "Edit renewal" : "Add a renewal"}
        >
          {editing && <Form item={editing} onSave={save} onCancel={() => setEditing(undefined)} />}
        </Dialog>
      </main>
    </ToastProvider>
  );
}
