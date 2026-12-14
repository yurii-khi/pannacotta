import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { NavItem, NavSection } from "./Nav";

it("groups items in a list named by its quiet label", () => {
  render(
    <NavSection label="Projects">
      <NavItem>Inbox</NavItem>
      <NavItem>Drafts</NavItem>
    </NavSection>,
  );
  const group = screen.getByRole("group", { name: "Projects" });

  expect(within(group).getByRole("list")).toBeInTheDocument();
  expect(within(group).getAllByRole("listitem")).toHaveLength(2);
});

it("is a button by default and a link with an href, each in its own list item", () => {
  render(
    <ul>
      <NavItem>Inbox</NavItem>
      <NavItem href="/drafts">Drafts</NavItem>
    </ul>,
  );

  const inbox = screen.getByRole("button", { name: "Inbox" });
  const drafts = screen.getByRole("link", { name: "Drafts" });

  expect(inbox).toHaveAttribute("type", "button");
  expect(drafts).toHaveAttribute("href", "/drafts");
  expect(screen.getAllByRole("listitem").map((item) => item.firstElementChild)).toEqual([
    inbox,
    drafts,
  ]);
});

it("marks the selected item as current and gives it the raised look, from the prop alone", () => {
  render(
    <ul>
      <NavItem href="/inbox" selected>
        Inbox
      </NavItem>
      <NavItem href="/drafts" aria-current="page">
        Drafts
      </NavItem>
    </ul>,
  );
  const inbox = screen.getByRole("link", { name: "Inbox" });
  const drafts = screen.getByRole("link", { name: "Drafts" });

  expect(inbox).toHaveAttribute("aria-current", "page");
  expect(inbox).toHaveClass("bg-pc-raised", "shadow-pc-raised");
  expect(drafts).not.toHaveAttribute("aria-current");
  expect(drafts).not.toHaveClass("bg-pc-raised");
  expect(drafts).toHaveClass("not-disabled:hover:bg-pc-inset");
});

it("keeps the selected item marked when the system forces colours", async () => {
  render(
    <ul>
      <NavItem selected>Inbox</NavItem>
      <NavItem>Drafts</NavItem>
    </ul>,
  );
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const selected = screen.getByRole("button", { name: "Inbox" }).className.split(" ");
  const other = screen.getByRole("button", { name: "Drafts" }).className.split(" ");

  expect(other.filter((name) => name.startsWith("forced-colors:"))).toEqual([]);
  expect(build(selected).replace(/\s+/g, " ")).toContain(
    "@media (forced-colors: active) { .forced-colors\\:bg-\\[SelectedItem\\] { background-color: SelectedItem; } .forced-colors\\:text-\\[SelectedItemText\\] { color: SelectedItemText; } .forced-colors\\:focus-visible\\:outline-\\[CanvasText\\]:focus-visible { outline-color: CanvasText; } }",
  );
});

it("shows a hidden icon and a count after the label", () => {
  render(
    <ul>
      <NavItem icon={<svg data-testid="icon" />} count={12}>
        Inbox
      </NavItem>
    </ul>,
  );
  const item = screen.getByRole("button", { name: "Inbox 12" });

  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(item.lastElementChild).toHaveTextContent("12");
});

it("passes its ref and other props to the link or button", () => {
  const link = createRef<HTMLAnchorElement>();
  const button = createRef<HTMLButtonElement>();
  render(
    <ul>
      <NavItem ref={link} href="/inbox" data-track="inbox" className="font-medium">
        Inbox
      </NavItem>
      <NavItem ref={button} data-track="new" type="submit">
        New
      </NavItem>
    </ul>,
  );

  expect(link.current).toBe(screen.getByRole("link"));
  expect(link.current).toHaveAttribute("data-track", "inbox");
  expect(link.current).toHaveClass("font-medium");
  expect(button.current).toBe(screen.getByRole("button"));
  expect(button.current).toHaveAttribute("type", "submit");
});

it("is reached with Tab and activated with Enter or Space", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <ul>
      <NavItem href="#inbox">Inbox</NavItem>
      <NavItem onClick={onClick}>New</NavItem>
    </ul>,
  );

  await user.tab();
  expect(screen.getByRole("link", { name: "Inbox" })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", { name: "New" })).toHaveFocus();
  await user.keyboard("{Enter}");
  await user.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(2);
});

it("looks disabled and keeps its hover fill to enabled items, links included", async () => {
  render(
    <ul>
      <NavItem disabled>Archive</NavItem>
      <NavItem href="#inbox">Inbox</NavItem>
    </ul>,
  );
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const archive = screen.getByRole("button", { name: "Archive" });
  const rules = build(archive.className.split(" ")).replace(/\s+/g, " ");

  expect(archive).toBeDisabled();
  expect(rules).toContain(".disabled\\:opacity-50:disabled { opacity: 50%; }");
  expect(rules).toContain(
    ".not-disabled\\:hover\\:bg-pc-inset:not(:disabled):hover { background-color: var(--color-pc-inset); }",
  );
  expect(rules).not.toMatch(/\.hover\\:bg-pc-inset/);
  expect(screen.getByRole("link", { name: "Inbox" }).className).toBe(archive.className);
});
