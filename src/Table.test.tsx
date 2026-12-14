import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import { compile } from "tailwindcss";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table";

const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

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
  expect(refs.caption.current).toHaveClass("sr-only", "text-pc-label");
  expect(refs.th.current).toHaveAttribute("scope", "row");
  expect(refs.th.current).toHaveClass("w-24", "sticky");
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
  expect(base).toMatch(/\[data-pc-density="compact"\] \{\s*--pc-table-cell-py: 0\.25rem;\s*\}/);
  expect(base).toMatch(
    /\[data-pc-striped\] > tbody > tr:nth-child\(even\) \{\s*--pc-row-fill: color-mix\(in oklab, var\(--color-pc-inset\) 60%, var\(--color-pc-surface\)\);\s*\}/,
  );
  expect(await rules(dense.className.split(" "))).toContain("--pc-table-cell-py: 2px;");
  for (const cell of [screen.getByRole("columnheader"), screen.getByRole("cell")]) {
    expect(cell).toHaveClass("py-(--pc-table-cell-py)");
    expect(await rules(cell.className.split(" "))).toContain(
      "padding-block: var(--pc-table-cell-py);",
    );
  }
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
    "scroll-pt-[calc(1rem+2*var(--pc-table-cell-py)+1px)]",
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
  expect(header).toHaveClass("sticky", "top-0", "z-10", "bg-pc-surface");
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

it("marks a selected row with the shared selected look, and lights only unselected body rows on hover", async () => {
  render(<Invoices selected="Harbour" />);
  const selected = row("Harbour");
  const other = row("Linden");
  const header = row("Client");

  expect(selected).toHaveAttribute("aria-selected", "true");
  expect(selected).toHaveClass("bg-pc-raised", "shadow-pc-raised", "forced-color-adjust-none");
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
    "@media (forced-colors: active) { .forced-colors\\:bg-\\[SelectedItem\\] { background-color: SelectedItem; } .forced-colors\\:text-\\[SelectedItemText\\] { color: SelectedItemText; }",
  );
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

  expect(head).toHaveClass("sticky", "top-0", "end-0", "z-10", "bg-pc-surface", "border-s");
  expect(cell).toHaveClass(
    "sticky",
    "end-0",
    "border-s",
    "bg-(--pc-row-fill,var(--color-pc-surface))",
  );
  expect(screen.getByRole("cell", { name: "Open later" })).not.toHaveClass("sticky");
  expect(screen.getByRole("cell", { name: "#3100" })).not.toHaveClass("sticky");
  expect(selected).toHaveClass("bg-(--pc-row-fill)", "[--pc-row-fill:var(--color-pc-raised)]");
  expect(row("#3101")).toHaveClass("bg-(--pc-row-fill)");
  expect(css).toContain("background-color: var(--pc-row-fill,var(--color-pc-surface));");
  expect(css).toContain(".bg-\\(--pc-row-fill\\) { background-color: var(--pc-row-fill); }");
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{[^@]* \.forced-colors\\:\\\[--pc-row-fill\\:SelectedItem\\\] \{ --pc-row-fill: SelectedItem; \}/,
  );
});
