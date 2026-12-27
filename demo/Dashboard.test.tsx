import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dashboard } from "./Dashboard";

afterEach(() => vi.unstubAllGlobals());

function stubMedia(state: Record<string, boolean>) {
  const listeners = new Set<() => void>();
  const matchMedia = vi.fn((query: string) => ({
    get matches() {
      return Boolean(state[query]);
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
  vi.stubGlobal("matchMedia", matchMedia);
  return {
    matchMedia,
    set(next: Record<string, boolean>) {
      act(() => {
        Object.assign(state, next);
        for (const listener of listeners) listener();
      });
    },
  };
}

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

it("paints order statuses as toned badges", () => {
  render(<Dashboard initialTheme="light" />);
  const table = screen.getByRole("table", { name: "Recent orders" });

  for (const [label, fill] of [
    ["Paid", "bg-pc-success"],
    ["Due", "bg-pc-warning"],
    ["Overdue", "bg-pc-danger"],
  ] as const) {
    const badges = within(table).getAllByText(label);
    expect(badges.length).toBeGreaterThan(0);
    for (const badge of badges) expect(badge).toHaveClass(fill, "shadow-pc-filled");
  }
});

it("collapses navigation into a drawer and stacks cards on narrow viewports", async () => {
  const user = userEvent.setup();
  render(<Dashboard initialTheme="light" />);
  const frame = screen.getByRole("region", { name: "Studio overview" });
  const body = frame.children[1]?.firstElementChild as HTMLElement;
  const sidebar = body.firstElementChild as HTMLElement;
  const tabs = body.children[1] as HTMLElement;
  const panel = screen.getByRole("tabpanel");
  const table = screen.getByRole("table", { name: "Recent orders" });
  const trigger = within(frame).getByRole("button", { name: "Open navigation" });

  expect(body).toHaveClass("grid-cols-1", "lg:grid-cols-[auto_15rem_minmax(0,1fr)]");
  expect(sidebar).toHaveClass("hidden", "lg:contents");
  expect(tabs).toHaveClass("min-w-0", "grid-cols-1");
  expect(panel).toHaveClass("grid-cols-1", "min-[520px]:grid-cols-2", "xl:grid-cols-4");
  expect(table).toHaveClass("min-w-[26rem]");
  expect(trigger).toHaveClass("lg:hidden");
  expect(screen.queryByRole("dialog", { name: "Navigation" })).not.toBeInTheDocument();

  await user.click(trigger);

  const drawer = screen.getByRole("dialog", { name: "Navigation" });
  for (const name of ["Apps", "Sections"]) {
    expect(within(drawer).getByRole("navigation", { name })).toBeInTheDocument();
  }
  expect(within(drawer).getByRole("tree", { name: "Projects" })).toBeInTheDocument();

  await user.click(within(drawer).getByRole("treeitem", { name: "Summer sale" }));
  await user.click(within(drawer).getByRole("button", { name: "Close navigation" }));

  expect(screen.queryByRole("dialog", { name: "Navigation" })).not.toBeInTheDocument();

  await user.click(trigger);

  const reopened = screen.getByRole("dialog", { name: "Navigation" });
  expect(
    within(reopened).getByRole("treeitem", { name: "Summer sale", selected: true }),
  ).toBeInTheDocument();
});

it("moves the search field across 48rem while keeping its query and focus", async () => {
  const user = userEvent.setup();
  const media = stubMedia({ "(min-width: 48rem)": false, "(min-width: 64rem)": false });

  render(<Dashboard initialTheme="light" />);
  const frame = screen.getByRole("region", { name: "Studio overview" });
  const titleBar = frame.children[0] as HTMLElement;
  const body = frame.children[1] as HTMLElement;

  expect(media.matchMedia).toHaveBeenCalledWith("(min-width: 48rem)");
  expect(within(frame).getAllByRole("searchbox", { name: "Search" })).toHaveLength(1);
  expect(within(titleBar).queryByRole("searchbox", { name: "Search" })).not.toBeInTheDocument();

  const narrowSearch = within(body).getByRole("searchbox", { name: "Search" });
  await user.type(narrowSearch, "Ada");
  expect(narrowSearch).toHaveFocus();

  media.set({ "(min-width: 48rem)": true });

  expect(within(frame).getAllByRole("searchbox", { name: "Search" })).toHaveLength(1);
  expect(within(body).queryByRole("searchbox", { name: "Search" })).not.toBeInTheDocument();
  const wideSearch = within(titleBar).getByRole("searchbox", { name: "Search" });
  expect(wideSearch).toHaveValue("Ada");
  expect(wideSearch).toHaveFocus();

  await user.click(screen.getByRole("tab", { name: "This month" }));
  media.set({ "(min-width: 48rem)": false });

  const narrowAgain = within(body).getByRole("searchbox", { name: "Search" });
  expect(narrowAgain).toHaveValue("Ada");
  expect(narrowAgain).not.toHaveFocus();
});

it("closes the drawer, keeps tree selection in sync and moves focus to the inline navigation when widening past 64rem", async () => {
  const user = userEvent.setup();
  const media = stubMedia({ "(min-width: 48rem)": true, "(min-width: 64rem)": false });

  render(<Dashboard initialTheme="light" />);
  const frame = screen.getByRole("region", { name: "Studio overview" });

  expect(media.matchMedia).toHaveBeenCalledWith("(min-width: 64rem)");

  await user.click(within(frame).getByRole("button", { name: "Open navigation" }));
  const drawer = screen.getByRole("dialog", { name: "Navigation" });
  await user.click(within(drawer).getByRole("treeitem", { name: "Summer sale" }));

  media.set({ "(min-width: 64rem)": true });

  expect(screen.queryByRole("dialog", { name: "Navigation" })).not.toBeInTheDocument();
  expect(within(frame).getByRole("button", { name: "Home" })).toHaveFocus();
  expect(
    within(frame).getByRole("treeitem", { name: "Summer sale", selected: true }),
  ).toBeInTheDocument();
  expect(
    within(frame).getByRole("treeitem", { name: "Spring launch", selected: false }),
  ).toBeInTheDocument();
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

  expect(page).toHaveClass("pc-light");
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
