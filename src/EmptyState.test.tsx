import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { losingOverrides } from "../test/overrides";

it("centres a quiet line and passes its ref and props on", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <EmptyState ref={ref} role="status" data-track="empty" className="py-4">
      No ads match these filters.
    </EmptyState>,
  );
  const line = screen.getByRole("status");

  expect(ref.current).toBe(line);
  expect(line).toHaveTextContent("No ads match these filters.");
  expect(line).toHaveAttribute("data-track", "empty");
  expect(line).toHaveClass("text-center", "text-pc-fg-muted", "justify-items-center");
  expect(line.className.endsWith("py-4")).toBe(true);
});

it("has no role of its own, so a static empty page is not announced", () => {
  render(<EmptyState>Nothing yet.</EmptyState>);

  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByText("Nothing yet.").parentElement).not.toHaveAttribute("role");
});

it("shows a hidden icon above the line and the consumer's action below it", () => {
  render(
    <EmptyState icon={<svg data-testid="icon" />} action={<Button size="sm">Clear filters</Button>}>
      No ads match these filters.
    </EmptyState>,
  );
  const icon = screen.getByTestId("icon").parentElement as HTMLElement;
  const parts = [...(icon.parentElement as HTMLElement).children];

  expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(parts.map((part) => part.textContent)).toEqual([
    "",
    "No ads match these filters.",
    "Clear filters",
  ]);
});

it("leaves out the icon and action slots when they are empty", () => {
  render(
    <EmptyState icon={null} action={false}>
      Nothing yet.
    </EmptyState>,
  );

  expect(screen.getByText("Nothing yet.").parentElement?.children).toHaveLength(1);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<EmptyState role="status">No ads yet.</EmptyState>);

  expect(await losingOverrides(screen.getByRole("status"))).toEqual([]);
});
