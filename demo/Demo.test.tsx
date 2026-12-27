import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "../src";
import { Demo } from "./Demo";

afterEach(() => act(() => toast.dismiss()));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperty(document, "fonts", {
    value: { ready: Promise.resolve() },
    configurable: true,
  });
});

it("links to the dashboard composed from the components", () => {
  render(<Demo />);

  expect(screen.getByRole("link", { name: "a dashboard composed from them" })).toHaveAttribute(
    "href",
    "dashboard.html",
  );
});

it("shows every token section in both themes", () => {
  render(<Demo />);

  for (const theme of ["Light", "Dark"]) {
    expect(screen.getByRole("heading", { level: 2, name: theme })).toBeInTheDocument();
  }
  for (const section of [
    "Buttons",
    "Checkbox",
    "Fields",
    "Code and keys",
    "Tabs",
    "Navigation",
    "Cards",
    "Tree",
    "Table",
    "Tooltip and popover",
    "Toolbar",
    "Toast",
    "Alert and empty state",
    "Window",
    "Loading and progress",
    "Segmented control and dialogs",
    "Neutral scale",
    "Surfaces",
    "Signals",
    "Radius and shadow",
    "Type",
  ]) {
    expect(screen.getAllByRole("heading", { level: 3, name: section })).toHaveLength(2);
  }
});

it("shows toasts in the theme of the sheet that raised them", async () => {
  const user = userEvent.setup();
  render(<Demo />);
  const darkSheet = screen.getByRole("heading", { level: 2, name: "Dark" })
    .parentElement as HTMLElement;
  const lightSheet = screen.getByRole("heading", { level: 2, name: "Light" })
    .parentElement as HTMLElement;

  await user.click(within(darkSheet).getByRole("button", { name: "success" }));

  expect(screen.getByRole("region", { name: "Notifications" }).closest(".dark")).not.toBeNull();

  await user.click(within(lightSheet).getByRole("button", { name: "success" }));

  expect(screen.getByRole("region", { name: "Notifications" }).closest(".pc-light")).not.toBeNull();
});

it("renders the dark sheet in .dark and the light sheet in .pc-light", () => {
  render(<Demo />);

  expect(screen.getByRole("heading", { level: 2, name: "Dark" }).parentElement).toHaveClass("dark");
  const lightSheet = screen.getByRole("heading", { level: 2, name: "Light" }).parentElement;
  expect(lightSheet).toHaveClass("pc-light");
  expect(lightSheet).not.toHaveClass("dark");
});

it("renders without React warnings", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<Demo />);
  await act(async () => {});

  expect(error).not.toHaveBeenCalled();
});
