import { act, render, screen } from "@testing-library/react";
import { Dialog } from "./Dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./Table";

let measure: () => void;
const observe = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        measure = callback;
      }
      observe = observe;
      disconnect() {}
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

function overflow(pane: Element, height: number) {
  Object.defineProperty(pane, "clientHeight", { configurable: true, value: 100 });
  Object.defineProperty(pane, "scrollHeight", { configurable: true, value: height });
  act(() => measure());
}

function Orders({ action = false, busy = false }: { action?: boolean; busy?: boolean }) {
  return (
    <Table aria-label="Orders">
      <TableBody>
        <TableRow>
          <TableCell>
            <input type="hidden" name="id" value="3100" />
            {action ? (
              <button type="button" disabled={busy}>
                Open
              </button>
            ) : (
              "#3100"
            )}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

it("makes a table a tab stop only while its pane scrolls and holds nothing to focus", async () => {
  const { rerender } = render(<Orders />);
  const table = screen.getByRole("table", { name: "Orders" });
  const pane = table.parentElement as HTMLElement;
  expect(table).not.toHaveAttribute("tabindex");

  overflow(pane, 300);
  expect(table).toHaveAttribute("tabindex", "0");
  expect(pane.parentElement).toHaveClass(
    "after:z-20",
    "has-[>div>table:focus-visible]:after:outline-2",
    "has-[>div>table:focus-visible]:after:-outline-offset-2",
    "has-[>div>table:focus-visible]:after:outline-pc-primary",
  );

  rerender(<Orders action />);
  await vi.waitFor(() => expect(table).not.toHaveAttribute("tabindex"));

  screen.getByRole("button").hidden = true;
  await vi.waitFor(() => expect(table).toHaveAttribute("tabindex", "0"));
  screen.getByRole("button", { hidden: true }).hidden = false;
  await vi.waitFor(() => expect(table).not.toHaveAttribute("tabindex"));

  rerender(<Orders action busy />);
  await vi.waitFor(() => expect(table).toHaveAttribute("tabindex", "0"));
  overflow(pane, 100);
  expect(table).not.toHaveAttribute("tabindex");
});

it.each([
  ["a hidden button", <button key="hidden" type="button" hidden />],
  ["a button Tab skips", <button key="skipped" type="button" tabIndex={-1} />],
  ["an inert link", <a key="inert" href="#3100" inert aria-label="Open" />],
  [
    "a disabled fieldset",
    <fieldset key="fieldset" disabled>
      <input aria-label="Name" />
    </fieldset>,
  ],
  [
    "a closed dialog",
    <Dialog key="dialog" open={false} onOpenChange={() => {}} aria-label="Edit">
      <button type="button">Save</button>
    </Dialog>,
  ],
])("keeps a scrolling table a tab stop when all it holds is %s", (_, content) => {
  render(
    <Table aria-label="Orders">
      <TableBody>
        <TableRow>
          <TableCell>{content}</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  );
  const table = screen.getByRole("table", { name: "Orders" });

  overflow(table.parentElement as HTMLElement, 300);
  expect(table).toHaveAttribute("tabindex", "0");
});

it("makes a dialog's body a tab stop while it scrolls and holds nothing to focus", () => {
  render(
    <Dialog open onOpenChange={() => {}} aria-label="Terms">
      <p>Long text</p>
    </Dialog>,
  );
  const body = screen.getByText("Long text").parentElement as HTMLElement;

  expect(body).toHaveClass("min-h-0", "flex-1", "overflow-auto");
  overflow(body, 300);
  expect(body).toHaveAttribute("tabindex", "0");
  expect(body).toHaveClass("focus-visible:outline-2");
});

it("does without ResizeObserver, as in a server or a bare test page", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  render(<Orders />);

  expect(screen.getByRole("table")).not.toHaveAttribute("tabindex");
});

it("keeps focus clear of a pinned column, without a jump for the column itself", async () => {
  const view = (pinned: "end" | undefined) => (
    <Table aria-label="Orders">
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead sticky={pinned}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <a href="#3100">#3100</a>
          </TableCell>
          <TableCell sticky={pinned}>
            <button type="button">Refund</button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
  const { rerender } = render(view("end"));
  const pane = screen.getByRole("table").parentElement as HTMLElement;
  const pinned = screen.getByRole("columnheader", { name: "Actions" });
  Object.defineProperty(pinned, "offsetWidth", { value: 120 });
  expect(observe).toHaveBeenCalledWith(pinned);

  act(() => measure());
  expect(pane.style.getPropertyValue("--pc-table-pinned")).toBe("120px");
  expect(pane).toHaveClass(
    "scroll-pe-(--pc-table-pinned)",
    "[&_[data-pc-pinned]_*]:-scroll-me-(--pc-table-pinned)",
  );
  expect(screen.getByRole("link").closest("[data-pc-pinned]")).toBeNull();
  expect(screen.getByRole("button").closest("[data-pc-pinned]")).not.toBeNull();

  rerender(view(undefined));
  await vi.waitFor(() => expect(pane.style.getPropertyValue("--pc-table-pinned")).toBe(""));
});
