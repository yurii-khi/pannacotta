import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { ProgressBar } from "./ProgressBar";
import { losingOverrides } from "../test/overrides";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

const fill = (bar: HTMLElement) => bar.firstElementChild as HTMLElement;

it("is a progress bar named by its label, passing its ref, id and props to the bar", () => {
  const ref = createRef<HTMLDivElement>();
  render(
    <ProgressBar
      ref={ref}
      id="upload"
      label="Uploading photos"
      aria-labelledby={undefined}
      value={40}
      aria-valuetext="4 of 10 photos"
      data-track="upload"
      className="h-3"
    />,
  );
  const bar = screen.getByRole("progressbar", { name: "Uploading photos" });

  expect(ref.current).toBe(bar);
  expect(bar).toHaveAttribute("id", "upload");
  expect(bar).toHaveAttribute("aria-valuenow", "40");
  expect(bar).toHaveAttribute("aria-valuemin", "0");
  expect(bar).toHaveAttribute("aria-valuemax", "100");
  expect(bar).toHaveAttribute("aria-valuetext", "4 of 10 photos");
  expect(bar).toHaveAttribute("data-track", "upload");
  expect(bar.className.endsWith("h-3")).toBe(true);
  expect(fill(bar).style.width).toBe("40%");
  expect(screen.getByText("Uploading photos").parentElement).toBe(bar.parentElement);
  expect(bar.parentElement).toHaveClass("grid", "gap-1", "text-pc-body", "text-pc-fg");
});

it("takes its name from aria-label or aria-labelledby without a label of its own", () => {
  render(
    <>
      <h2 id="storage">Storage</h2>
      <ProgressBar aria-labelledby="storage" value={3} max={4} />
      <ProgressBar aria-label="Quota" value={1} />
    </>,
  );
  const storage = screen.getByRole("progressbar", { name: "Storage" });

  expect(storage).toHaveAttribute("aria-valuemax", "4");
  expect(fill(storage).style.width).toBe("75%");
  expect(screen.getByRole("progressbar", { name: "Quota" }).parentElement).toBe(
    storage.parentElement,
  );
});

it("keeps its value between zero and max, and falls back to a max of 100", () => {
  render(
    <>
      <ProgressBar aria-label="Over" value={150} />
      <ProgressBar aria-label="Under" value={-5} />
      <ProgressBar aria-label="Unknown" value={Number.NaN} />
      <ProgressBar aria-label="No max" value={30} max={0} />
      <ProgressBar aria-label="Bad max" value={30} max={Number.NaN} />
      <ProgressBar aria-label="Endless" segmented value={30} max={Number.POSITIVE_INFINITY} />
    </>,
  );
  const values = (name: string) => {
    const bar = screen.getByRole("progressbar", { name });
    return [
      bar.getAttribute("aria-valuenow"),
      bar.getAttribute("aria-valuemax"),
      fill(bar).style.width,
    ];
  };

  expect(values("Over")).toEqual(["100", "100", "100%"]);
  expect(values("Under")).toEqual(["0", "100", "0%"]);
  expect(values("Unknown")).toEqual(["0", "100", "0%"]);
  expect(values("No max")).toEqual(["30", "100", "30%"]);
  expect(values("Bad max")).toEqual(["30", "100", "30%"]);
  expect(screen.getByRole("progressbar", { name: "Endless" }).children).toHaveLength(100);
});

it("draws one segment per step of max, filling each once the value reaches its end", () => {
  render(
    <>
      <ProgressBar aria-label="Strength" segmented value={3.7} max={5} />
      <ProgressBar aria-label="Steps" segmented value={9} max={4.5} />
    </>,
  );
  const strength = screen.getByRole("progressbar", { name: "Strength" });
  const cells = [...strength.children];

  expect(strength).toHaveAttribute("aria-valuenow", "3.7");
  expect(strength).toHaveClass("pc-progress-segmented");
  expect(strength).not.toHaveClass("bg-pc-fg-tint");
  expect(cells).toHaveLength(5);
  expect(cells.map((cell) => cell.classList.contains("bg-pc-primary"))).toEqual([
    true,
    true,
    true,
    false,
    false,
  ]);
  expect(cells[4]).toHaveClass("flex-1", "bg-pc-fg-tint", "shadow-pc-well", "forced-colors:border");
  expect(cells[0]).toHaveClass("forced-colors:border");
  const steps = [...screen.getByRole("progressbar", { name: "Steps" }).children];
  expect(steps).toHaveLength(5);
  expect(steps.every((cell) => cell.classList.contains("bg-pc-primary"))).toBe(true);
});

it("keeps filled and empty apart under forced colours, and stills its fill for reduced motion", async () => {
  render(<ProgressBar aria-label="Upload" value={50} />);
  const bar = screen.getByRole("progressbar");

  expect(bar).toHaveClass(
    "pc-progress",
    "overflow-hidden",
    "bg-pc-fg-tint",
    "shadow-pc-well",
    "forced-colors:border",
    "forced-colors:bg-[Canvas]",
  );
  expect(await rules(["pc-progress", "h-1", "rounded-pc-sm"])).toMatch(
    /\.pc-progress \{ display: block; height: 0\.5rem; border-radius: var\(--radius-pc-pill\); \}.*\.h-1 \{.*\.rounded-pc-sm \{/,
  );
  expect(fill(bar)).toHaveClass(
    "block",
    "h-full",
    "transition-[width]",
    "bg-pc-primary",
    "shadow-pc-filled",
    "motion-reduce:transition-none",
  );
  expect(await rules(fill(bar).className.split(" "))).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:bg-\\\[Highlight\\\] \{ background-color: Highlight; \}/,
  );
});

it("keeps the system colours in a selected row when colours are forced, and its label the text colour there", () => {
  render(
    <>
      <ProgressBar label="Upload" value={50} />
      <ProgressBar aria-label="Sync" value={50} />
    </>,
  );

  expect(screen.getByText("Upload").parentElement).toHaveClass("forced-colors:text-inherit");
  expect(screen.getByText("Upload").parentElement).not.toHaveClass("forced-color-adjust-auto");
  expect(screen.getByRole("progressbar", { name: "Sync" })).toHaveClass("forced-color-adjust-auto");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <ProgressBar aria-label="Upload" value={40} />
      <ProgressBar aria-label="Steps" segmented value={2} max={4} />
    </>,
  );

  expect(await losingOverrides(screen.getByRole("progressbar", { name: "Upload" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("progressbar", { name: "Steps" }))).toEqual([]);
});
