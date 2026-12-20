import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dashboard } from "./Dashboard";

it("composes the page in a window frame headed by its title", () => {
  render(<Dashboard initialTheme="light" />);
  const frame = screen.getByRole("region", { name: "Studio overview" });

  expect(
    within(frame).getByRole("heading", { level: 1, name: "Studio overview" }),
  ).toBeInTheDocument();
  for (const name of ["Apps", "Sections"]) {
    expect(within(frame).getByRole("navigation", { name })).toBeInTheDocument();
  }
  expect(within(frame).getByRole("tree", { name: "Projects" })).toBeInTheDocument();
  expect(
    within(frame).getByRole("treeitem", { name: "Spring launch", selected: true }),
  ).toBeInTheDocument();
  expect(within(frame).getByRole("searchbox", { name: "Search" })).toHaveClass("min-w-20");
  expect(within(frame).getByRole("tablist", { name: "Period" })).toBeInTheDocument();
  expect(within(frame).getByRole("toolbar", { name: "Orders" })).toHaveClass("pc-toolbar");
  expect(
    within(frame).getAllByRole("group", { name: /Revenue|Orders|Refunds|Visitors/ }),
  ).toHaveLength(4);
  expect(within(frame).getByRole("table", { name: "Recent orders" })).toBeInTheDocument();
  expect(within(frame).getByRole("row", { name: /#3122/, selected: true })).toBeInTheDocument();
});

it("starts in the given theme and switches it from the title bar", async () => {
  render(<Dashboard initialTheme="dark" />);
  const page = screen.getByRole("main");
  const theme = screen.getByRole("group", { name: "Theme" });

  expect(page).toHaveClass("dark");
  expect(within(theme).getByRole("button", { name: "Dark" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await userEvent.click(within(theme).getByRole("button", { name: "Light" }));

  expect(page).not.toHaveClass("dark");
  expect(within(theme).getByRole("button", { name: "Light" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("scrolls the page to content wider than the window, clipping only the backdrop", () => {
  render(<Dashboard initialTheme="light" />);
  const page = screen.getByRole("main");

  expect(page).toHaveClass("overflow-auto");
  expect(page).not.toHaveClass("overflow-hidden");
  expect(page.firstElementChild).toHaveClass("overflow-hidden");
});

it("shows the figures of the chosen period", async () => {
  render(<Dashboard initialTheme="light" />);
  const revenue = () => screen.getByRole("group", { name: "Revenue" });

  expect(revenue()).toHaveTextContent("€48.2k");

  await userEvent.click(screen.getByRole("tab", { name: "This year" }));

  expect(revenue()).toHaveTextContent("€2.3M");
});
