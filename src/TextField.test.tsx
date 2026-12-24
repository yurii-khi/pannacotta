import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TextField } from "./TextField";
import { losingOverrides } from "../test/overrides";

it("is a text box named by its label and described by its description", async () => {
  const user = userEvent.setup();
  render(<TextField label="Email" description="We never share it." />);
  const field = screen.getByRole("textbox", { name: "Email" });

  expect(field).toHaveAccessibleDescription("We never share it.");
  expect(field).toBeValid();
  await user.click(screen.getByText("Email"));
  expect(field).toHaveFocus();
});

it("marks an error as invalid and describes the field with its own text before the consumer's", () => {
  render(
    <>
      <p id="hint">Work address.</p>
      <TextField
        label="Email"
        description="We never share it."
        error="Enter a valid address."
        aria-describedby="hint"
      />
    </>,
  );
  const field = screen.getByRole("textbox", { name: "Email" });

  expect(field).toBeInvalid();
  expect(field).toHaveAccessibleDescription(
    "We never share it. Enter a valid address. Work address.",
  );
});

it("keeps a consumer's aria-invalid when there is no error message", () => {
  render(<TextField label="Email" aria-invalid />);

  expect(screen.getByRole("textbox")).toBeInvalid();
});

it("is required without the marker joining its name", () => {
  render(<TextField label="Email" required />);
  const field = screen.getByRole("textbox", { name: "Email" });

  expect(field).toBeRequired();
  expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
});

it("can be disabled", () => {
  render(<TextField label="Email" disabled />);

  expect(screen.getByRole("textbox", { name: "Email" })).toBeDisabled();
});

it("takes its invalid, disabled and focus looks from its own input, not from controls in its slots", () => {
  const { container } = render(
    <TextField
      label="Code"
      start={<input type="checkbox" aria-label="Lock" disabled />}
      end={<input aria-label="Pin" aria-invalid="true" />}
    />,
  );
  const box = container.querySelector("[data-pc-field]");
  const field = screen.getByRole("textbox", { name: "Code" });

  expect(box?.className).not.toContain("danger");
  expect(box?.parentElement?.className).toContain(
    "has-[>[data-pc-field]>[data-part=input]:disabled]:opacity-50",
  );
  expect(box?.parentElement?.matches(':has(>[data-pc-field]>[data-part="input"]:disabled)')).toBe(
    false,
  );
  expect(field.matches('[data-pc-field] > [data-part="input"]')).toBe(true);
  expect(box).toHaveClass("has-[>[data-part=input]:focus-visible]:outline-2");
});

it("turns its border to danger when it has an error or the consumer marks it invalid", () => {
  const { container } = render(
    <>
      <TextField label="Email" error="Enter a full address." />
      <TextField label="Phone" aria-invalid="true" />
    </>,
  );

  const invalid = container.querySelectorAll("[data-pc-field].border-pc-danger");
  expect(invalid).toHaveLength(2);
  for (const field of invalid) expect(field).toHaveClass("forced-colors:border-s-4");
});

it("focuses its input on a primary press of the box around it, leaving focus to the controls in its slots", async () => {
  const user = userEvent.setup();
  render(
    <TextField label="Price" start={<span>€</span>} end={<button type="button">Convert</button>} />,
  );

  await user.click(screen.getByText("€"));
  expect(screen.getByRole("textbox", { name: "Price" })).toHaveFocus();

  await user.click(screen.getByRole("button", { name: "Convert" }));
  expect(screen.getByRole("button", { name: "Convert" })).toHaveFocus();

  expect(fireEvent.mouseDown(screen.getByText("€"), { button: 2 })).toBe(true);
});

it("leaves a select in a slot its own press", async () => {
  const user = userEvent.setup();
  render(
    <TextField
      label="Weight"
      end={
        <select aria-label="Unit">
          <option>kg</option>
          <option>lb</option>
        </select>
      }
    />,
  );
  const unit = screen.getByRole("combobox", { name: "Unit" });

  await user.click(unit);
  expect(unit).toHaveFocus();
});

it("takes an aria-label instead of a visible label", () => {
  render(<TextField aria-label="Filter rows" />);

  expect(screen.getByRole("textbox", { name: "Filter rows" })).toBeInTheDocument();
  expect(document.querySelector("label")).toBeNull();
});

it("forwards its ref, id and other props to the input and renders its start and end", () => {
  const ref = createRef<HTMLInputElement>();
  render(
    <TextField
      ref={ref}
      id="price"
      label="Price"
      className="text-right"
      data-track="price"
      start={<span>€</span>}
      end={<span>per month</span>}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Price" });

  expect(ref.current).toBe(field);
  expect(field).toHaveAttribute("id", "price");
  expect(field).toHaveAttribute("data-track", "price");
  expect(field).toHaveClass("text-right");
  expect(field.previousSibling).toHaveTextContent("€");
  expect(field.nextSibling).toHaveTextContent("per month");
});

it("needs a name", () => {
  // @ts-expect-error -- a field needs a label, aria-label or aria-labelledby
  render(<TextField />);
});

it("follows the theme's colour scheme, so native date and number parts stay readable", () => {
  render(<TextField label="Due" type="date" />);

  expect(screen.getByLabelText("Due")).toHaveClass("scheme-light", "dark:scheme-dark");
});

it("keeps its rows at their own height beside a taller neighbour and shrinks inside narrow parents", () => {
  render(<TextField label="Price" />);
  const box = screen.getByLabelText("Price").parentElement;

  expect(box).toHaveClass("min-w-0");
  expect(box?.parentElement).toHaveClass("content-start");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<TextField label="Email" />);

  expect(await losingOverrides(screen.getByRole("textbox"))).toEqual([]);
});
