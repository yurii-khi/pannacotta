import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { ChangeEvent } from "react";
import {
  Badge,
  Drawer,
  IconButton,
  IconRail,
  IconRailItem,
  NavItem,
  NavSection,
  SearchField,
  Segment,
  SegmentedControl,
  StatCard,
  Tab,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TabList,
  TabPanel,
  Tabs,
  Toolbar,
  Tooltip,
  Tree,
  TreeItem,
  WindowDots,
  WindowFrame,
} from "../src";
import type { BadgeTone } from "../src";
import { Icon } from "./FeedbackSection";

const icons = {
  menu: "M4 7h16M4 12h16M4 17h16",
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  inbox: "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5",
  chart: "M5 19V10M12 19V5M19 19v-6",
  people:
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v2M12 19v2M3 12h2M19 12h2",
  folder: "M3 7h7l2 2h9v10H3z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  filter: "M4 5h16l-6 8v5l-4 2v-7z",
  download: "M12 3v12M7 10l5 5 5-5M5 21h14",
  plus: "M12 5v14M5 12h14",
};

const stats = [
  { label: "Revenue", values: ["€48.2k", "€196k", "€2.3M"], trend: "+8%", tone: "success" },
  { label: "Orders", values: ["1,284", "5,210", "61.7k"], trend: "+6%", tone: "success" },
  { label: "Refunds", values: ["37", "152", "1,790"], trend: "+4", tone: "danger" },
  { label: "Visitors", values: ["18.4k", "77.9k", "934k"], trend: "−2%", tone: "warning" },
] as const;

const orders = [
  ["#3124", "Ada Park", "Paid", 412],
  ["#3123", "Ben Ito", "Due", 96.5],
  ["#3122", "Cleo Ruiz", "Paid", 1280],
  ["#3121", "Dev Shah", "Overdue", 342],
  ["#3120", "Eli Moss", "Paid", 58],
  ["#3119", "Fay Lund", "Due", 610],
] as const;

const statusTones: Record<(typeof orders)[number][2], BadgeTone> = {
  Paid: "success",
  Due: "warning",
  Overdue: "danger",
};

const periods = [
  ["week", "This week"],
  ["month", "This month"],
  ["year", "This year"],
] as const;

const amount = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });

function useMedia(query: string, fallback: boolean) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia?.(query);
      list?.addEventListener("change", onChange);
      return () => list?.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? fallback,
    () => fallback,
  );
}

function Navigation({
  project,
  onProjectChange,
}: {
  project: string;
  onProjectChange: (value: string) => void;
}) {
  return (
    <>
      <IconRail aria-label="Apps">
        <IconRailItem selected label="Home" icon={<Icon d={icons.home} />} />
        <IconRailItem label="Inbox" icon={<Icon d={icons.inbox} />} />
        <IconRailItem label="Reports" icon={<Icon d={icons.chart} />} />
        <IconRailItem label="Settings" icon={<Icon d={icons.gear} />} />
      </IconRail>

      <div className="grid gap-5">
        <nav aria-label="Sections">
          <NavSection label="Shop">
            <NavItem selected icon={<Icon d={icons.home} />}>
              Overview
            </NavItem>
            <NavItem icon={<Icon d={icons.inbox} />} count={12}>
              Orders
            </NavItem>
            <NavItem icon={<Icon d={icons.people} />} count={3}>
              Customers
            </NavItem>
            <NavItem icon={<Icon d={icons.chart} />}>Reports</NavItem>
          </NavSection>
        </nav>
        <Tree
          aria-label="Projects"
          selected={project}
          onSelectedChange={onProjectChange}
          defaultExpanded={["campaigns"]}
        >
          <TreeItem value="campaigns" label="Campaigns" icon={<Icon d={icons.folder} />} count={3}>
            <TreeItem value="spring" label="Spring launch" icon={<Icon d={icons.file} />} />
            <TreeItem value="summer" label="Summer sale" icon={<Icon d={icons.file} />} />
            <TreeItem value="loyalty" label="Loyalty" icon={<Icon d={icons.file} />} />
          </TreeItem>
          <TreeItem value="brand" label="Brand kit" icon={<Icon d={icons.folder} />}>
            <TreeItem value="logos" label="Logos" icon={<Icon d={icons.file} />} />
          </TreeItem>
        </Tree>
      </div>
    </>
  );
}

