import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "../src";
import { Desk } from "./Desk";

const today = "2026-03-12";

afterEach(() => {
  act(() => toast.dismiss());
  vi.unstubAllGlobals();
});

function open({ phone = false } = {}) {
  if (phone) {
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
  }
  render(<Desk initialTheme="light" today={today} />);
  return userEvent.setup();
}

const grid = () => screen.getByRole("grid");
const rows = () => within(grid()).getAllByRole("row").slice(1);
const row = (name: RegExp) => within(grid()).getByRole("row", { name });
const selectedRows = () => within(grid()).queryAllByRole("row", { selected: true });
const details = () => screen.getByRole("region", { name: "Details" });
const list = (name: RegExp) => screen.getByRole("treeitem", { name });

it("opens on every job, the most urgent first, with one job's details beside the list", () => {
  open();

  expect(screen.getByRole("heading", { level: 1, name: "All jobs" })).toBeInTheDocument();
  expect(rows()).toHaveLength(32);
  expect(rows()[0]).toHaveTextContent("Playbill");
  expect(rows()[0]).toHaveTextContent("2 days late");
  expect(selectedRows()).toEqual([row(/Appointment cards/)]);
  expect(within(details()).getByRole("textbox", { name: "Job" })).toHaveValue("Appointment cards");
});

it("filters by list and by search, and offers a way back from an empty result", async () => {
  const user = open();

  await user.click(list(/^On hold/));
  expect(screen.getByRole("heading", { level: 1, name: "On hold" })).toBeInTheDocument();
  expect(rows()).toHaveLength(3);
  expect(selectedRows()).toHaveLength(0);
  expect(within(details()).getByText(/Select a job/)).toBeInTheDocument();

  await user.type(screen.getByRole("searchbox", { name: "Search jobs" }), "brewery tap");
  expect(rows()).toEqual([row(/Tap badges/)]);

  await user.type(screen.getByRole("searchbox", { name: "Search jobs" }), "x");
  await user.click(screen.getByRole("button", { name: "Show all jobs" }));
  expect(rows()).toHaveLength(32);
});

it("sorts numbers by value and reverses on a second press", async () => {
  const user = open();
  const quantity = within(grid()).getByRole("button", { name: "Quantity" });

  await user.click(quantity);
  expect(quantity.closest("th")).toHaveAttribute("aria-sort", "ascending");
  expect(rows()[0]).toHaveTextContent("Window poster");

  await user.click(quantity);
  expect(quantity.closest("th")).toHaveAttribute("aria-sort", "descending");
  expect(rows()[0]).toHaveTextContent("Seed packets");
});

it("extends the selection with Shift and Ctrl, and edits all of it at once", async () => {
  const user = open();

  await user.click(row(/Playbill/));
  await user.keyboard("{Shift>}");
  await user.click(row(/Window poster/));
  await user.keyboard("{/Shift}{Control>}");
  await user.click(row(/Lunch menu/));
  await user.keyboard("{/Control}");

  expect(selectedRows()).toHaveLength(4);
  expect(within(details()).getByRole("heading", { name: "4 jobs" })).toBeInTheDocument();
  const stage = within(details()).getByRole("combobox", { name: "Stage" });
  expect(stage).toHaveDisplayValue("Mixed");

  await user.selectOptions(stage, "On hold");

  expect(selectedRows().map((item) => within(item).getByText("On hold"))).toHaveLength(4);
  expect(list(/^On hold/)).toHaveAccessibleName("On hold 7");
});

it("writes edits into the table and works out the sheets", async () => {
  const user = open();
  const name = within(details()).getByRole("textbox", { name: "Job" });
  const quantity = within(details()).getByRole("spinbutton", { name: "Quantity" });

  await user.clear(name);
  await user.type(name, "Visit cards{Enter}");
  expect(name).toHaveFocus();
  await user.clear(quantity);
  await user.type(quantity, "210");
  await user.tab();

  expect(row(/Visit cards/)).toHaveTextContent("21010");
  expect(within(details()).getByText("21 up, 10 sheets")).toBeInTheDocument();
});

it("refuses a wrong quantity, and Escape brings the old one back", async () => {
  const user = open();
  const quantity = within(details()).getByRole("spinbutton", { name: "Quantity" });

  await user.clear(quantity);
  await user.type(quantity, "0{Enter}");
  expect(quantity).toBeInvalid();
  expect(quantity).toHaveAccessibleDescription("Enter 1 to 100,000");
  expect(row(/Appointment cards/)).toHaveTextContent("2,000");

  await user.keyboard("{Escape}");
  expect(quantity).toHaveValue(2000);
  expect(quantity).toHaveFocus();

  await user.keyboard("{Escape}");
  expect(row(/Appointment cards/)).toHaveFocus();
});

it("says when a piece is larger than its sheet or a running job has no press", async () => {
  const user = open();
  await user.click(row(/Exhibition poster/));

  await user.selectOptions(within(details()).getByRole("combobox", { name: "Press" }), "Digital 1");
  expect(within(details()).getByText("Does not fit")).toBeInTheDocument();
  expect(within(details()).getByRole("spinbutton", { name: "Width, mm" })).toBeInvalid();

  const press = within(details()).getByRole("combobox", { name: "Press" });
  await user.selectOptions(press, "No press");
  expect(press).toHaveAccessibleDescription("Choose a press");
});

it("deletes after a confirmation, moves on to the next job and can undo", async () => {
  const user = open();
  await user.click(row(/Object labels/));

  await user.keyboard("{Delete}");
  await user.click(
    within(screen.getByRole("dialog", { name: "Delete this job?" })).getByRole("button", {
      name: "Cancel",
    }),
  );
  expect(rows()).toHaveLength(32);

  await user.click(screen.getByRole("button", { name: "Delete" }));
  await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));

  expect(rows()).toHaveLength(31);
  expect(selectedRows()).toEqual([row(/Window poster/)]);
  expect(row(/Window poster/)).toHaveFocus();
  expect(screen.getByText("Object labels deleted")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(rows()).toHaveLength(32);
  expect(selectedRows()).toEqual([row(/Object labels/)]);
});

