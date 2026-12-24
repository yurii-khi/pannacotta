import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Hard } from "./Hard";

const line = (label: "Key" | "Focus" | "Live") => {
  const readout = screen.getByRole("region", { name: "What the page tells assistive technology" });
  return within(readout).getByText(label, { selector: "dt" }).nextElementSibling as HTMLElement;
};

const reads = (label: "Key" | "Focus" | "Live", text: string | RegExp) =>
  waitFor(() => expect(line(label)).toHaveTextContent(text));

const item = (name: string | RegExp) => screen.getByRole("treeitem", { name });

const row = (name: string | RegExp) => screen.getByRole("row", { name });

const focus = (element: HTMLElement) => act(() => element.focus());

async function open() {
  const user = userEvent.setup();
  const view = render(<Hard initialTheme="light" />);
  await screen.findByText("148 records in SH/1/2/1");
  return { user, ...view };
}

async function openGrid() {
  const page = await open();
  focus(row(/^SH\/1\/2\/1\/001/));
  return page;
}

const selectedRows = () => screen.queryAllByRole("row", { selected: true });

it("has one heading, one main, and names its tree, grid and readout", async () => {
  await open();

  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getByRole("tree", { name: "Series" })).toBeInTheDocument();
  expect(screen.getByRole("grid", { name: "Letters received" })).toHaveAttribute(
    "aria-rowcount",
    "149",
  );
  expect(line("Key")).toHaveTextContent("None pressed yet");
  expect(line("Focus")).toHaveTextContent("Nothing on the page");
});

it("loads a branch from the keyboard, showing and reading its busy state", async () => {
  const { user } = await open();
  focus(item(/^Shipping registers/));

  await user.keyboard("{ArrowRight}");

  expect(item(/^Shipping registers/)).toHaveAttribute("aria-busy", "true");
  expect(item("Loading")).toBeInTheDocument();
  await reads("Key", "→Opened and marked busy “Shipping registers 444”");
  await reads(
    "Focus",
    "treeitemShipping registers 444expanded, not selected, busy, level 1, 2 of 5",
  );
  await reads("Live", "Loading Shipping registers");

  await user.keyboard("{ArrowRight}");
  expect(item("Loading")).toHaveFocus();

  await waitFor(() => expect(item(/^Arrivals/)).toHaveFocus());
  await reads("Live", "Shipping registers loaded, 3 series");
  await reads("Key", "Moved to “Loading”");
});

it("retries a branch that could not be loaded, keeping focus throughout", async () => {
  const { user } = await open();
  focus(item(/^Customs House/));

  await user.keyboard("{ArrowRight}");
  const retry = await screen.findByRole("treeitem", { name: "Not loaded, try again" });
  await user.keyboard("{ArrowRight}{Enter}");

  expect(retry).toHaveFocus();
  await reads("Key", "Marked busy “Customs House 78”");
  await waitFor(() => expect(item(/^Tariff books/)).toHaveFocus());
});

it("shows the records of the chosen series and says when there are none", async () => {
  const { user } = await open();
  focus(item(/^Minutes/));

  await user.keyboard("{Enter}");

  expect(screen.getByRole("grid", { name: "Minutes" })).toHaveAttribute("aria-busy", "true");
  expect(await screen.findByText("96 records in SH/1/1")).toBeInTheDocument();
  expect(row("SH/1/1/001 Minutes, January 1866")).toBeInTheDocument();

  focus(item(/^Photographs/));
  await user.keyboard("{ArrowRight}");
  await user.click(await screen.findByRole("treeitem", { name: /^Loose prints/ }));
  expect(await screen.findByText("Nothing catalogued here yet")).toBeInTheDocument();
});

it("selects, extends and clears rows from the keyboard", async () => {
  const { user } = await openGrid();

  await user.keyboard("{ArrowDown} ");
  expect(selectedRows()).toEqual([row(/^SH\/1\/2\/1\/002/)]);

  await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
  expect(selectedRows()).toHaveLength(3);
  await reads("Key", "Shift↓Selected and moved to “SH/1/2/1/004");
  await reads("Live", "3 records selected");

  await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
  expect(selectedRows()).toHaveLength(2);

  await user.keyboard("{Control>}a{/Control}");
  expect(selectedRows()).toHaveLength(25);

  await user.keyboard("{Escape}");
  expect(selectedRows()).toHaveLength(0);
  await reads("Key", "EscUnselected 25 rows");
  expect(row(/^SH\/1\/2\/1\/003/)).toHaveFocus();
});

it("selects a range with a shift-click", async () => {
  const { user } = await open();

  await user.click(screen.getByRole("checkbox", { name: "Select SH/1/2/1/002" }));
  await user.keyboard("{Shift>}");
  await user.click(screen.getByRole("checkbox", { name: "Select SH/1/2/1/006" }));
  await user.keyboard("{/Shift}");

  expect(selectedRows()).toHaveLength(5);
});

