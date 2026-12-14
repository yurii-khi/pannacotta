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
  Pagination,
  PaginationButton,
  PaginationLink,
  PaginationPageSize,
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
  TableSkeletonRows,
  TableSortButton,
  TableState,
  TableStateRow,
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
import type { MouseEvent, ReactNode } from "react";

type Search = { page: number; size: number | "all" };

function RouterLink(props: {
  to: "/orders";
  search: Search | ((previous: Search) => Search);
  className?: string;
  children?: ReactNode;
  "aria-disabled"?: true | undefined;
  onClick?: ((event: MouseEvent) => void) | undefined;
}) {
  const search =
    typeof props.search === "function" ? props.search({ page: 1, size: 10 }) : props.search;
  return (
    <a
      className={props.className}
      aria-disabled={props["aria-disabled"]}
      onClick={props.onClick}
      href={`${props.to}?page=${search.page}&size=${search.size}`}
    >
      {props.children}
    </a>
  );
}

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
      <Table aria-busy={selectedId ? undefined : true}>
        <TableBody>
          <TableSkeletonRows rows={3} columns={columns.length} />
          <TableStateRow
            colSpan={columns.length}
            error={selectedId ? undefined : true}
            data-track="state"
          >
            Nothing here.
          </TableStateRow>
        </TableBody>
      </Table>
      <TableState error={selectedId === "error" ? true : undefined}>Failed.</TableState>
      <Pagination aria-label="Pages" data-track="pager">
        <PaginationPageSize
          label="Rows"
          value={selectedId ? "all" : "10"}
          onChange={(event) => event.target.value}
          data-track="size"
        >
          <option value="all">All</option>
        </PaginationPageSize>
        <PaginationLink
          disabled={selectedId ? undefined : true}
          className={selectedId ? undefined : "w-24"}
          render={(link) => (
            <RouterLink
              to="/orders"
              search={(previous) => ({ ...previous, page: previous.page + 1 })}
              {...link}
            />
          )}
        >
          Next
        </PaginationLink>
        <PaginationLink
          render={(link) => <RouterLink to="/orders" search={{ page: 1, size: "all" }} {...link} />}
        >
          First
        </PaginationLink>
        <PaginationButton disabled={selectedId ? undefined : true} data-track="next">
          Next
        </PaginationButton>
      </Pagination>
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
