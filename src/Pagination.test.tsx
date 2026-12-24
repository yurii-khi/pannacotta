import { readFileSync } from "node:fs";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Pagination, PaginationButton, PaginationLink, PaginationPageSize } from "./Pagination";
import { losingOverrides } from "../test/overrides";

const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("is a named navigation landmark that passes its ref and other props on", () => {
  const ref = createRef<HTMLElement>();
  render(<Pagination ref={ref} aria-label="Order pages" data-track="pager" className="mt-2" />);
  const nav = screen.getByRole("navigation", { name: "Order pages" });

  expect(ref.current).toBe(nav);
  expect(nav).toHaveAttribute("data-track", "pager");
  expect(nav.className.endsWith("mt-2")).toBe(true);
});

it("keeps a disabled page button focusable and blocks its clicks", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  const { rerender } = render(
    <PaginationButton ref={ref} onClick={onClick} data-track="next" className="w-24">
      Next
    </PaginationButton>,
  );
  const next = screen.getByRole("button", { name: "Next" });

  expect(ref.current).toBe(next);
  expect(next).toHaveAttribute("type", "button");
  expect(next).toHaveAttribute("data-track", "next");
  expect(next).not.toHaveAttribute("aria-disabled");
  expect(next.className.endsWith("w-24")).toBe(true);
  await user.click(next);
  expect(onClick).toHaveBeenCalledTimes(1);

  rerender(
    <PaginationButton ref={ref} onClick={onClick} disabled>
      Next
    </PaginationButton>,
  );
  expect(next).toHaveAttribute("aria-disabled", "true");
  expect(next).toBeEnabled();
  next.focus();
  expect(next).toHaveFocus();
  await user.click(next);
  await user.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledTimes(1);
});

it("keeps a consumer's type and aria-disabled, and never submits a form while disabled", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  render(
    <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
      <PaginationButton type="submit" disabled aria-disabled={false}>
        Next
      </PaginationButton>
      <PaginationButton aria-disabled="true">Last</PaginationButton>
    </form>,
  );
  const next = screen.getByRole("button", { name: "Next" });

  expect(next).toHaveAttribute("type", "submit");
  expect(next).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "Last" })).toHaveAttribute("aria-disabled", "true");
  await user.click(next);
  expect(onSubmit).not.toHaveBeenCalled();
});

it("renders an enabled page link through the consumer's own link component", () => {
  render(
    <PaginationLink
      className="w-24"
      render={({ className, children }) => (
        <a className={className} href="?page=2" data-track="next">
          {children}
        </a>
      )}
    >
      Next
    </PaginationLink>,
  );
  const link = screen.getByRole("link", { name: "Next" });

  expect(link).toHaveAttribute("href", "?page=2");
  expect(link).toHaveAttribute("data-track", "next");
  expect(link).toHaveClass(
    "pc-button",
    "not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-pc-raised)_95%,var(--color-pc-fg))]",
  );
  expect(link.className.endsWith("w-24")).toBe(true);
  expect(link.firstElementChild).toHaveAttribute("data-part", "label");
});

it("keeps a page link focused when it turns disabled, marking it and blocking its clicks", () => {
  const next = (disabled: boolean) => (
    <PaginationLink
      disabled={disabled}
      render={({ children, ...link }) => (
        <a href="?page=2" {...link}>
          {children}
        </a>
      )}
    >
      Next
    </PaginationLink>
  );
  const { rerender } = render(next(false));
  const link = screen.getByRole("link", { name: "Next" });
  link.focus();

  expect(link).not.toHaveAttribute("aria-disabled");
  rerender(next(true));
  expect(link).toHaveFocus();
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(fireEvent.click(link)).toBe(false);
});

it("dims disabled page controls, lights only live ones and edges them when colours are forced", async () => {
  render(<PaginationButton>Next</PaginationButton>);
  const classes = screen.getByRole("button").className.split(" ");

  expect(classes).toEqual(
    expect.arrayContaining([
      "aria-disabled:not-aria-busy:opacity-50",
      "aria-disabled:not-aria-busy:cursor-not-allowed",
      "not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-pc-raised)_95%,var(--color-pc-fg))]",
      "shadow-pc-raised",
      "forced-colors:border",
    ]),
  );
  const css = await rules(classes);
  expect(css).toMatch(
    /\.aria-disabled\\:not-aria-busy\\:opacity-50\[aria-disabled="true"\][^{]*\{ opacity: 50%; \}/,
  );
  expect(css).toMatch(/@media \(forced-colors: active\) \{ \.forced-colors\\:border \{/);
});

it("labels its page-size select and passes the select its ref and other props, 'all' included", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const ref = createRef<HTMLSelectElement>();
  render(
    <PaginationPageSize
      ref={ref}
      label="Rows per page"
      defaultValue="10"
      onChange={(event) => onChange(event.target.value)}
      data-track="size"
      className="w-20"
    >
      <option value="10">10</option>
      <option value="all">All</option>
    </PaginationPageSize>,
  );
  const select = screen.getByRole("combobox", { name: "Rows per page" });

  expect(ref.current).toBe(select);
  expect(select).toHaveAttribute("data-track", "size");
  expect(select.className.endsWith("w-20")).toBe(true);
  expect(select).toHaveClass(
    "shadow-pc-raised",
    "disabled:opacity-50",
    "disabled:cursor-not-allowed",
    "focus-visible:outline-pc-primary",
    "forced-colors:border",
  );
  await user.selectOptions(select, "all");
  expect(onChange).toHaveBeenCalledWith("all");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <Pagination aria-label="Pages">
      <PaginationButton>Next</PaginationButton>
      <PaginationPageSize label="Rows" />
    </Pagination>,
  );

  expect(await losingOverrides(screen.getByRole("navigation"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("button"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("combobox"))).toEqual([]);
});
