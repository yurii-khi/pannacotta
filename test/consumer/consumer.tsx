import {
  Badge,
  Button,
  Card,
  Checkbox,
  IconButton,
  IconRail,
  IconRailItem,
  NavItem,
  NavSection,
  Popover,
  SearchField,
  StatCard,
  Tab,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSelectionBar,
  TableSortButton,
  TabList,
  TabPanel,
  Tabs,
  TextField,
  toast,
  ToastProvider,
  Toolbar,
  Tooltip,
  Tree,
  TreeItem,
} from "pannacotta";

const columns = ["name", "total", "actions"] as const;
const numeric = (column: string) => (column === "total" ? "end" : undefined);
const pinned = (column: string) => (column === "actions" ? "end" : undefined);

export function Consumer({ selectedId }: { selectedId?: string }) {
  return (
    <ToastProvider>
      <Toolbar aria-label="Rows">
        <Tooltip content="Add a row">
          <IconButton label="Add" icon={null} data-track="add" />
        </Tooltip>
        <Popover label="Filters" trigger={<Button data-track="filter">Filter</Button>}>
          <Checkbox data-track="mine">Only mine</Checkbox>
        </Popover>
        <SearchField aria-label="Search rows" />
      </Toolbar>
      <TextField label="Email" error={selectedId ? undefined : "Enter a full address."} />
      <IconRail aria-label="Apps">
        <IconRailItem href="/home" label="Home" icon={null} selected />
      </IconRail>
      <NavSection label="Mail">
        <NavItem href="/inbox" count={12} selected={selectedId === "inbox"}>
          Inbox
        </NavItem>
      </NavSection>
      <Card glass>
        <Badge>3</Badge>
      </Card>
      <StatCard label="Visitors" value="18.4k" trend="+12%" tone="success" />
      <Tree aria-label="Files" defaultSelected="q1">
        <TreeItem value="q1" label="Q1 summary" count={2} />
      </Tree>
      <Tabs defaultValue="a">
        <TabList aria-label="Views">
          <Tab value="a">Overview</Tab>
        </TabList>
        <TabPanel value="a">Summary</TabPanel>
      </Tabs>
      <TableSelectionBar data-track="selection">
        {selectedId ? "1 order selected." : null}
      </TableSelectionBar>
      <Table density="compact" striped data-track="orders">
        <TableCaption>Orders</TableCaption>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column}
                align={numeric(column)}
                sticky={pinned(column)}
                aria-sort={column === "total" ? "descending" : undefined}
              >
                <TableSortButton data-track={`sort-${column}`} aria-description="Sort ascending">
                  {column}
                </TableSortButton>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow selected={selectedId === "3100"} tabIndex={0} data-track="row">
            {columns.map((column) => (
              <TableCell key={column} align={numeric(column)} sticky={pinned(column)}>
                {column}
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
        <TableFooter />
      </Table>
      <Button onClick={() => toast({ title: "Saved" })}>Save</Button>
    </ToastProvider>
  );
}
