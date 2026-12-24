import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Badge } from "./Badge";
import { losingOverrides } from "../test/overrides";

it("passes its ref and other props to the span, painting a muted pill by default", () => {
  const ref = createRef<HTMLSpanElement>();
  render(
    <Badge ref={ref} id="unread" data-track="unread" className="ms-1">
      12
    </Badge>,
  );

  expect(ref.current).toHaveTextContent("12");
  expect(ref.current).toHaveAttribute("id", "unread");
  expect(ref.current).toHaveAttribute("data-track", "unread");
  expect(ref.current).toHaveClass(
    "bg-pc-inset",
    "text-pc-fg-muted",
    "shadow-pc-raised",
    "pc-badge",
    "whitespace-nowrap",
  );
  expect(ref.current?.className.endsWith("ms-1")).toBe(true);
});

it.each([
  ["info", "bg-pc-info", "text-pc-on-info"],
  ["success", "bg-pc-success", "text-pc-on-success"],
  ["warning", "bg-pc-warning", "text-pc-on-warning"],
  ["danger", "bg-pc-danger", "text-pc-on-danger"],
] as const)("paints a %s badge as a lit signal chip without leaking tone", (tone, fill, text) => {
  render(<Badge tone={tone}>Paid</Badge>);
  const chip = screen.getByText("Paid");

  expect(chip).toHaveClass(
    fill,
    text,
    "shadow-pc-filled",
    "pc-badge-tone",
    "font-medium",
    "whitespace-nowrap",
  );
  expect(chip).not.toHaveClass("bg-pc-inset", "text-pc-fg-muted", "shadow-pc-raised");
  expect(chip).not.toHaveAttribute("tone");
});

it("keeps its pill edge and opts back into the system colours when they are forced", async () => {
  render(
    <>
      <Badge>12</Badge>
      <Badge tone="success">Paid</Badge>
    </>,
  );
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);

  for (const label of ["12", "Paid"]) {
    const badge = screen.getByText(label);
    expect(badge).toHaveClass("forced-color-adjust-auto");
    expect(build(badge.className.split(" ")).replace(/\s+/g, " ")).toMatch(
      /@media \(forced-colors: active\) \{ \.forced-colors\\:border \{ border-style: var\(--tw-border-style\); border-width: 1px; \} \}/,
    );
  }
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <Badge>12</Badge>
      <Badge tone="info">New</Badge>
    </>,
  );

  expect(await losingOverrides(screen.getByText("12"))).toEqual([]);
  expect(await losingOverrides(screen.getByText("New"))).toEqual([]);
});
