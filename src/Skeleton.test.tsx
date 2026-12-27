import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Skeleton } from "./Skeleton";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("is a line-high placeholder hidden from assistive tech, passing its ref and props", () => {
  const ref = createRef<HTMLSpanElement>();
  render(<Skeleton ref={ref} aria-hidden={false} data-track="skeleton" className="h-24 w-1/2" />);
  const skeleton = document.querySelector("[data-track=skeleton]") as HTMLElement;

  expect(ref.current).toBe(skeleton);
  expect(skeleton).toHaveAttribute("aria-hidden", "true");
  expect(skeleton).toHaveClass("pc-skeleton", "bg-pc-fg-tint");
  expect(skeleton.className.endsWith("h-24 w-1/2")).toBe(true);
});

it("draws a line-high, softly rounded bar that a consumer's own size and radius override", async () => {
  const css = await rules(["pc-skeleton", "h-16", "size-8", "rounded-full"]);

  expect(css).toMatch(
    /\.pc-skeleton \{ display: block; height: 1lh; border-radius: var\(--radius-pc-sm\); \}.*\.size-8 \{.*\.h-16 \{.*\.rounded-full \{/,
  );
});

it("pulses only when motion is welcome and stays visible in forced colours", async () => {
  render(<Skeleton />);
  const skeleton = document.querySelector("span") as HTMLElement;
  const css = await rules(skeleton.className.split(" "));

  expect(css).toMatch(
    /@media \(prefers-reduced-motion: no-preference\) \{ \.motion-safe\\:animate-pulse \{ animation: var\(--animate-pulse\); \}/,
  );
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:bg-\\\[GrayText\\\] \{ background-color: GrayText; \}/,
  );
});
