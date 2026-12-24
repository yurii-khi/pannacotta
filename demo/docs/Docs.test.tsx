import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as library from "pannacotta";
import { Docs } from "./Docs";
import { exampleIds } from "./examples";
import { families } from "./families";
import { readReference } from "./reference";
import type { Reference } from "./reference";

let reference: Reference;

beforeAll(() => {
  reference = readReference(process.cwd());
}, 60_000);

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  location.hash = "";
});

afterEach(() => vi.unstubAllGlobals());

const open = () => render(<Docs reference={reference} initialTheme="light" />);

const row = (name: string) => screen.getByRole("article", { name });

const shownRows = () =>
  screen.queryAllByRole("article").map((article) => article.getAttribute("id"));

it("has a row for everything the package exports", () => {
  const documented = families.flatMap(({ parts }) => parts);

  expect(documented.toSorted()).toEqual(Object.keys(library).toSorted());
  expect(families.map(({ id }) => id).toSorted()).toEqual(exampleIds.toSorted());
});

it("shows each component live with its code, props and keys", () => {
  const error = vi.spyOn(console, "error");
  open();

  expect(shownRows()).toHaveLength(families.length);
  const tabs = within(row("Tabs"));
  expect(tabs.getByRole("tablist", { name: "Product" })).toBeInTheDocument();
  expect(tabs.getByRole("group", { name: "Tabs code" })).toHaveTextContent('from "pannacotta";');
  expect(tabs.getByText("activation")).toBeInTheDocument();
  expect(tabs.getByText("Home or End")).toBeInTheDocument();
  expect(error).not.toHaveBeenCalled();
});

it("has one main heading and names every landmark apart", () => {
  open();

  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  const names = screen.getAllByRole("navigation").map((nav) => nav.getAttribute("aria-label"));
  expect(new Set(names).size).toBe(names.length);
});

it("filters by name, part and prop, and says how many are left", async () => {
  const user = userEvent.setup();
  open();
  const filter = screen.getByRole("searchbox", { name: "Filter components" });

  await user.type(filter, "drawer");
  expect(shownRows()).toEqual(["drawer"]);
  expect(screen.getByText(`1 of ${families.length} components`)).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Actions" })).not.toBeInTheDocument();

  document.documentElement.scrollTop = 900;
  await user.clear(filter);
  expect(document.documentElement.scrollTop).toBe(0);
  await user.type(filter, "aria-label dismiss");
  expect(shownRows()).toEqual([]);

  await user.clear(filter);
  await user.type(filter, "PaginationLink");
  expect(shownRows()).toEqual(["pagination"]);

  await user.keyboard("{Escape}");
  expect(shownRows()).toHaveLength(families.length);
});

it("offers a way back when nothing matches", async () => {
  const user = userEvent.setup();
  open();

  await user.type(screen.getByRole("searchbox", { name: "Filter components" }), "carousel");
  expect(screen.getByText("Nothing here is called “carousel”.")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Show all" }));
  expect(shownRows()).toHaveLength(families.length);
});

it("brings back a filtered row that a link points at", async () => {
  const user = userEvent.setup();
  open();
  await user.type(screen.getByRole("searchbox", { name: "Filter components" }), "button");
  expect(shownRows()).not.toContain("tree");

  location.hash = "#tree";
  await waitFor(() => expect(shownRows()).toContain("tree"));
  await waitFor(() =>
    expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts).toContain(row("Tree")),
  );
});

it("copies an example and says so", async () => {
  const user = userEvent.setup();
  open();
  const badge = within(row("Badge"));

  await user.click(badge.getByRole("button", { name: "Copy Badge code" }));
  expect(badge.getByRole("status")).toHaveTextContent("Copied");
  expect(await navigator.clipboard.readText()).toContain('import { Badge } from "pannacotta";');
});

it("says when copying is not possible", async () => {
  const user = userEvent.setup();
  open();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));

  await user.click(within(row("Badge")).getByRole("button", { name: "Copy Badge code" }));
  expect(await within(row("Badge")).findByText(/Not copied/)).toBeInTheDocument();
});

it("switches the page's theme and direction", async () => {
  const user = userEvent.setup();
  open();

  await user.click(screen.getByRole("button", { name: "Dark" }));
  await user.click(screen.getByRole("button", { name: "Right to left" }));
  expect(document.documentElement).toHaveClass("dark");
  expect(document.documentElement).toHaveAttribute("dir", "rtl");
  expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByRole("button", { name: "Light" }));
  await user.click(screen.getByRole("button", { name: "Left to right" }));
  expect(document.documentElement).not.toHaveClass("dark");
  expect(document.documentElement).toHaveAttribute("dir", "ltr");
});

it("pauses endless motion everywhere at once", async () => {
  const user = userEvent.setup();
  open();

  await user.click(within(row("Spinner")).getByRole("button", { name: "Pause motion" }));
  expect(within(row("Skeleton")).getByRole("button", { name: "Resume motion" })).toBeVisible();
});

it("folds the props and the index on a narrow screen", async () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const user = userEvent.setup();
  open();
  const button = within(row("Button"));

  expect(button.getByText("iconStart")).not.toBeVisible();
  await user.click(button.getByText("Props"));
  expect(button.getByText("iconStart")).toBeVisible();
  expect(screen.getByRole("button", { name: "Right to left" })).toHaveTextContent("RTL");
});

it("runs the kiln in the opening", async () => {
  const user = userEvent.setup();
  open();
  const kiln = within(screen.getByRole("region", { name: "Kiln room" }));

  await user.click(kiln.getByRole("button", { name: "Test" }));
  expect(kiln.getByRole("group", { name: "Heat" })).toHaveTextContent("1,240°");

  await user.click(kiln.getByRole("button", { name: "Hold the heat" }));
  expect(kiln.getByRole("group", { name: "Heat" })).toHaveTextContent("held");
  expect(kiln.getByText("2 firing")).toBeInTheDocument();
  expect(kiln.getByRole("button", { name: "Resume firing" })).toBeInTheDocument();
});
