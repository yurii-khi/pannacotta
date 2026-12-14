import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { StatCard } from "./StatCard";

it("names a stat group by its label and reads its figure and trend in order", () => {
  render(<StatCard label="Revenue" value="$48.2k" trend="+12%" tone="success" />);
  const group = screen.getByRole("group", { name: "Revenue" });

  expect(group).toHaveTextContent("Revenue$48.2k+12%");
  expect(screen.getByText("$48.2k")).toHaveClass("text-pc-display");
});

it.each([
  ["success", "bg-pc-success", "text-pc-on-success"],
  ["danger", "bg-pc-danger", "text-pc-on-danger"],
  ["warning", "bg-pc-warning", "text-pc-on-warning"],
  ["info", "bg-pc-info", "text-pc-on-info"],
] as const)("paints a %s trend as a lit signal chip", (tone, fill, text) => {
  render(<StatCard label="Revenue" value="$48.2k" trend="+12%" tone={tone} />);

  expect(screen.getByText("+12%")).toHaveClass(fill, text, "shadow-pc-filled");
});

it("shows a footer only when given, and passes its ref and other props to the card", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(
    <StatCard ref={ref} label="Orders" value="1,204" data-track="orders" glass />,
  );

  expect(ref.current).toHaveAttribute("data-track", "orders");
  expect(ref.current).toHaveClass("pc-glass");
  expect(ref.current?.children).toHaveLength(2);
  expect(ref.current?.lastElementChild?.children).toHaveLength(1);

  rerender(
    <StatCard ref={ref} label="Orders" value="1,204" footer={<a href="#orders">View orders</a>} />,
  );

  expect(screen.getByRole("link", { name: "View orders" }).parentElement).toBe(
    ref.current?.lastElementChild,
  );
});

it("draws a divider above the footer that shows on glass, and edges its chip when colours are forced", async () => {
  render(
    <StatCard
      glass
      label="Visitors"
      value="18.4k"
      trend="+12%"
      tone="success"
      footer={<a href="#visitors">View report</a>}
    />,
  );
  const divider = screen.getByRole("link").parentElement;
  const chip = screen.getByText("+12%");
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);

  expect(divider).toHaveClass("border-t", "border-pc-fg/10");
  expect(divider).not.toHaveClass("border-pc-line");
  expect(build(chip.className.split(" ")).replace(/\s+/g, " ")).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:border \{ border-style: var\(--tw-border-style\); border-width: 1px; \} \}/,
  );
});
