import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Card } from "./Card";

async function rules(classes: string[]) {
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("is a pane surface lit like the rest, or glass, passing its ref and other props to the div", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <>
      <Card ref={ref} data-track="pane" className="w-64">
        Pane
      </Card>
      <Card glass>Glass</Card>
    </>,
  );

  expect(ref.current).toHaveTextContent("Pane");
  expect(ref.current).toHaveAttribute("data-track", "pane");
  expect(ref.current).toHaveClass("bg-pc-surface", "shadow-pc-pane", "w-64");
  expect(screen.getByText("Glass")).toHaveClass("pc-glass");
  expect(screen.getByText("Glass")).not.toHaveClass("shadow-pc-pane");
});

it("rounds nested content concentrically, following the card's own radius and padding", async () => {
  render(<Card className="[--pc-card-padding:2rem]">Pane</Card>);
  const css = await rules([...screen.getByText("Pane").className.split(" "), "pc-nested"]);

  expect(css).toContain("border-radius: var(--pc-card-radius);");
  expect(css).toContain("padding: var(--pc-card-padding);");
  expect(css).toContain(
    "border-radius: max(0px, calc(var(--pc-card-radius) - var(--pc-card-padding)));",
  );
  expect(css).toContain("--pc-card-padding: 2rem;");
  expect(screen.getByText("Pane").className.match(/\[--pc-card[^ ]*/g)).toEqual([
    "[--pc-card-padding:2rem]",
  ]);
  expect(readFileSync("src/tokens.css", "utf8")).toMatch(
    /:root \{[^}]*--pc-card-radius: var\(--radius-pc-xl\);\s*--pc-card-padding: 1rem;/,
  );
});

it("draws its edge as a border only when the system forces colours", async () => {
  render(<Card>Pane</Card>);
  const classes = screen.getByText("Pane").className.split(" ");

  expect(classes.filter((name) => /^border/.test(name))).toEqual([]);
  expect(await rules(classes)).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:border \{ border-style: var\(--tw-border-style\); border-width: 1px; \} \}/,
  );
});
