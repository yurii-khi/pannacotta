import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Select } from "./Select";
import { losingOverrides } from "../test/overrides";

const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

function Region(props: Partial<Parameters<typeof Select>[0]>) {
  return (
    <Select label="Region" {...props}>
      <option value="north">North</option>
      <option value="south">South</option>
    </Select>
  );
}

it("is a native select named by its label, passing its ref and other props to the select", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLSelectElement>();
  const onChange = vi.fn();
  render(
    <Region
      ref={ref}
      id="region"
      data-track="region"
      className="font-mono"
      onChange={(event) => onChange(event.target.value)}
    />,
  );
  const select = screen.getByRole("combobox", { name: "Region" });

  expect(ref.current).toBe(select);
  expect(select.tagName).toBe("SELECT");
  expect(select).toHaveAttribute("id", "region");
  expect(select).toHaveAttribute("data-track", "region");
  expect(select.className.endsWith("font-mono")).toBe(true);
  expect(select.matches('[data-pc-field] > [data-part="input"]')).toBe(true);
  await user.selectOptions(select, "south");
  expect(onChange).toHaveBeenCalledWith("south");
});

it("is described by its description and error, and marked invalid with the danger edge", () => {
  render(
    <>
      <p id="hint">Ask the office.</p>
      <Region
        description="Where you sell."
        error="Choose a region."
        aria-describedby="hint"
        required
      />
      <Region label="Zone" aria-invalid="true" />
      <Region label="Area" />
    </>,
  );
  const region = screen.getByRole("combobox", { name: "Region" });

  expect(region).toHaveAccessibleDescription("Where you sell. Choose a region. Ask the office.");
  expect(region).toHaveAttribute("aria-invalid", "true");
  expect(region).toBeRequired();
  expect(
    document.querySelector(`label[for="${region.id}"] [aria-hidden="true"]`),
  ).toHaveTextContent("*");
  expect(region).toHaveClass("border-pc-danger");
  expect(screen.getByRole("combobox", { name: "Zone" })).toHaveClass("border-pc-danger");
  expect(region).toHaveClass("forced-colors:border-s-4");
  expect(screen.getByRole("combobox", { name: "Area" })).toHaveClass("border-pc-fg-muted");
  expect(screen.getByRole("combobox", { name: "Area" })).not.toHaveAttribute("aria-invalid");
});

it("draws its own chevron over a well that follows the theme's colour scheme", async () => {
  render(<Region />);
  const select = screen.getByRole("combobox", { name: "Region" });
  const chevron = select.nextElementSibling as SVGElement;

  expect(select).toHaveClass(
    "appearance-none",
    "pc-select",
    "bg-pc-inset",
    "shadow-pc-well",
    "scheme-light",
    "dark:scheme-dark",
    "focus-visible:outline-pc-primary",
    "disabled:cursor-not-allowed",
  );
  expect(chevron).toHaveAttribute("aria-hidden", "true");
  expect(chevron).toHaveClass("pointer-events-none", "end-3", "forced-colors:text-[CanvasText]");
  expect(await rules(select.className.split(" "))).toMatch(
    /\.dark\\:scheme-dark:where\(\.dark, \.dark \*\) \{ color-scheme: dark; \}/,
  );
});

it("dims the whole field while its select is disabled", () => {
  render(<Region disabled />);
  const select = screen.getByRole("combobox", { name: "Region" });

  expect(select).toBeDisabled();
  expect(
    select.parentElement?.parentElement?.matches(
      ':has(>[data-pc-field]>[data-part="input"]:disabled)',
    ),
  ).toBe(true);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<Select label="Region" />);

  expect(await losingOverrides(screen.getByRole("combobox"))).toEqual([]);
});
