import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconRail, IconRailItem } from "./IconRail";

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

  expect(rail.querySelector("ul")).toHaveClass("dark");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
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

it("marks the selected item as current with the raised look", () => {
  render(<Rail />);

  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Home" })).toHaveClass("bg-pc-raised");
  expect(screen.getByRole("button", { name: "Search" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("button", { name: "Search" })).toHaveClass(
    "not-disabled:hover:bg-pc-inset",
  );
});

it("nests a pill rail in a pill tray with even padding, so their curves stay concentric", () => {
  render(<Rail />);
  const tray = screen.getByRole("navigation");
  const rail = tray.firstElementChild;

  expect(tray).toHaveClass("rounded-full", "p-1.5");
  expect(rail).toHaveClass("rounded-full", "p-1.5");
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
