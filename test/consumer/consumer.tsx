import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  CodeBlock,
  DateField,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  IconButton,
  IconRail,
  IconRailItem,
  Kbd,
  NavItem,
  NavSection,
  Pagination,
  PaginationButton,
  PaginationLink,
  PaginationPageSize,
  Popover,
  ProgressBar,
  Segment,
  SegmentedControl,
  Select,
  Skeleton,
  Spinner,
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
  TableRowCheckbox,
  TableSelectionBar,
  TableSkeletonRows,
  TableSortButton,
  TableState,
  TableStateRow,
  TabLink,
  TabList,
  TabNav,
  TabPanel,
  Tabs,
  TextArea,
  TextField,
  toast,
  ToastProvider,
  Toolbar,
  Tooltip,
  Tree,
  TreeItem,
  WindowDots,
  WindowFrame,
} from "pannacotta";
import type { ComponentProps, ComponentPropsWithRef } from "react";

type Search = { page: number; size: number | "all" };

function RouterLink({
  to,
  search,
  children,
  ...props
}: Omit<ComponentPropsWithRef<"a">, "href"> & {
  to: "/orders" | "/inbox";
  search: Search | ((previous: Search) => Search);
}) {
  const query = typeof search === "function" ? search({ page: 1, size: 10 }) : search;
  return (
    <a {...props} href={`${to}?page=${query.page}&size=${query.size}`}>
      {children}
    </a>
  );
}

const columns = ["name", "total", "actions"] as const;
const numeric = (column: string) => (column === "total" ? "end" : undefined);
const pinned = (column: string) => (column === "actions" ? "end" : undefined);

function SaveButton(props: Omit<ComponentProps<typeof Button>, "variant">) {
  return <Button {...props} variant="primary" />;
}

