// @vitest-environment node
import { renderToString } from "react-dom/server";
import {
  Button,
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
  TableCell,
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
} from ".";

afterEach(() => toast.dismiss());

it("renders on the server, leaving pending toasts to the browser", () => {
  toast({ title: "Queued before hydration" });

  const html = renderToString(
    <ToastProvider>
      <Toolbar aria-label="Table">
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
      <IconRail aria-label="Apps">
        <IconRailItem href="/home" label="Home" icon={null} selected />
      </IconRail>
      <NavSection label="Mail">
        <NavItem href="/inbox" count={12} selected>
          Inbox
        </NavItem>
      </NavSection>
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
      <Tabs defaultValue="a">
        <TabList aria-label="Views">
          <Tab value="a">Overview</Tab>
        </TabList>
        <TabPanel value="a">Summary</TabPanel>
      </Tabs>
    </ToastProvider>,
  );

  expect(html).toContain('role="toolbar"');
  expect(html).toContain('aria-label="Add"');
  expect(html).toContain(">Filter<");
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('type="search"');
  expect(html).toContain('value="lamps"');
  expect(html).toMatch(/role="tab"[^>]*aria-selected="true"/);
  expect(html).toContain('role="tabpanel"');
  expect(html).toMatch(/<table data-pc-density="compact" data-pc-striped="true"/);
  expect(html).toMatch(
    /<th scope="col" aria-sort="ascending" class="[^"]*text-end tabular-nums[^"]*"><button type="button"/,
  );
  expect(html).toContain('<tr aria-selected="true"');
  expect(html).toMatch(/<div role="status" class="[^"]*not-empty:bg-pc-inset[^"]*"><\/div>/);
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
  expect(html).toContain('aria-label="Notifications"');
  expect(html).not.toContain("Queued before hydration");
});
