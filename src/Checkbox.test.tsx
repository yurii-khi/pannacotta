import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Checkbox } from "./Checkbox";
import { losingOverrides } from "../test/overrides";

it("is a checkbox named by its label that toggles on click and Space", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Checkbox onChange={onChange}>Remember me</Checkbox>);
  const box = screen.getByRole("checkbox", { name: "Remember me" });

  await user.click(screen.getByText("Remember me"));
  expect(box).toBeChecked();

  await user.keyboard(" ");
  expect(box).not.toBeChecked();
  expect(onChange).toHaveBeenCalledTimes(2);
});

it("reports a mixed state when indeterminate", () => {
  render(<Checkbox indeterminate>All rows</Checkbox>);

  expect(screen.getByRole("checkbox")).toBePartiallyChecked();
});

it("forwards its ref and passes other props to the input", () => {
  const ref = createRef<HTMLInputElement>();
  render(
    <Checkbox ref={ref} data-track="remember" defaultChecked>
      Remember me
    </Checkbox>,
  );
  const box = screen.getByRole("checkbox");

  expect(ref.current).toBe(box);
  expect(box).toHaveAttribute("data-track", "remember");
  expect(box).toBeChecked();
});

it("ignores clicks when disabled", async () => {
  const user = userEvent.setup();
  render(<Checkbox disabled>Remember me</Checkbox>);

  await user.click(screen.getByRole("checkbox"));

  expect(screen.getByRole("checkbox")).not.toBeChecked();
});

it("accepts aria-label instead of visible text, and requires one of them", () => {
  render(<Checkbox aria-label="Select row" />);
  expect(screen.getByRole("checkbox", { name: "Select row" })).toBeInTheDocument();

  // @ts-expect-error a checkbox needs an accessible name
  void (<Checkbox />);
});

it("keeps a border on a checked or mixed box when the system forces colours", async () => {
  render(<Checkbox>Remember me</Checkbox>);
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const output = build(screen.getByRole("checkbox").className.split(" ")).replace(/\s+/g, " ");

  for (const state of ["checked", "indeterminate"]) {
    const removed = output.indexOf(
      `.${state}\\:border-0:${state} { border-style: var(--tw-border-style); border-width: 0px; }`,
    );
    const restored = output.indexOf(
      `.forced-colors\\:${state}\\:border:${state} { border-style: var(--tw-border-style); border-width: 1px; }`,
    );
    expect(removed, state).toBeGreaterThan(-1);
    expect(output.lastIndexOf("@media (forced-colors: active) {", restored), state).toBeGreaterThan(
      removed,
    );
  }
});

it("draws its tick and dash in the system's text colour when the system forces colours", async () => {
  const { container } = render(<Checkbox>Remember me</Checkbox>);
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const marks = [...container.querySelectorAll("svg")];

  expect(marks).toHaveLength(2);
  for (const mark of marks) {
    const classes = mark.getAttribute("class")?.split(" ") ?? [];
    expect(classes).toContain("forced-colors:text-[CanvasText]");
    expect(build(classes).replace(/\s+/g, " ")).toContain(
      "@media (forced-colors: active) { .forced-colors\\:text-\\[CanvasText\\] { color: CanvasText; } }",
    );
  }
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<Checkbox>Only mine</Checkbox>);

  expect(await losingOverrides(screen.getByRole("checkbox"))).toEqual([]);
});

it("turns to the danger colour while invalid, checked or not, with a thicker edge when colours are forced", async () => {
  render(<Checkbox aria-invalid>Accept the terms</Checkbox>);
  const { build } = await compile(
    `${readFileSync("src/tokens.css", "utf8")}\n@tailwind utilities;`,
  );
  const css = build(screen.getByRole("checkbox").className.split(" ")).replace(/\s+/g, " ");
  const at = (rule: string) => {
    expect(css).toContain(rule);
    return css.indexOf(rule);
  };

  at(
    '.aria-invalid\\:border-pc-danger[aria-invalid="true"] { border-color: var(--color-pc-danger); }',
  );
  for (const state of ["checked", "indeterminate"]) {
    expect(
      at(`.aria-invalid\\:${state}\\:bg-pc-danger[aria-invalid="true"]:${state} {`),
    ).toBeGreaterThan(at(`.${state}\\:bg-pc-primary:${state} {`));
  }
  expect(at('.forced-colors\\:aria-invalid\\:border-2[aria-invalid="true"] {')).toBeGreaterThan(
    at(".forced-colors\\:checked\\:border:checked {"),
  );
});
