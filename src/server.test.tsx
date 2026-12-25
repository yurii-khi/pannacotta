// @vitest-environment node
import { renderToString } from "react-dom/server";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Checkbox,
  CodeBlock,
  DateField,
  Dialog,
  Drawer,
  EmptyState,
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
} from ".";

afterEach(() => toast.dismiss());

it("renders on the server, leaving pending toasts to the browser", () => {
  toast({ title: "Queued before hydration" });

  const html = renderToString(
    <ToastProvider>
      <Toolbar surface aria-label="Table">
        <Tooltip content="Add a row">
          <IconButton label="Add" icon={null} />
        </Tooltip>
        <Popover label="Filters" trigger={<Button>Filter</Button>}>
          <p>Filters</p>
        </Popover>
        <Checkbox>Only mine</Checkbox>
        <SearchField aria-label="Search rows" defaultValue="lamps" />
      </Toolbar>
      <TextField label="Email" error="Enter a full address." />
      <TextArea label="Note" defaultValue="Ring twice." />
      <Kbd>F6</Kbd>
      <Button href="/export">Export</Button>
      <CodeBlock label="Install" copy={{ label: "Copy", copied: "Copied", failed: "Not copied" }}>
        npm install
      </CodeBlock>
      <IconRail aria-label="Apps">
        <IconRailItem href="/home" label="Home" icon={null} selected />
      </IconRail>
      <NavSection label="Mail">
        <NavItem href="/inbox" count={12} selected>
          Inbox
        </NavItem>
      </NavSection>
      <Badge tone="success">Paid</Badge>
      <StatCard glass label="Visitors" value="18.4k" trend="+12%" tone="success" />
      <Tree aria-label="Files" defaultSelected="q1" defaultExpanded={["docs"]}>
        <TreeItem value="docs" label="Documents">
          <TreeItem value="q1" label="Q1 summary" />
        </TreeItem>
      </Tree>
      <TableSelectionBar />
      <Table density="compact" striped>
        <TableHeader>
          <TableRow>
            <TableHead align="end" aria-sort="ascending">
              <TableSortButton>Total</TableSortButton>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow selected>
            <TableCell align="end">€96.00</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Table aria-busy="true">
        <TableBody>
          <TableSkeletonRows rows={1} columns={2} />
          <TableStateRow colSpan={2}>No orders yet.</TableStateRow>
        </TableBody>
      </Table>
      <TableState error>Orders could not be loaded.</TableState>
      <Pagination aria-label="Order pages">
        <PaginationPageSize label="Rows per page" defaultValue="all">
          <option value="all">All</option>
        </PaginationPageSize>
        <PaginationLink
          disabled
          render={({ children, ...link }) => (
            <a href="?page=0" {...link}>
              {children}
            </a>
          )}
        >
          Previous
        </PaginationLink>
        <PaginationLink
          render={({ className, children }) => (
            <a className={className} href="?page=2">
              {children}
            </a>
          )}
        >
          Next
        </PaginationLink>
        <PaginationButton disabled>Last</PaginationButton>
      </Pagination>
      <NavItem
        selected
        render={({ children, ...link }) => (
          <a href="/inbox" {...link}>
            {children}
          </a>
        )}
      >
        Inbox
      </NavItem>
      <TabNav aria-label="Status">
        <TabLink href="?status=open" selected>
          Open
        </TabLink>
      </TabNav>
      <Alert tone="warning" band dismiss={{ label: "Dismiss", "data-track": "hide" }}>
        In review.
      </Alert>
      <EmptyState action={<Button>Clear</Button>}>No ads yet.</EmptyState>
      <Select label="Region" defaultValue="south">
        <option value="north">North</option>
        <option value="south">South</option>
      </Select>
      <DateField
        label="Due"
        presetsLabel="Quick dates"
        presets={[{ label: "Today", value: "2026-12-15" }]}
      />
      <Spinner label="Loading" />
      <Skeleton className="w-1/2" />
      <ProgressBar label="Upload" value={40} />
      <Avatar label="Ada" initials="AL" src="/ada.png" />
      <SegmentedControl aria-label="View">
        <Segment selected>List</Segment>
        <Segment href="#grid">Grid</Segment>
      </SegmentedControl>
      <Dialog open onOpenChange={() => {}} title="Log out?">
        Body
      </Dialog>
      <Drawer open={false} onOpenChange={() => {}} aria-label="Menu" closeLabel="Close menu">
        Links
      </Drawer>
      <WindowFrame
        title="Weekly report"
        controls={<WindowDots close={{ label: "Close window" }} />}
      >
        Body
      </WindowFrame>
      <Tabs defaultValue="a">
        <TabList aria-label="Views">
          <Tab value="a">Overview</Tab>
        </TabList>
        <TabPanel value="a">Summary</TabPanel>
      </Tabs>
    </ToastProvider>,
  );

  expect(html).toContain('role="toolbar"');
  expect(html).toContain("pc-toolbar");
  expect(html).toMatch(/<span class="[^"]*bg-pc-success[^"]*">Paid<\/span>/);
  expect(html).toContain('aria-label="Add"');
  expect(html).toContain(">Filter<");
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('type="search"');
  expect(html).toContain('value="lamps"');
  expect(html).toMatch(/role="tab"[^>]*aria-selected="true"/);
  expect(html).toContain('role="tabpanel"');
  expect(html).toMatch(/<div role="group" aria-label="View"|<div aria-label="View" role="group"/);
  expect(html).toMatch(/<button type="button" aria-pressed="true" class="[^"]*pc-button/);
  expect(html).toMatch(
    /<dialog closedby="any" aria-labelledby="[^"]+-title" class="[^"]*pc-dialog[^"]*"><div/,
  );
  expect(html).not.toMatch(/<dialog[^>]* open[ =>]/);
  expect(html).toMatch(
    /<section aria-labelledby="([^"]+-title)" class="[^"]*pc-window[^"]*">.*id="\1"[^>]*>Weekly report</,
  );
  expect(html).toContain('<button type="button" aria-label="Close window"');
  expect(html).toMatch(
    /<span id="([^"]+)-label">Upload<\/span><div aria-labelledby="\1-label" id="\1" role="progressbar" aria-valuenow="40"/,
  );
  expect(html).toMatch(/style="width:40%"/);
  expect(html).toMatch(
    /<span role="img" aria-label="Ada" class="[^"]*">AL<img src="\/ada.png" alt=""/,
  );
  expect(html).toMatch(
    /<svg viewBox="0 0 16 16" fill="none" role="img" aria-label="Loading" class="[^"]*animate-spin/,
  );
  expect(html).toMatch(/<span class="[^"]*animate-pulse[^"]*w-1\/2" aria-hidden="true"><\/span>/);
  expect(html).toMatch(
    /<select data-part="input" id="[^"]+"[^>]*><option value="north">North<\/option><option value="south" selected="">South/,
  );
  expect(html).toMatch(
    /<input type="date" data-part="input"[^>]*\/><\/div><\/div><div role="group" aria-label="Quick dates"/,
  );
  expect(html).toMatch(
    /<div role="status" class="[^"]*bg-pc-warning\/20[^"]*"><span aria-hidden="true"[^>]*>.*In review\.<\/div>.*<button[^>]*data-track="hide"[^>]*aria-label="Dismiss"/,
  );
  expect(html).toMatch(/<div class="[^"]*text-center[^"]*"><div>No ads yet\.<\/div><div><button/);
  expect(html).toMatch(
    /<li class="list-none"><a href="\/inbox" class="[^"]*" aria-current="page">/,
  );
  expect(html).toMatch(
    /<nav aria-label="Status"><ul class="[^"]*"><li class="flex list-none"><a href="\?status=open" aria-current="page" class="[^"]*">Open<\/a><\/li><\/ul><\/nav>/,
  );
  expect(html).toMatch(/<table aria-busy="true"/);
  expect(html).toMatch(/<tr aria-hidden="true"><td class="[^"]*"><span class="[^"]*animate-pulse/);
  expect(html).toMatch(
    /<td colSpan="2" class="p-0"><div role="status"[^>]*>No orders yet\.<\/div>/,
  );
  expect(html).toMatch(/<div role="alert"[^>]*>Orders could not be loaded\.<\/div>/);
  expect(html).toMatch(/<nav aria-label="Order pages"/);
  expect(html).toMatch(/<select[^>]*><option value="all" selected="">All<\/option>/);
  expect(html).toMatch(
    /<a href="\?page=0" class="[^"]*pc-button[^"]*" aria-disabled="true"><span data-part="label">Previous<\/span><\/a>/,
  );
  expect(html).toMatch(
    /<a class="[^"]*pc-button[^"]*" href="\?page=2"><span data-part="label">Next<\/span><\/a>/,
  );
  expect(html).toMatch(
    /<button type="button" aria-disabled="true"[^>]*><span data-part="label">Last<\/span><\/button>/,
  );
  expect(html).toMatch(/<table data-pc-density="compact" data-pc-striped="true"/);
  expect(html).toMatch(
    /<th scope="col" aria-sort="ascending" class="[^"]*text-end tabular-nums[^"]*"><button type="button"/,
  );
  expect(html).toContain('<tr aria-selected="true"');
  expect(html).toMatch(
    /<div class="[^"]*pc-table-selection-bar[^"]*"><div role="status"><\/div><\/div>/,
  );
  expect(html).toMatch(/<a[^>]*aria-label="Home"[^>]*aria-current="page"/);
  expect(html).toMatch(/role="group" aria-labelledby="[^"]+"/);
  expect(html).toMatch(/role="treeitem" aria-labelledby="[^"]+" aria-selected="true"/);
  expect(html).toMatch(
    /role="treeitem" aria-labelledby="[^"]+" aria-selected="false" aria-expanded="true"/,
  );
  expect(html).toMatch(
    /<div[^>]*role="group" aria-labelledby="([^"]+)"[^>]*>.*?<div id="\1"[^>]*>Visitors</,
  );
  expect(html).toMatch(/<input[^>]*aria-invalid="true"[^>]*aria-describedby="[^"]+-error"/);
  expect(html).toMatch(/<textarea data-part="input" id="[^"]+"[^>]*>Ring twice\.<\/textarea>/);
  expect(html).toMatch(/<kbd class="[^"]*pc-kbd[^"]*">F6<\/kbd>/);
  expect(html).toMatch(/<a href="\/export" class="[^"]*pc-button[^"]*"><span data-part="label"/);
  expect(html).toMatch(/<pre class="[^"]*"><code>npm install<\/code><\/pre>/);
  expect(html).toContain('aria-label="Notifications"');
  expect(html).not.toContain("Queued before hydration");
});
