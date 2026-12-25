import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Checkbox } from "./Checkbox";
import {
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
} from "./Table";
import { losingOverrides } from "../test/overrides";

const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

const selectedFill =
  "[--pc-row-fill:color-mix(in_oklab,var(--color-pc-primary)_12%,var(--color-pc-surface))]";

function Invoices({ selected }: { selected?: string }) {
  return (
    <Table>
      <TableCaption>Invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {["Linden", "Harbour"].map((client) => (
          <TableRow
            key={client}
            selected={selected === undefined ? undefined : client === selected}
          >
            <TableCell>{client}</TableCell>
            <TableCell align="end">€96.00</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell align="end">€192.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

const row = (name: string) => screen.getByRole("row", { name: new RegExp(`^${name}`) });

it("is a table named by its caption, with column headers and its rows in head, body and foot", () => {
  render(<Invoices />);
  const table = screen.getByRole("table", { name: "Invoices" });
  const [head, body, foot] = within(table).getAllByRole("rowgroup") as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ];

  expect(
    within(head)
      .getAllByRole("columnheader")
      .map((th) => th.textContent),
  ).toEqual(["Client", "Amount"]);
  expect(screen.getByRole("columnheader", { name: "Client" })).toHaveAttribute("scope", "col");
  expect(within(body).getAllByRole("row")).toHaveLength(2);
  expect(foot.tagName).toBe("TFOOT");
  expect(foot).toHaveClass("font-medium");
});

it("passes each part's ref and other props to its own element", () => {
  const refs = {
    table: createRef<HTMLTableElement>(),
    caption: createRef<HTMLTableCaptionElement>(),
    thead: createRef<HTMLTableSectionElement>(),
    tbody: createRef<HTMLTableSectionElement>(),
    tfoot: createRef<HTMLTableSectionElement>(),
    tr: createRef<HTMLTableRowElement>(),
    th: createRef<HTMLTableCellElement>(),
    td: createRef<HTMLTableCellElement>(),
  };
  render(
    <Table ref={refs.table} data-track="table" className="min-w-96">
      <TableCaption ref={refs.caption} data-track="caption" className="sr-only">
        Orders
      </TableCaption>
      <TableHeader ref={refs.thead} data-track="thead">
        <TableRow>
          <TableHead ref={refs.th} data-track="th" scope="row" className="w-24">
            Order
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody ref={refs.tbody} data-track="tbody">
        <TableRow ref={refs.tr} data-track="tr" tabIndex={0} className="h-12">
          <TableCell ref={refs.td} data-track="td" colSpan={2} className="italic">
            #3100
          </TableCell>
        </TableRow>
      </TableBody>
      <TableFooter ref={refs.tfoot} data-track="tfoot" className="text-pc-fg-muted" />
    </Table>,
  );

  for (const [tag, ref] of Object.entries(refs)) {
    expect(ref.current?.tagName, tag).toBe(tag.toUpperCase());
    expect(ref.current, tag).toHaveAttribute("data-track", tag);
  }
  expect(refs.table.current).toHaveClass("min-w-96", "border-separate");
  expect(refs.caption.current).toHaveClass("sr-only", "pc-table-caption");
  expect(refs.th.current).toHaveAttribute("scope", "row");
  expect(refs.th.current).toHaveClass("w-24", "pc-table-cell");
  expect(refs.tr.current).toHaveAttribute("tabindex", "0");
  expect(refs.tr.current).toHaveClass("h-12");
  expect(refs.td.current).toHaveAttribute("colspan", "2");
  expect(refs.td.current).toHaveClass("italic", "border-t");
  expect(refs.tfoot.current).toHaveClass("text-pc-fg-muted", "font-medium");
});

it("aligns a column to its end with tabular figures, keeping the align prop off the element", () => {
  render(
    <Table>
      <TableBody>
        <TableRow>
          <TableCell>Linden</TableCell>
          <TableCell align="center">Paid</TableCell>
          <TableCell align="end">€96.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const [start, center, end] = screen.getAllByRole("cell");

  expect(start).toHaveClass("text-start");
  expect(start).not.toHaveClass("tabular-nums");
  expect(center).toHaveClass("text-center");
  expect(end).toHaveClass("text-end", "tabular-nums");
  for (const cell of [start, center, end]) expect(cell).not.toHaveAttribute("align");
});

it("sets its density and stripes through tokens a consumer's class can still override", async () => {
  render(
    <>
      <Table aria-label="Roomy" />
      <Table aria-label="Dense" density="compact" striped className="[--pc-table-cell-py:2px]">
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>#3100</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>,
  );
  const roomy = screen.getByRole("table", { name: "Roomy" });
  const dense = screen.getByRole("table", { name: "Dense" });
  const base = /@layer base \{([\s\S]*?)\n\}/.exec(tokens)?.[1] ?? "";

  expect(roomy).toHaveAttribute("data-pc-density", "comfortable");
  expect(roomy).not.toHaveAttribute("data-pc-striped");
  expect(dense).toHaveAttribute("data-pc-density", "compact");
  expect(dense).toHaveAttribute("data-pc-striped");
  expect(base).toMatch(/:root \{[^}]*--pc-table-cell-py: 0\.625rem;/);
  expect(base).toMatch(/:root \{[^}]*--pc-table-head-py: 0\.625rem;/);
  expect(base).toMatch(/\[data-pc-density="compact"\] \{\s*--pc-table-cell-py: 0\.25rem;\s*\}/);
  expect(base).toMatch(
    /\[data-pc-striped\] > tbody > tr:nth-child\(even\) \{\s*--pc-row-fill: color-mix\(in oklab, var\(--color-pc-inset\) 60%, var\(--color-pc-surface\)\);\s*\}/,
  );
  expect(await rules(dense.className.split(" "))).toContain("--pc-table-cell-py: 2px;");
  expect(screen.getByRole("cell")).toHaveClass("pc-table-cell");
  expect(await rules(screen.getByRole("cell").className.split(" "))).toContain(
    "padding: var(--pc-table-cell-py) calc(var(--spacing) * 3);",
  );
  expect(screen.getByRole("columnheader")).toHaveClass("pc-table-head");
  expect(await rules(screen.getByRole("columnheader").className.split(" "))).toContain(
    "padding: var(--pc-table-head-py) calc(var(--spacing) * 3);",
  );
  for (const table of [roomy, dense]) {
    expect(table.className).not.toMatch(/\[--pc-table-cell-py:(?!2px)/);
  }
});

it("scrolls inside a pane whose rim is drawn above the sticky header and the rows", async () => {
  render(<Invoices />);
  const scroller = screen.getByRole("table").parentElement as HTMLElement;
  const pane = scroller.parentElement as HTMLElement;
  const header = screen.getByRole("columnheader", { name: "Client" });

  expect(scroller).toHaveClass(
    "max-h-(--pc-table-max-height)",
    "scroll-pt-[calc(1rem+2*var(--pc-table-head-py)+1px)]",
    "overflow-auto",
    "rounded-[inherit]",
  );
  expect(pane).toHaveClass(
    "relative",
    "isolate",
    "bg-pc-surface",
    "after:shadow-pc-pane",
    "after:z-20",
  );
  expect(pane.className).not.toMatch(/(^| )shadow-/);
  expect(header).toHaveClass("pc-table-head", "top-0", "z-10", "bg-pc-surface");
  expect(screen.getByRole("table")).toHaveClass("border-separate", "border-spacing-0");

  const css = await rules(pane.className.split(" "));
  expect(css).toContain(
    ".after\\:pointer-events-none::after { content: var(--tw-content); pointer-events: none; }",
  );
  expect(css).toContain(".after\\:z-20::after { content: var(--tw-content); z-index: 20; }");
  expect(pane).toHaveClass("after:absolute", "after:inset-0", "after:rounded-[inherit]");
  expect(css).toMatch(/@media \(forced-colors: active\) \{ \.forced-colors\\:border \{/);
});

it("divides rows with a hairline, none above the first body row", async () => {
  render(<Invoices />);
  const cell = screen.getByRole("cell", { name: "Linden" });

  expect(screen.getByRole("columnheader", { name: "Client" })).toHaveClass(
    "border-b",
    "border-pc-fg/10",
  );
  expect(cell).toHaveClass("border-t", "border-pc-fg/10");
  expect(await rules(cell.className.split(" "))).toContain(
    "tbody > tr:first-child > .\\[tbody\\>tr\\:first-child\\>\\&\\]\\:border-t-0 { border-top-style: var(--tw-border-style); border-top-width: 0px; }",
  );
});

it("marks a selected row with the selected look, and lights only unselected body rows on hover", async () => {
  render(<Invoices selected="Harbour" />);
  const selected = row("Harbour");
  const other = row("Linden");
  const header = row("Client");

  expect(selected).toHaveAttribute("aria-selected", "true");
  expect(selected).toHaveClass("bg-(--pc-row-fill)", selectedFill, "forced-color-adjust-none");
  expect(selected).not.toHaveClass("bg-pc-raised");
  expect(selected).not.toHaveClass("[tbody>&]:hover:[--pc-row-fill:var(--color-pc-inset)]");
  expect(other).toHaveAttribute("aria-selected", "false");
  expect(other).toHaveClass("[tbody>&]:hover:[--pc-row-fill:var(--color-pc-inset)]");
  expect(other).not.toHaveClass("bg-pc-raised");
  expect(header).not.toHaveAttribute("aria-selected");

  const css = await rules([...selected.className.split(" "), ...other.className.split(" ")]);
  expect(css).toContain(
    "@media (hover: hover) { tbody > .\\[tbody\\>\\&\\]\\:hover\\:\\[--pc-row-fill\\:var\\(--color-pc-inset\\)\\]:hover { --pc-row-fill: var(--color-pc-inset); } }",
  );
  expect(css).toContain(".forced-color-adjust-none { forced-color-adjust: none; }");
  expect(css).toContain(
    "@media (forced-colors: active) { .forced-colors\\:bg-transparent { background-color: transparent; } .forced-colors\\:text-\\[HighlightText\\] { color: HighlightText; }",
  );
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]*\.forced-colors\\:shadow-\\\[inset_0_0_0_9999px_Highlight\\\] \{ --tw-shadow: inset 0 0 0 9999px var\(--tw-shadow-color, Highlight\);/,
  );
  expect(selected).not.toHaveClass("forced-colors:bg-[Highlight]");
});

it("rings a focused row inside its edge, in the system's text colour when colours are forced", async () => {
  render(<Invoices selected="Harbour" />);
  const classes = row("Linden").className.split(" ");
  const css = await rules(classes);

  expect(classes).not.toContain("outline-none");
  expect(css).toContain(
    ".focus-visible\\:outline-2:focus-visible { outline-style: var(--tw-outline-style); outline-width: 2px; }",
  );
  expect(css).toContain(
    ".focus-visible\\:-outline-offset-2:focus-visible { outline-offset: calc(2px * -1); }",
  );
  expect(css).toContain(
    ".forced-colors\\:focus-visible\\:outline-\\[CanvasText\\]:focus-visible { outline-color: CanvasText; }",
  );
});

it("pins a trailing column to the inline end on a surface that follows the row's fill", async () => {
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead sticky="end">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableCell>#3100</TableCell>
          <TableCell sticky="end">Open</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>#3101</TableCell>
          <TableCell sticky={undefined}>Open later</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const head = screen.getByRole("columnheader", { name: "Actions" });
  const cell = screen.getByRole("cell", { name: "Open" });
  const selected = row("#3100");
  const css = await rules([...cell.className.split(" "), ...selected.className.split(" ")]);

  expect(head).toHaveClass(
    "sticky",
    "pc-table-head",
    "top-0",
    "end-0",
    "z-10",
    "bg-pc-surface",
    "border-s",
  );
  expect(cell).toHaveClass(
    "sticky",
    "end-0",
    "border-s",
    "bg-(--pc-row-fill,var(--color-pc-surface))",
  );
  expect(screen.getByRole("cell", { name: "Open later" })).not.toHaveClass("sticky");
  expect(screen.getByRole("cell", { name: "#3100" })).not.toHaveClass("sticky");
  expect(selected).toHaveClass("bg-(--pc-row-fill)", selectedFill);
  expect(row("#3101")).toHaveClass("bg-(--pc-row-fill)");
  expect(css).toContain("background-color: var(--pc-row-fill,var(--color-pc-surface));");
  expect(css).toContain(".bg-\\(--pc-row-fill\\) { background-color: var(--pc-row-fill); }");
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* > \.sticky \{ background: linear-gradient\(Highlight,Highlight\) Canvas; \}/,
  );
});

it("sorts through a button that keeps the column's name and passes its ref and other props on", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead aria-sort="descending" align="end">
            <TableSortButton
              ref={ref}
              onClick={onClick}
              aria-description="Sort ascending"
              data-track="sort-total"
              className="italic"
            >
              Total
            </TableSortButton>
          </TableHead>
        </TableRow>
      </TableHeader>
    </Table>,
  );
  const button = screen.getByRole("button", { name: "Total" });

  expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  expect(ref.current).toBe(button);
  expect(button).toHaveAttribute("type", "button");
  expect(button).toHaveAttribute("aria-description", "Sort ascending");
  expect(button).toHaveAttribute("data-track", "sort-total");
  expect(button).toHaveClass(
    "italic",
    "align-top",
    "hover:text-pc-fg",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-2",
    "focus-visible:outline-pc-primary",
  );
  expect(button).not.toHaveClass("font-medium");
  await user.click(button);
  expect(onClick).toHaveBeenCalledOnce();

  const glyph = button.querySelector("svg") as SVGElement;
  const classes = [
    ...button.className.split(" "),
    ...(glyph.getAttribute("class") ?? "").split(" "),
  ];
  const css = await rules(classes);
  expect(glyph).toHaveAttribute("aria-hidden", "true");
  expect(css).toContain(".invisible { visibility: hidden; }");
  for (const state of ["ascending", "descending"]) {
    expect(css).toMatch(
      new RegExp(
        `th\\[aria-sort=${state}\\] \\.\\\\\\[th\\\\\\[aria-sort\\\\=${state}\\\\\\]_\\\\&\\\\\\]\\\\:visible \\{ visibility: visible; \\}`,
      ),
    );
  }
  expect(css).toMatch(/th\[aria-sort=descending\] [^{]*rotate-180 \{ rotate: 180deg; \}/);
  expect(css).not.toMatch(/th\[aria-sort=ascending\] [^{]*rotate-180/);
  expect(css).toContain(
    ".text-end > .\\[\\.text-end\\>\\&\\]\\:flex-row-reverse { flex-direction: row-reverse; }",
  );
});

it("top-aligns a cell's checkbox and a header's sort button so neither grows the row", async () => {
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox aria-label="Select all orders" />
          </TableHead>
          <TableHead>
            <TableSortButton>Order</TableSortButton>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <Checkbox aria-label="Select order #3100" />
          </TableCell>
          <TableCell>#3100</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const sort = screen.getByRole("button", { name: "Order" });

  expect(sort).toHaveClass("align-top");
  for (const name of ["Select all orders", "Select order #3100"]) {
    const label = screen.getByRole("checkbox", { name }).closest("label") as HTMLLabelElement;
    const cell = label.parentElement as HTMLElement;
    expect(cell.tagName).toMatch(/^T[HD]$/);
    expect(cell).toHaveClass("[&>label]:align-top");
    expect(await rules(cell.className.split(" "))).toMatch(
      /\.\\\[\\&\\>label\\\]\\:align-top > label \{ vertical-align: top; \}/,
    );
  }
});

it("announces the selection, without its actions, from a bar that collapses while empty", async () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(<TableSelectionBar ref={ref} data-track="bar" className="mb-2" />);
  const bar = ref.current as HTMLDivElement;
  const status = screen.getByRole("status");

  expect(status.parentElement).toBe(bar);
  expect(bar).toHaveAttribute("data-track", "bar");
  expect(bar).toHaveClass(
    "mb-2",
    "pc-table-selection-bar",
    "has-[>:not(:empty)]:bg-pc-inset",
    "has-[>:not(:empty)]:border",
    "has-[>:not(:empty)]:border-pc-fg/10",
    "has-[>:not(:empty)]:shadow-pc-well",
  );
  expect(bar.matches(":has(>:not(:empty))")).toBe(false);
  expect(await rules(["pc-table-selection-bar"])).toContain(
    "&:where(:has(> :not(:empty))) { padding: calc(var(--spacing) * 1.5) calc(",
  );

  rerender(
    <TableSelectionBar ref={ref} actions={<button type="button">Select all 24 orders</button>}>
      All 10 orders on this page are selected.
    </TableSelectionBar>,
  );
  expect(screen.getByRole("status")).toBe(status);
  expect(status).toHaveTextContent(/^All 10 orders on this page are selected\.$/);
  expect(bar).toContainElement(screen.getByRole("button", { name: "Select all 24 orders" }));
  expect(bar.matches(":has(>:not(:empty))")).toBe(true);
});

it("gives links and buttons in a selected row system colours when the system forces colours", async () => {
  render(
    <Table>
      <TableBody>
        <TableRow selected>
          <TableCell>
            <a href="#3100">#3100</a>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>#3101</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const selected = row("#3100");
  const css = await rules(selected.className.split(" "));

  expect(row("#3101").className).not.toMatch(/ButtonFace|LinkText|ButtonText/);
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* :is\(a, button\) \{ background-color: ButtonFace !important; \}/,
  );
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* a \{ color: LinkText !important; \}/,
  );
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* button \{ color: ButtonText !important; \}/,
  );
});

it("keeps a checkbox's mark and every focus ring readable in a selected row when colours are forced", async () => {
  render(
    <Table>
      <TableBody>
        <TableRow selected>
          <TableCell>
            <Checkbox aria-label="Select order #3100" defaultChecked />
          </TableCell>
          <TableCell>
            <button type="button">Open</button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const selected = row("Select order #3100");
  const box = screen.getByRole("checkbox").parentElement as HTMLElement;

  expect(box).toHaveClass("forced-color-adjust-auto");
  expect(await rules(box.className.split(" "))).toContain(
    ".forced-color-adjust-auto { forced-color-adjust: auto; }",
  );
  expect(selected).toHaveClass("forced-color-adjust-none");
  const css = await rules(selected.className.split(" "));
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* :focus-visible \{ outline-color: HighlightText; \}/,
  );
  expect(css).toMatch(
    /\.forced-colors\\:focus-visible\\:outline-\\\[HighlightText\\\]:focus-visible \{ outline-color: HighlightText; \}/,
  );
  expect(css).not.toContain("CanvasText");
});

it("says what the table holds in a status line, or an alert when it failed, beside or inside the table", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(
    <TableState ref={ref} data-track="state" role="presentation" className="py-2">
      No orders yet.
    </TableState>,
  );
  const line = screen.getByRole("status");

  expect(ref.current).toBe(line);
  expect(line).toHaveTextContent("No orders yet.");
  expect(line).toHaveAttribute("data-track", "state");
  expect(line).toHaveClass("text-pc-fg-muted", "py-2");
  expect(line.className.endsWith("py-2")).toBe(true);

  rerender(
    <TableState ref={ref} error>
      Orders could not be loaded.
    </TableState>,
  );
  expect(screen.getByRole("alert")).toBe(ref.current);
  expect(ref.current).toHaveClass("text-pc-danger");
  expect(ref.current).not.toHaveClass("text-pc-fg-muted");
});

it("spans a state line across the body's columns in a row that never lights up", () => {
  render(
    <Table>
      <TableBody>
        <TableStateRow colSpan={4} data-track="empty" error>
          Orders could not be loaded.
        </TableStateRow>
      </TableBody>
    </Table>,
  );
  const alert = screen.getByRole("alert");
  const cell = alert.parentElement as HTMLTableCellElement;
  const tr = cell.parentElement as HTMLTableRowElement;

  expect(cell.tagName).toBe("TD");
  expect(cell.colSpan).toBe(4);
  expect(tr).toHaveAttribute("data-track", "empty");
  expect(tr).not.toHaveAttribute("class");
});

it("draws skeleton rows hidden from assistive tech, pulsing only when motion is welcome", async () => {
  render(
    <Table aria-busy="true">
      <TableBody>
        <TableSkeletonRows rows={3} columns={2} />
      </TableBody>
    </Table>,
  );
  const rows = [...document.querySelectorAll("tbody > tr")];

  expect(rows).toHaveLength(3);
  for (const tr of rows) {
    expect(tr).toHaveAttribute("aria-hidden", "true");
    expect(tr).not.toHaveAttribute("class");
    expect(tr.children).toHaveLength(2);
  }
  const block = rows[0]?.querySelector("td > span") as HTMLElement;
  expect(block).toHaveClass("motion-safe:animate-pulse", "bg-pc-fg/10");
  expect(await rules(block.className.split(" "))).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:bg-\\\[GrayText\\\] \{ background-color: GrayText; \}/,
  );
  expect(screen.queryAllByRole("row")).toHaveLength(0);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <TableSelectionBar data-testid="bar">All selected</TableSelectionBar>
      <TableState error>Failed</TableState>
      <Table>
        <TableCaption>Orders</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSortButton>Order</TableSortButton>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>#1</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>,
  );

  expect(await losingOverrides(screen.getByTestId("bar"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("alert"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("table"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("caption"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("columnheader"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("button"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("cell"))).toEqual([]);
});

it("lays a row header out as its row's first cell, on the row's own colour", () => {
  render(
    <table>
      <tbody>
        <TableRow selected>
          <TableHead scope="row">Ada</TableHead>
          <TableCell>Oslo</TableCell>
        </TableRow>
        <TableRow>
          <TableHead scope="row" sticky="end">
            Ben
          </TableHead>
        </TableRow>
      </tbody>
    </table>,
  );
  const ada = screen.getByRole("rowheader", { name: "Ada" });

  expect(ada).toHaveClass(...screen.getByRole("cell").classList, "font-medium");
  expect(ada).not.toHaveClass("sticky");
  expect(ada.className).not.toMatch(/\bbg-|text-pc-fg-muted|pc-table-head|top-0/);
  expect(screen.getByRole("rowheader", { name: "Ben" })).toHaveClass(
    "sticky",
    "end-0",
    "bg-(--pc-row-fill,var(--color-pc-surface))",
  );
});

it("lines a number column up on its last digit in either reading direction", () => {
  render(
    <table>
      <thead>
        <tr>
          <TableHead align="number" aria-sort="descending">
            <TableSortButton>Total</TableSortButton>
          </TableHead>
        </tr>
      </thead>
      <tbody>
        <tr>
          <TableCell align="number">96.00</TableCell>
        </tr>
      </tbody>
    </table>,
  );

  for (const cell of [screen.getByRole("columnheader"), screen.getByRole("cell")]) {
    expect(cell).toHaveClass("text-right", "tabular-nums");
    expect(cell).not.toHaveAttribute("align");
  }
});

it("keeps a figure's sign and unit in place in right-to-left text", () => {
  render(
    <table dir="rtl">
      <tbody>
        <tr>
          <TableCell align="number">-€96.00</TableCell>
          <TableCell align="end">-€96.00</TableCell>
        </tr>
      </tbody>
    </table>,
  );
  const [number, end] = screen.getAllByRole("cell");

  expect(number?.firstElementChild).toHaveAttribute("dir", "ltr");
  expect(number?.firstElementChild?.tagName).toBe("BDI");
  expect(end?.firstElementChild).toBeNull();
});

it("takes its parent's height and scrolls inside it when asked to fill", () => {
  const { rerender } = render(<Table fill aria-label="Jobs" />);
  const table = screen.getByRole("table");
  const pane = table.parentElement as HTMLElement;

  expect(pane.parentElement).toHaveClass("flex", "h-full", "min-h-0", "flex-col");
  expect(pane).toHaveClass("min-h-0", "flex-1");
  expect(table).not.toHaveAttribute("fill");
  rerender(<Table aria-label="Jobs" />);
  expect(pane.parentElement).not.toHaveClass("h-full");
});

it("puts a number column's sort arrow left of its label whichever way the page reads", () => {
  render(
    <table>
      <thead>
        <tr>
          <TableHead align="number">
            <TableSortButton>Total</TableSortButton>
          </TableHead>
        </tr>
      </thead>
    </table>,
  );
  const button = screen.getByRole("button", { name: "Total" });

  expect(button).toHaveClass("[.text-right>&]:relative", "[.text-right>&]:pl-4");
  expect(button.querySelector("svg")).toHaveClass(
    "[.text-right>*>&]:absolute",
    "[.text-right>*>&]:left-0",
  );
});

it("draws a focused row's ring across its pinned cell", () => {
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead sticky="end">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow tabIndex={0}>
          <TableCell sticky="end">Open</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const ring = "[tr:focus-visible>&]:after:block";

  expect(screen.getByRole("cell")).toHaveClass(ring, "after:border-pc-primary");
  expect(screen.getByRole("columnheader")).not.toHaveClass(ring);
});