export function Consumer({ selectedId }: { selectedId?: string }) {
  return (
    <ToastProvider>
      <Toolbar surface={selectedId ? undefined : true} aria-label="Rows">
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
        <IconRailItem
          label="Inbox"
          icon={null}
          selected={selectedId === "inbox" ? true : undefined}
          className={selectedId ? undefined : "mt-1"}
          render={(link) => <RouterLink to="/inbox" search={{ page: 1, size: 10 }} {...link} />}
        />
      </IconRail>
      <NavSection label="Mail">
        <NavItem href="/inbox" count={12} selected={selectedId === "inbox"}>
          Inbox
        </NavItem>
      </NavSection>
      <Card glass>
        <Badge>3</Badge>
        <Badge tone={selectedId ? undefined : "success"}>Paid</Badge>
      </Card>
      <StatCard label="Visitors" value="18.4k" trend="+12%" tone="success" />
      <Tree aria-label="Files" defaultSelected="q1">
        <TreeItem value="q1" label="Q1 summary" count={2} />
      </Tree>
      <NavItem
        selected={selectedId ? undefined : true}
        className={selectedId ? undefined : "ps-6"}
        icon={null}
        render={(link) => <RouterLink to="/inbox" search={(previous) => previous} {...link} />}
      >
        Inbox
      </NavItem>
      {/* @ts-expect-error a NavItem is a link by href or by render, not both */}
      <NavItem href="/inbox" render={({ children, ...link }) => <a {...link}>{children}</a>}>
        Inbox
      </NavItem>
      <TabNav aria-labelledby="status" data-track="status">
        <TabLink
          href="?status=open"
          selected={selectedId === "open" ? true : undefined}
          data-track="status-open"
        >
          Open
        </TabLink>
        <TabLink
          className={selectedId ? undefined : "px-1"}
          render={(link) => <RouterLink to="/orders" search={{ page: 1, size: "all" }} {...link} />}
        >
          All
        </TabLink>
      </TabNav>
      {/* @ts-expect-error a TabLink needs an href or a render */}
      <TabLink>Nowhere</TabLink>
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
      <Alert
        tone={selectedId ? undefined : "danger"}
        band={selectedId ? true : undefined}
        role={selectedId ? undefined : "status"}
        action={selectedId ? <Button>Retry</Button> : null}
        dismiss={selectedId ? { label: "Dismiss", "data-track": "hide" } : undefined}
        data-track="notice"
      >
        Saved.
      </Alert>
      <Field
        label="Notes"
        description={selectedId ? undefined : "Shown to buyers."}
        error={selectedId ? "Too long." : undefined}
        required={selectedId ? true : undefined}
        aria-invalid={selectedId ? undefined : "grammar"}
      >
        {(control, { invalid }) => <textarea {...control} data-invalid={invalid} />}
      </Field>
      <Select
        label="Region"
        error={selectedId ? undefined : "Choose one."}
        required={selectedId ? true : undefined}
        data-track="region"
      >
        <option value="north">North</option>
      </Select>
      {/* @ts-expect-error a Select is a single-choice drop-down, not a list box */}
      <Select label="Regions" multiple>
        <option value="north">North</option>
      </Select>
      <DateField
        label="Publish on"
        min={selectedId ? undefined : "2026-01-01"}
        presetsLabel="Quick dates"
        presets={[
          {
            label: "Today",
            value: "2026-12-15",
            disabled: selectedId ? undefined : true,
            variant: selectedId ? undefined : "ghost",
            "data-track": "date-today",
          },
        ]}
      />
      {/* @ts-expect-error presets need a group name */}
      <DateField label="Due" presets={[{ label: "Today", value: "2026-12-15" }]} />
      <Spinner
        label={selectedId ? undefined : "Loading"}
        className={selectedId ? undefined : "size-6"}
      />
      <Skeleton className={selectedId ? undefined : "w-1/2"} data-track="skeleton" />
      <ProgressBar
        label={selectedId ? undefined : "Uploading"}
        aria-label={selectedId ? "Uploading" : undefined}
        value={40}
        max={selectedId ? undefined : 50}
        segmented={selectedId ? undefined : true}
      />
      {/* @ts-expect-error a spinner is named by its label */}
      <Spinner aria-label="Loading" />
      {/* @ts-expect-error a spinner sets its own role */}
      <Spinner role="status" label="Loading" />
      {/* @ts-expect-error an avatar is named by its label */}
      <Avatar initials="AL" aria-label="Ada" />
      {/* @ts-expect-error a progress bar needs a name */}
      <ProgressBar value={40} />
      <Avatar
        initials="AL"
        src={selectedId ? undefined : "/ada.png"}
        label={selectedId ? undefined : "Ada"}
      />
      <SegmentedControl aria-label="View" className={selectedId ? undefined : "mt-2"}>
        <Segment
          selected={selectedId ? undefined : true}
          onClick={() => undefined}
          data-track="list"
        >
          List
        </Segment>
        <Segment href="#month" selected={selectedId ? undefined : true}>
          Month
        </Segment>
        <Segment
          render={({ children, ...link }) => (
            <a href="#year" {...link}>
              {children}
            </a>
          )}
        >
          Year
        </Segment>
        {/* @ts-expect-error a button segment's pressed state comes from selected */}
        <Segment aria-pressed>Grid</Segment>
        {/* @ts-expect-error a link segment's current state comes from selected */}
        <Segment href="#week" aria-current="page">
          Week
        </Segment>
      </SegmentedControl>
      {/* @ts-expect-error a segmented control needs a name */}
      <SegmentedControl>
        <Segment>List</Segment>
      </SegmentedControl>
      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={() => undefined}
        title="Log out?"
        description={selectedId ? undefined : "Sign in again later."}
        closeLabel={selectedId ? undefined : "Close"}
      >
        Body
      </Dialog>
      <Drawer
        open={false}
        onOpenChange={() => undefined}
        aria-label="Menu"
        closeLabel="Close menu"
        side={selectedId ? undefined : "end"}
      >
        Links
      </Drawer>
      {/* @ts-expect-error a drawer needs its close button */}
      <Drawer open={false} onOpenChange={() => undefined} aria-label="Menu">
        Links
      </Drawer>
      {/* @ts-expect-error a dialog needs a name */}
      <Dialog open={false} onOpenChange={() => undefined}>
        Body
      </Dialog>
      {/* @ts-expect-error a dialog is named once */}
      <Dialog open={false} onOpenChange={() => undefined} title="Log out?" aria-label="Log out">
        Body
      </Dialog>
      <EmptyState icon={null} action={undefined} role="status">
        Nothing here.
      </EmptyState>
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
      <Table
        role="grid"
        aria-label="Orders"
        selected={selectedId ? [selectedId] : undefined}
        onSelectedChange={selectedId ? (selected) => selected.join() : undefined}
        selectionFollowsFocus={selectedId ? true : undefined}
      >
        <TableBody>
          <TableRow value={selectedId ? "3100" : undefined}>
            <TableCell>
              <TableRowCheckbox aria-label="Select 3100" data-track="tick" />
              {/* @ts-expect-error a row's checkbox is checked by the grid */}
              <TableRowCheckbox aria-label="Select 3100" checked />
              {/* @ts-expect-error a row's checkbox needs a name */}
              <TableRowCheckbox />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Button onClick={() => toast({ title: "Saved" })}>Save</Button>
      <SaveButton
        disabled={!selectedId}
        onClick={(event) => event.currentTarget.form?.requestSubmit()}
      >
        Save
      </SaveButton>
      <Button
        href="/orders.csv"
        download
        size={selectedId ? undefined : "sm"}
        onClick={(event) => event.currentTarget.href}
        data-track="export"
      >
        Export
      </Button>
      <Button
        className={selectedId ? undefined : "w-40"}
        render={(link) => <RouterLink to="/orders" search={{ page: 1, size: 10 }} {...link} />}
      >
        Orders
      </Button>
      {/* @ts-expect-error a Button is a link by href or by render, not both */}
      <Button href="/inbox" render={({ children, ...link }) => <a {...link}>{children}</a>}>
        Inbox
      </Button>
      {/* @ts-expect-error a link cannot be disabled */}
      <Button href="/inbox" disabled>
        Inbox
      </Button>
      <Kbd className={selectedId ? undefined : "ms-1"}>F6</Kbd>
      <TextArea
        label="Note"
        rows={selectedId ? undefined : 4}
        error={selectedId ? undefined : "Shorten the note."}
        data-track="note"
      />
      {/* @ts-expect-error a TextArea needs a name */}
      <TextArea />
      <CodeBlock
        label="Install"
        aria-label={selectedId ? undefined : "Install command"}
        copy={selectedId ? undefined : { label: "Copy", copied: "Copied", failed: "Not copied" }}
        data-track="install"
      >
        npm install
      </CodeBlock>
      {/* @ts-expect-error a copy button says when it has not copied */}
      <CodeBlock label="Install" copy={{ label: "Copy", copied: "Copied" }}>
        npm install
      </CodeBlock>
      <WindowFrame
        title={selectedId ? undefined : "Weekly report"}
        controls={
          <WindowDots
            close={{ label: "Close window", onClick: () => undefined, "data-track": "close" }}
            minimize={selectedId ? undefined : { label: "Minimise window" }}
          />
        }
        actions={undefined}
      >
        Body
      </WindowFrame>
      {/* @ts-expect-error a window dot needs its label */}
      <WindowDots close={{ onClick: () => undefined }} />
      {/* @ts-expect-error a window dot is named by its label */}
      <WindowDots zoom={{ label: "Zoom window", "aria-label": "Zoom" }} />
    </ToastProvider>
  );
}
