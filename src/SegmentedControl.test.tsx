import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Segment, SegmentedControl } from "./SegmentedControl";
import { losingOverrides } from "../test/overrides";

it("is a named group, passing its ref and props to it", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <SegmentedControl ref={ref} aria-label="View" data-track="view" className="mt-2">
      <Segment selected>List</Segment>
    </SegmentedControl>,
  );
  const group = screen.getByRole("group", { name: "View" });

  expect(ref.current).toBe(group);
  expect(group).toHaveAttribute("data-track", "view");
  expect(group).toHaveClass(
    "pc-segmented",
    "bg-pc-fg-tint",
    "shadow-pc-well",
    "forced-colors:border",
  );
  expect(group.className.endsWith("mt-2")).toBe(true);
});

it("makes button segments pressed or not, passing their ref and props to the button", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLButtonElement>();
  const onClick = vi.fn();
  render(
    <SegmentedControl aria-label="View">
      <Segment ref={ref} selected data-track="list" className="px-6">
        List
      </Segment>
      <Segment onClick={onClick}>Grid</Segment>
      <Segment selected disabled>
        Map
      </Segment>
    </SegmentedControl>,
  );
  const list = screen.getByRole("button", { name: "List" });
  const grid = screen.getByRole("button", { name: "Grid" });

  expect(ref.current).toBe(list);
  expect(list).toHaveAttribute("type", "button");
  expect(list).toHaveAttribute("aria-pressed", "true");
  expect(grid).toHaveAttribute("aria-pressed", "false");
  expect(list).not.toHaveAttribute("aria-current");
  expect(list).toHaveAttribute("data-track", "list");
  expect(list.className.endsWith("px-6")).toBe(true);
  expect(list).toHaveClass(
    "pc-button",
    "bg-pc-raised-picked",
    "shadow-pc-raised",
    "forced-colors:bg-[Highlight]",
  );
  expect(grid).toHaveClass("text-pc-fg-muted");
  expect(grid).not.toHaveClass("bg-pc-raised-picked");
  expect(screen.getByRole("button", { name: "Map" })).toHaveClass(
    "bg-pc-raised-picked",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
  );
  await user.click(grid);
  expect(onClick).toHaveBeenCalledOnce();
});

it("marks the current link segment, through an anchor or the consumer's own link", () => {
  render(
    <SegmentedControl aria-label="Period">
      <Segment href="#week">Week</Segment>
      <Segment href="#month" selected>
        Month
      </Segment>
      <Segment
        selected
        render={({ className, children, ...link }) => (
          <a href="#year" data-router="" className={className} {...link}>
            {children}
          </a>
        )}
      >
        Year
      </Segment>
    </SegmentedControl>,
  );
  const month = screen.getByRole("link", { name: "Month" });
  const year = screen.getByRole("link", { name: "Year" });

  expect(screen.getByRole("link", { name: "Week" })).not.toHaveAttribute("aria-current");
  expect(month).toHaveAttribute("aria-current", "page");
  expect(month).not.toHaveAttribute("aria-pressed");
  expect(year).toHaveAttribute("aria-current", "page");
  expect(year).toHaveAttribute("data-router");
  expect(year).toHaveClass(
    "pc-button",
    "aria-[current=page]:bg-pc-raised-picked",
    "aria-[current=page]:shadow-pc-raised",
  );
  expect(month).toHaveClass("forced-colors:aria-[current=page]:bg-[Highlight]");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <SegmentedControl aria-label="View">
      <Segment>List</Segment>
    </SegmentedControl>,
  );

  expect(await losingOverrides(screen.getByRole("group"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("button"))).toEqual([]);
});
