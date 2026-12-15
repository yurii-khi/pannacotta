import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Spinner } from "./Spinner";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("is an image named by its label, passing its ref and props to the svg", () => {
  const ref = createRef<SVGSVGElement>();
  render(<Spinner ref={ref} label="Loading orders" data-track="spinner" className="size-6" />);
  const spinner = screen.getByRole("img", { name: "Loading orders" });

  expect(ref.current).toBe(spinner);
  expect(spinner.tagName).toBe("svg");
  expect(spinner.querySelector("path")).toHaveAttribute("d", "M14.5 8A6.5 6.5 0 0 0 8 1.5");
  expect(spinner.querySelector("circle")).toHaveAttribute("stroke-opacity", "0.25");
  expect(spinner).not.toHaveAttribute("aria-hidden");
  expect(spinner).toHaveAttribute("data-track", "spinner");
  expect(spinner.getAttribute("class")?.endsWith("size-6")).toBe(true);
});

it("stays out of the accessibility tree without a label", () => {
  render(
    <button type="button">
      <Spinner /> Saving
      <Spinner label="" />
    </button>,
  );
  const [plain, empty] = [...document.querySelectorAll("svg")];

  expect(plain).toHaveAttribute("aria-hidden", "true");
  expect(plain).not.toHaveAttribute("role");
  expect(empty).toHaveAttribute("aria-hidden", "true");
  expect(empty).not.toHaveAttribute("aria-label");
  expect(screen.getByRole("button")).toHaveAccessibleName("Saving");
});

it("fits the text line, gives way to a consumer's size, and turns only when motion is welcome", async () => {
  render(<Spinner />);
  const spinner = document.querySelector("svg") as SVGElement;
  const classes = spinner.getAttribute("class")?.split(" ") ?? [];
  const css = await rules([...classes, "size-4", "size-6"]);

  expect(classes).toEqual(
    expect.arrayContaining([
      "pc-spinner",
      "motion-safe:animate-spin",
      "forced-colors:text-[CanvasText]",
    ]),
  );
  expect(css).toMatch(
    /\.pc-spinner \{ flex-shrink: 0; width: 1lh; height: 1lh; \}.*\.size-4 \{.*\.size-6 \{/,
  );
  expect(css).toMatch(
    /@media \(prefers-reduced-motion: no-preference\) \{ \.motion-safe\\:animate-spin \{ animation: var\(--animate-spin\); \}/,
  );
});
