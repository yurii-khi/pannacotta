import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconRail, IconRailItem } from "./IconRail";
import { losingOverrides } from "../test/overrides";

function Rail() {
  return (
    <IconRail aria-label="Main">
      <IconRailItem href="/home" label="Home" icon={<svg />} selected />
      <IconRailItem label="Search" icon={<svg />} />
    </IconRail>
  );
}

it("is a named navigation landmark holding a list of items", () => {
  render(<Rail />);
  const rail = screen.getByRole("navigation", { name: "Main" });

  expect(rail.querySelector("ul")).toHaveClass("dark", "pc-icon-rail-scheme");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

it("shows its tooltips in the page's own mode when a theme lets the rail follow the page", async () => {
  const user = userEvent.setup();
  render(<Rail />);
  const search = screen.getByRole("button", { name: "Search" });
  search.style.setProperty("--pc-scheme", "light");

  await user.hover(search);

  expect(await screen.findByRole("tooltip")).toHaveClass("pc-light");
});

it("names each item by its label once, with the tooltip showing the same text", async () => {
  const user = userEvent.setup();
  render(<Rail />);
  const search = screen.getByRole("button", { name: "Search" });

  await user.hover(search);

  expect(await screen.findByRole("tooltip")).toHaveTextContent("Search");
  expect(search).not.toHaveAttribute("aria-describedby");
  expect(search).toHaveAccessibleDescription("");
});

it("is a link with an href and a button otherwise, each its own tab stop", async () => {
  const user = userEvent.setup();
  render(<Rail />);

  await user.tab();
  expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
});

it("marks the selected item as current, its raised look keyed to that mark", () => {
  render(<Rail />);
  const home = screen.getByRole("link", { name: "Home" });
  const search = screen.getByRole("button", { name: "Search" });

  expect(home).toHaveAttribute("aria-current", "page");
  expect(search).not.toHaveAttribute("aria-current");
  expect(home.className).toBe(search.className);
  expect(home).toHaveClass(
    "aria-[current=page]:bg-pc-raised-picked",
    "not-aria-[current=page]:not-disabled:hover:bg-pc-inset",
  );
});

it("nests a pill rail in a pill tray with even padding, so their curves stay concentric", () => {
  render(<Rail />);
  const tray = screen.getByRole("navigation");
  const rail = tray.firstElementChild;

  expect(tray).toHaveClass("pc-icon-rail");
  expect(readFileSync("src/tokens.css", "utf8")).toMatch(
    /@utility pc-icon-rail \{[^}]*padding: var\(--pc-rail-tray, calc\(var\(--spacing\) \* 1\.5\)\);\s*border-radius: var\(--radius-pc-pill\);/,
  );
  expect(rail).toHaveClass("rounded-pc-pill", "p-1.5", "forced-colors:border");
  expect(screen.getByRole("button", { name: "Search" })).toHaveClass("pc-button");
});

it("passes refs and other props to the landmark and to each item", () => {
  const nav = createRef<HTMLElement>();
  const link = createRef<HTMLAnchorElement>();
  const item = createRef<HTMLButtonElement>();
  render(
    <IconRail ref={nav} aria-label="Main" data-track="rail">
      <IconRailItem ref={link} href="/home" label="Home" icon={<svg />} data-track="home" />
      <IconRailItem ref={item} label="Search" icon={<svg />} data-track="search" />
    </IconRail>,
  );

  expect(nav.current).toHaveAttribute("data-track", "rail");
  expect(link.current).toBe(screen.getByRole("link", { name: "Home" }));
  expect(link.current).toHaveAttribute("data-track", "home");
  expect(item.current).toBe(screen.getByRole("button", { name: "Search" }));
  expect(item.current).toHaveAttribute("data-track", "search");
});

it("renders through the consumer's link, which takes the look, the glyph, the name and the tooltip", async () => {
  const user = userEvent.setup();
  render(
    <IconRail aria-label="Main">
      <IconRailItem
        label="Home"
        icon={<svg data-testid="glyph" />}
        selected
        render={({ children, ...link }) => (
          <a href="/home" data-track="rail-home" {...link}>
            {children}
          </a>
        )}
      />
      <IconRailItem href="/inbox" label="Inbox" icon={<svg />} />
    </IconRail>,
  );
  const home = screen.getByRole("link", { name: "Home" });

  expect(home).toHaveAttribute("aria-current", "page");
  expect(home).toHaveAttribute("data-track", "rail-home");
  expect(home.className).toBe(screen.getByRole("link", { name: "Inbox" }).className);
  expect(screen.getByTestId("glyph").parentElement?.parentElement).toBe(home);
  await user.hover(home);
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Home");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<Rail />);

  expect(await losingOverrides(screen.getByRole("navigation"))).toEqual([]);
});
