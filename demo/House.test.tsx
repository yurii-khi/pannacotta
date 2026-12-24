import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "../src";
import { House } from "./House";
import type { Renewal } from "./House";

const inDays = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

const boiler: Renewal = {
  id: "boiler",
  name: "Boiler service",
  kind: "Home",
  due: inDays(-3),
  price: 95,
  every: "year",
  note: "Ask for a morning visit.",
};
const photos: Renewal = {
  id: "photos",
  name: "Photo storage",
  kind: "Online",
  due: inDays(90),
  price: 3,
  every: "month",
  note: "",
};

beforeEach(() => {
  location.hash = "";
  viewport("phone");
});

afterEach(() => {
  act(() => toast.dismiss());
  vi.unstubAllGlobals();
});

function viewport(size: "phone" | "desktop") {
  vi.stubGlobal("matchMedia", () => ({ matches: size === "desktop" }));
}

async function open(items = [photos, boiler]) {
  render(<House load={async () => items} />);
  await screen.findByText(/listed/);
}

const row = (name: RegExp) => screen.queryByRole("link", { name });
const button = (name: string) => screen.getByRole("button", { name });
const summary = () => within(screen.getByRole("main")).getAllByRole("status")[0];

it("lists what is due, soonest first, with the yearly total", async () => {
  await open();

  const overdue = screen.getByRole("group", { name: "Overdue" });
  expect(within(overdue).getByRole("link", { name: /Boiler service/ })).toHaveTextContent(
    /days ago/,
  );
  expect(within(screen.getByRole("group", { name: "Later" })).getByRole("link")).toHaveTextContent(
    "Photo storage",
  );
  expect(summary()).toHaveTextContent("2 listed, about €131 a year");
});

it("narrows the list by search and kind, and shows everything again", async () => {
  await open();
  const search = screen.getByRole("searchbox", { name: "Search renewals" });

  await userEvent.type(search, "morning");
  expect(row(/Boiler service/)).toBeInTheDocument();
  expect(row(/Photo storage/)).not.toBeInTheDocument();

  await userEvent.click(button("Online"));
  expect(screen.getByText("No renewal matches this search.")).toBeInTheDocument();
  expect(summary()).toHaveTextContent("None found");

  await userEvent.click(button("Show all"));
  expect(row(/Photo storage/)).toBeInTheDocument();
  expect(search).toHaveValue("");
  expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
});

it("opens a renewal in place of the list on a phone and comes back to its row", async () => {
  await open();

  await userEvent.click(screen.getByRole("link", { name: /Boiler service/ }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 2 })).toHaveFocus());
  expect(screen.getByRole("region", { name: "Boiler service" })).toHaveTextContent("Overdue");
  expect(row(/Photo storage/)).not.toBeInTheDocument();

  await userEvent.click(button("All renewals"));
  await waitFor(() => expect(row(/Boiler service/)).toHaveFocus());
});

it("shows the most urgent renewal beside the list on a wide screen", async () => {
  viewport("desktop");
  await open();

  expect(screen.getByRole("region", { name: "Boiler service" })).toBeInTheDocument();
  expect(row(/Boiler service/)).toHaveAttribute("aria-current", "page");
  expect(row(/Photo storage/)).toBeInTheDocument();
});

it("checks a new renewal before saving it", async () => {
  render(<House load={async () => []} />);
  await userEvent.click(await screen.findByRole("button", { name: "Add the first one" }));
  const dialog = screen.getByRole("dialog", { name: "Add a renewal" });
  const name = within(dialog).getByRole("textbox", { name: "Name" });

  await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
  expect(name).toHaveFocus();
  expect(name).toHaveAccessibleDescription("Give it a name.");
  expect(within(dialog).getByLabelText(/Due/)).toHaveAccessibleDescription("Choose a date.");

  await userEvent.type(name, "Rail card");
  await userEvent.type(within(dialog).getByLabelText(/Due/), inDays(10));
  await userEvent.type(within(dialog).getByRole("spinbutton", { name: "Price" }), "4.50");
  await userEvent.selectOptions(within(dialog).getByRole("combobox", { name: "Every" }), "Month");
  await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("region", { name: "Rail card" })).toHaveTextContent(
    "€4.50 a month",
  );
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByText("Rail card saved")).toBeInTheDocument();
  expect(summary()).toHaveTextContent("1 listed, about €54 a year");
});

it("edits a renewal, and leaves it alone on Cancel", async () => {
  viewport("desktop");
  await open([boiler]);

  await userEvent.click(button("Edit"));
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), " and filter");
  await userEvent.click(button("Cancel"));
  expect(screen.getByRole("region", { name: "Boiler service" })).toBeInTheDocument();

  await userEvent.click(button("Edit"));
  await userEvent.type(screen.getByRole("textbox", { name: "Name" }), " and filter");
  await userEvent.click(button("Save"));
  expect(
    await screen.findByRole("region", { name: "Boiler service and filter" }),
  ).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(1);
});

it("deletes a renewal and brings it back with Undo", async () => {
  viewport("desktop");
  await open();

  await userEvent.click(button("Delete"));
  expect(row(/Boiler service/)).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();

  await userEvent.click(button("Undo"));
  expect(row(/Boiler service/)).toBeInTheDocument();
  expect(await screen.findByRole("region", { name: "Boiler service" })).toBeInTheDocument();
});

it("moves a renewed date on by one period, stopping at the end of a short month", async () => {
  viewport("desktop");
  await open([{ ...photos, due: "2027-01-31" }]);

  await userEvent.click(button("Mark as renewed"));
  expect(screen.getByText("Renewed until 28 February 2027")).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Photo storage" })).toHaveTextContent(
    "28 February 2027",
  );

  await userEvent.click(button("Undo"));
  expect(screen.getByRole("region", { name: "Photo storage" })).toHaveTextContent(
    "31 January 2027",
  );
});

it("says it is loading, then why it failed, and tries again", async () => {
  const load = vi
    .fn<() => Promise<Renewal[]>>()
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValue([boiler]);
  render(<House load={load} />);

  expect(summary()).toHaveTextContent("Loading");
  expect(button("Add")).toBeDisabled();
  expect(await screen.findByText("The list could not be loaded.")).toBeInTheDocument();

  await userEvent.click(button("Try again"));
  expect(await screen.findByRole("link", { name: /Boiler service/ })).toBeInTheDocument();
  expect(screen.queryByText("The list could not be loaded.")).not.toBeInTheDocument();
});
