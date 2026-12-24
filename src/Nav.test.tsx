import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { NavItem, NavSection } from "./Nav";
import { losingOverrides } from "../test/overrides";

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

it("marks the selected item as current, from the prop alone, and keys the raised look to that mark", async () => {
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
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const rules = build(inbox.className.split(" ")).replace(/\s+/g, " ");

  expect(inbox).toHaveAttribute("aria-current", "page");
  expect(drafts).not.toHaveAttribute("aria-current");
  expect(drafts.className).toBe(inbox.className);
  expect(inbox).toHaveClass(
    "aria-[current=page]:bg-pc-raised-picked",
    "aria-[current=page]:text-pc-fg",
    "aria-[current=page]:shadow-pc-raised",
    "text-pc-fg-muted",
    "not-aria-[current=page]:not-disabled:hover:text-pc-fg",
  );
  expect(rules).toContain(
    '.aria-\\[current\\=page\\]\\:bg-pc-raised-picked[aria-current="page"] { background-color: var(--pc-picked, var(--color-pc-raised)); }',
  );
  expect(rules).toContain(
    '.not-aria-\\[current\\=page\\]\\:not-disabled\\:hover\\:bg-pc-inset:not([aria-current="page"]):not(:disabled):hover { background-color: var(--color-pc-inset); }',
  );
});

it("keeps the current item marked when the system forces colours", async () => {
  render(
    <ul>
      <NavItem selected>Inbox</NavItem>
    </ul>,
  );
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const classes = screen.getByRole("button", { name: "Inbox" }).className.split(" ");

  expect(classes.filter((name) => name.startsWith("forced-colors:"))).toEqual([
    "forced-colors:aria-[current=page]:bg-[Highlight]",
    "forced-colors:aria-[current=page]:text-[HighlightText]",
    "forced-colors:aria-[current=page]:focus-visible:outline-[CanvasText]",
  ]);
  expect(classes).toContain("aria-[current=page]:forced-color-adjust-none");
  expect(build(classes).replace(/\s+/g, " ")).toContain(
    '@media (forced-colors: active) { .forced-colors\\:aria-\\[current\\=page\\]\\:bg-\\[Highlight\\][aria-current="page"] { background-color: Highlight; }',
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
    '.not-aria-\\[current\\=page\\]\\:not-disabled\\:hover\\:bg-pc-inset:not([aria-current="page"]):not(:disabled):hover { background-color: var(--color-pc-inset); }',
  );
  expect(rules).not.toMatch(/\.hover\\:bg-pc-inset/);
  expect(screen.getByRole("link", { name: "Inbox" }).className).toBe(archive.className);
});

it("renders through the consumer's link, which takes the look, content and current mark", () => {
  const ref = createRef<HTMLAnchorElement>();
  render(
    <ul>
      <NavItem
        selected
        count={4}
        className="ps-6"
        render={({ children, ...link }) => (
          <a ref={ref} href="/inbox" data-track="nav-inbox" {...link}>
            {children}
          </a>
        )}
      >
        Inbox
      </NavItem>
      <NavItem href="/drafts">Drafts</NavItem>
    </ul>,
  );
  const inbox = screen.getByRole("link", { name: "Inbox 4" });

  expect(ref.current).toBe(inbox);
  expect(inbox).toHaveAttribute("aria-current", "page");
  expect(inbox).toHaveAttribute("data-track", "nav-inbox");
  expect(inbox.className).toBe(`${screen.getByRole("link", { name: "Drafts" }).className} ps-6`);
  expect(inbox.parentElement?.tagName).toBe("LI");
});

it("looks current whenever the link says so, even when a router marks it without the prop", () => {
  render(
    <ul>
      <NavItem
        render={({ children, ...link }) => (
          <a href="/inbox" {...link} aria-current="page">
            {children}
          </a>
        )}
      >
        Inbox
      </NavItem>
      <NavItem href="/inbox" selected>
        Inbox again
      </NavItem>
    </ul>,
  );
  const routed = screen.getByRole("link", { name: "Inbox" });

  expect(routed).toHaveAttribute("aria-current", "page");
  expect(routed.className).toBe(screen.getByRole("link", { name: "Inbox again" }).className);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <NavSection label="Mail">
      <NavItem href="/inbox">Inbox</NavItem>
    </NavSection>,
  );

  expect(await losingOverrides(screen.getByRole("link"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("group"))).toEqual([]);
});