it("works from the keyboard through all three panes", async () => {
  const user = open();
  act(() => row(/Appointment cards/).focus());

  await user.keyboard("{ArrowUp}");
  expect(selectedRows()).toEqual([row(/Lunch menu/)]);
  await user.keyboard("{Shift>}{ArrowUp}{ArrowUp}{/Shift}");
  expect(selectedRows()).toHaveLength(3);
  await user.keyboard("{Control>}{ArrowUp}{/Control} ");
  expect(selectedRows()).toHaveLength(4);
  await user.keyboard("{Control>}a{/Control}");
  expect(selectedRows()).toHaveLength(32);

  await user.keyboard("{Home}{Enter}");
  expect(within(details()).getByRole("textbox", { name: "Job" })).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(row(/Playbill/)).toHaveFocus();

  await user.keyboard("{Shift>}{F6}{/Shift}");
  expect(list(/^All jobs/)).toHaveFocus();
  await user.keyboard("{Shift>}{F6}{/Shift}");
  expect(within(details()).getByRole("textbox", { name: "Job" })).toHaveFocus();
});

it("moves along the column headers with the arrow keys", async () => {
  const user = open();
  const heading = (name: string) => within(grid()).getByRole("button", { name });

  act(() => heading("Job").focus());
  await user.keyboard("{ArrowRight}{Enter}");

  expect(heading("Client")).toHaveFocus();
  expect(heading("Client").closest("th")).toHaveAttribute("aria-sort", "ascending");
  expect(heading("Job")).toHaveAttribute("tabindex", "-1");
});

it("adds a job ready to be named, and copies the selected one", async () => {
  const user = open();

  await user.click(screen.getByRole("button", { name: "Duplicate" }));
  expect(selectedRows()).toEqual([row(/Appointment cards, reprint/)]);

  await user.click(list(/^Late/));
  await user.click(screen.getByRole("button", { name: "New job" }));
  await user.keyboard("Door hangers{Enter}");

  expect(rows()).toHaveLength(34);
  expect(selectedRows()).toEqual([row(/4215 Door hangers/)]);
});

it("hides and shows the side panes", async () => {
  const user = open();

  await user.click(screen.getByRole("button", { name: "Job lists" }));
  expect(screen.queryByRole("tree")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Details" }));
  expect(screen.queryByRole("region", { name: "Details" })).not.toBeInTheDocument();

  await user.dblClick(row(/Lunch menu/));
  expect(within(details()).getByRole("textbox", { name: "Job" })).toHaveValue("Lunch menu");
});

it("shows the details as a view of their own on a phone", async () => {
  const user = open({ phone: true });
  expect(screen.queryByRole("region", { name: "Details" })).not.toBeInTheDocument();

  await user.click(row(/Lunch menu/));
  const view = screen.getByRole("dialog", { name: "Job 4182" });
  await user.selectOptions(within(view).getByRole("combobox", { name: "Stage" }), "Finishing");
  await user.click(within(view).getByRole("button", { name: "Close details" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(row(/Lunch menu/)).toHaveTextContent("Finishing");
});

it("opens the lists in a drawer on a phone and closes it on a choice", async () => {
  const user = open({ phone: true });

  await user.click(screen.getByRole("button", { name: "Job lists" }));
  await user.click(
    within(screen.getByRole("dialog", { name: "Job lists" })).getByText("Letterpress"),
  );

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: "Letterpress" })).toBeInTheDocument();
  expect(rows()).toHaveLength(3);
});

it("picks several jobs with checkboxes on a phone", async () => {
  const user = open({ phone: true });

  await user.click(screen.getByRole("button", { name: "Select" }));
  await user.click(row(/Playbill/));
  await user.click(screen.getByRole("checkbox", { name: "Select Lunch menu" }));
  expect(screen.getByRole("checkbox", { name: "Select Playbill" })).toBeChecked();
  expect(screen.getByRole("checkbox", { name: "Select all jobs" })).toBePartiallyChecked();

  await user.click(screen.getByRole("button", { name: "Delete 2" }));
  await user.click(
    within(screen.getByRole("dialog", { name: "Delete 2 jobs?" })).getByRole("button", {
      name: "Delete",
    }),
  );

  expect(rows()).toHaveLength(30);
  expect(screen.getByRole("button", { name: "Select" })).toBeInTheDocument();
});

it("deletes the focused row on a phone instead of a hidden selection", async () => {
  const user = open({ phone: true });

  act(() => row(/Lunch menu/).focus());
  await user.keyboard("{Delete}");
  const dialog = screen.getByRole("dialog", { name: "Delete this job?" });
  expect(dialog).toHaveTextContent("Lunch menu");
  expect(dialog).not.toHaveTextContent("Appointment cards");

  await user.click(within(dialog).getByRole("button", { name: "Delete" }));
  expect(screen.queryByText("Lunch menu")).not.toBeInTheDocument();
  expect(row(/Appointment cards/)).toBeInTheDocument();

  act(() => row(/Window poster/).focus());
  await user.keyboard("{Delete}");
  expect(screen.getByRole("dialog", { name: "Delete this job?" })).toHaveTextContent(
    "Window poster",
  );
});

it("switches the theme", async () => {
  const user = open();
  await user.click(screen.getByRole("button", { name: "Use dark theme" }));
  expect(screen.getByRole("main")).toHaveClass("dark");
});