type Theme = "light" | "dark";

export function Dashboard({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState("spring");
  const [query, setQuery] = useState("");
  const wide = useMedia("(min-width: 48rem)", true);
  const large = useMedia("(min-width: 64rem)", false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const searchFocused = useRef(false);

  if (large && menuOpen) setMenuOpen(false);

  const attachSearch = useCallback((node: HTMLInputElement) => {
    if (searchFocused.current) node.focus();
    return () => {
      searchFocused.current = document.activeElement === node;
    };
  }, []);

  const searchProps = {
    ref: attachSearch,
    "aria-label": "Search",
    placeholder: "Search",
    value: query,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
  };

  return (
    <main
      className={`${theme} relative isolate overflow-auto bg-pc-canvas p-3 text-pc-body text-pc-fg sm:p-6`}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden [[data-pc-theme=ledger]_&]:hidden"
      >
        <div className="absolute top-[8%] left-[6%] size-96 rounded-full bg-pc-info opacity-60 blur-3xl" />
        <div className="absolute top-[40%] right-[8%] size-[28rem] rounded-full bg-pc-warning opacity-50 blur-3xl" />
        <div className="absolute bottom-[4%] left-[30%] size-80 rounded-full bg-pc-success opacity-40 blur-3xl" />
      </div>

      <WindowFrame
        className="mx-auto min-h-[calc(100dvh-1.5rem)] max-w-7xl sm:min-h-[calc(100dvh-3rem)]"
        title={<h1>Studio overview</h1>}
        controls={
          <div className="flex items-center gap-2">
            <WindowDots className="hidden sm:flex" />
            <IconButton
              label="Open navigation"
              icon={<Icon d={icons.menu} />}
              size="sm"
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
            />
          </div>
        }
        actions={
          <div className="flex items-center gap-3">
            {wide && <SearchField {...searchProps} className="w-56 min-w-20" />}
            <SegmentedControl aria-label="Theme">
              <Segment selected={theme === "light"} onClick={() => setTheme("light")}>
                Light
              </Segment>
              <Segment selected={theme === "dark"} onClick={() => setTheme("dark")}>
                Dark
              </Segment>
            </SegmentedControl>
          </div>
        }
      >
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[auto_15rem_minmax(0,1fr)]">
          <div ref={sidebarRef} className="hidden lg:contents">
            <Navigation project={project} onProjectChange={setProject} />
          </div>

          <Tabs defaultValue="week" className="grid min-w-0 grid-cols-1 gap-5">
            {!wide && <SearchField {...searchProps} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabList aria-label="Period">
                {periods.map(([value, label]) => (
                  <Tab key={value} value={value}>
                    {label}
                  </Tab>
                ))}
              </TabList>
              <Toolbar surface aria-label="Orders">
                <Tooltip content="Filter orders">
                  <IconButton label="Filter" icon={<Icon d={icons.filter} />} />
                </Tooltip>
                <Tooltip content="Export as a spreadsheet">
                  <IconButton label="Export" icon={<Icon d={icons.download} />} />
                </Tooltip>
                <Tooltip content="Add an order">
                  <IconButton label="Add" icon={<Icon d={icons.plus} />} />
                </Tooltip>
              </Toolbar>
            </div>

            {periods.map(([value], index) => (
              <TabPanel
                key={value}
                value={value}
                className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-4"
              >
                {stats.map(({ values, ...stat }) => (
                  <StatCard key={stat.label} {...stat} value={values[index]} />
                ))}
              </TabPanel>
            ))}
            <Table className="min-w-[26rem]">
              <TableCaption>Recent orders</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead align="end">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map(([id, customer, status, total]) => (
                  <TableRow key={id} selected={id === "#3122"}>
                    <TableCell>{id}</TableCell>
                    <TableCell>{customer}</TableCell>
                    <TableCell>
                      <Badge tone={statusTones[status]}>{status}</Badge>
                    </TableCell>
                    <TableCell align="end">{amount.format(total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Tabs>
        </div>
      </WindowFrame>

      <Drawer
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onClose={() =>
          sidebarRef.current?.querySelector<HTMLElement>("[aria-current=page]")?.focus()
        }
        title="Navigation"
        closeLabel="Close navigation"
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
          <Navigation project={project} onProjectChange={setProject} />
        </div>
      </Drawer>
    </main>
  );
}