it("is one tab stop, with arrows reaching the header and the controls in a row", async () => {
  const { user } = await openGrid();
  const grid = screen.getByRole("grid");

  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("checkbox", { name: "Select SH/1/2/1/001" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Details of SH/1/2/1/001" })).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(screen.getByRole("button", { name: "Details of SH/1/2/1/002" })).toHaveFocus();
  expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

  await user.tab();
  expect(screen.getByRole("combobox", { name: "Rows" })).toHaveFocus();
  await reads("Focus", "comboboxRowsopen or closed unknown, value “25”");
  await user.tab({ shift: true });
  expect(screen.getByRole("button", { name: "Details of SH/1/2/1/002" })).toHaveFocus();
});

it("sorts from the keyboard and reads the new order", async () => {
  const { user } = await openGrid();

  await user.keyboard("{ArrowUp}{ArrowRight}{ArrowRight}{Enter}");

  expect(screen.getByRole("columnheader", { name: "Title" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await reads("Key", "EnterSorted by “Title”, ascending");
  await reads("Focus", "buttonTitlecolumn sorted ascending, described as “Sort descending”");
});

it("turns the page from the grid and stops at the ends", async () => {
  const { user } = await openGrid();

  await user.keyboard("{PageUp}");
  await reads("Key", "PageUpNo change in focus or state");

  await user.keyboard("{PageDown}");
  expect(row(/^SH\/1\/2\/1\/026/)).toHaveFocus();
  expect(screen.getByText("26–50 of 148")).toBeInTheDocument();
  await reads("Focus", "not selected, row 27 of 149");
});

it("requests the open records of a selection, leaves out restricted ones, and undoes", async () => {
  const { user } = await openGrid();

  await user.keyboard("{Control>}a{/Control}");
  await user.click(screen.getByRole("button", { name: "Select all 148" }));
  expect(
    screen.getByText("148 records selected", { selector: "[role=status] *" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Request" }));

  expect(
    screen.getByText("134 records requested, 14 restricted, left out", {
      selector: "[role=status] *",
    }),
  ).toBeInTheDocument();
  expect(row(/^SH\/1\/2\/1\/001/)).toHaveFocus();
  expect(within(row(/^SH\/1\/2\/1\/001/)).getByText("Requested")).toBeInTheDocument();
  expect(within(row(/^SH\/1\/2\/1\/005/)).getByText("Restricted")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(screen.queryByText("Requested")).not.toBeInTheDocument();
});

it("opens a record's details with Enter and gives focus back on Escape", async () => {
  const { user } = await openGrid();

  await user.keyboard("{Enter}");
  const details = await screen.findByRole("dialog", { name: "Details of SH/1/2/1/001" });
  await waitFor(() =>
    expect(within(details).getByRole("button", { name: "Request record" })).toHaveFocus(),
  );
  await reads("Key", "Opened the dialog “Details of SH/1/2/1/001”, moved to “Request record”");
  await user.keyboard("{Enter}{Escape}");

  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Details of SH/1/2/1/001" })).toHaveFocus(),
  );
  expect(within(row(/^SH\/1\/2\/1\/001/)).getByText("Requested")).toBeInTheDocument();
});

describe("in right-to-left text", () => {
  let style: HTMLStyleElement;

  beforeEach(() => {
    style = document.createElement("style");
    style.textContent = "[dir=rtl], [dir=rtl] * { direction: rtl }";
    document.head.append(style);
  });

  afterEach(() => style.remove());

  it("swaps the arrows in the tree and the grid", async () => {
    const { user } = await open();
    await user.click(screen.getByRole("button", { name: "RTL" }));
    expect(document.documentElement).toHaveAttribute("dir", "rtl");

    focus(item(/^Correspondence/));
    await user.keyboard("{ArrowRight}");
    await reads("Key", "→Closed “Correspondence 281”");
    await user.keyboard("{ArrowLeft}");
    await reads("Key", "←Opened “Correspondence 281”");

    focus(row(/^SH\/1\/2\/1\/001/));
    await user.keyboard("{ArrowLeft}");
    await reads("Focus", "checkboxSelect SH/1/2/1/001not checked");
    await user.keyboard("{ArrowRight}");
    await reads("Focus", "rowSH/1/2/1/001");
  });
});

it("switches theme for the whole page and restores it on leaving", async () => {
  const { user, unmount } = await open();

  await user.click(screen.getByRole("button", { name: "Dark" }));
  expect(document.documentElement).toHaveClass("dark");

  unmount();
  expect(document.documentElement).not.toHaveClass("dark");
  expect(document.documentElement).not.toHaveAttribute("dir");
});

it("reads the same name for every tab stop as the accessibility rules give", async () => {
  const { user } = await open();
  const seen: string[] = [];

  for (let step = 0; step < 12; step += 1) {
    await user.tab();
    const focused = document.activeElement as HTMLElement;
    if (focused === document.body) break;
    const name = await waitFor(() => {
      const read = line("Focus").querySelector("bdi")?.textContent ?? "";
      expect(focused).toHaveAccessibleName(read);
      return read;
    });
    seen.push(name);
  }

  expect(seen).toEqual([
    "Keys",
    "Series",
    "LTR",
    "RTL",
    "Light",
    "Dark",
    "Letters received 148",
    expect.stringMatching(/^SH\/1\/2\/1\/001 From the pilot station/),
    "Rows",
    "Previous",
    "Next",
  ]);
});

it("does not credit a key with what a click did", async () => {
  const { user } = await open();

  await user.keyboard("{Escape}");
  await user.click(item(/^Minutes/));
  await reads("Focus", "Minutes 96");

  expect(line("Key")).toHaveTextContent("EscNo change in focus or state");
});

it("closes the series list on a small screen once a series is chosen", async () => {
  const { user } = await open();
  const toggle = screen.getByRole("button", { name: "Series" });

  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  await user.click(item(/^Minutes/));

  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveFocus();
});
