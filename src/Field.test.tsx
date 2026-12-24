import { render, screen } from "@testing-library/react";
import { Field } from "./Field";
import { losingOverrides } from "../test/overrides";

it("wires a consumer's own control to its label, description and error", () => {
  render(
    <Field label="Notes" description="Shown to buyers." error="Too long." className="mt-2">
      {(control) => <textarea {...control} />}
    </Field>,
  );
  const notes = screen.getByRole("textbox", { name: "Notes" });

  expect(notes).toHaveAccessibleDescription("Shown to buyers. Too long.");
  expect(notes).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByText("Too long.")).toHaveClass("text-pc-danger");
  expect(screen.getByText("Shown to buyers.")).toHaveClass("text-pc-fg-muted");
  expect(notes.parentElement?.className.endsWith("mt-2")).toBe(true);
});

it("keeps the consumer's id, extra description and non-boolean aria-invalid", () => {
  render(
    <>
      <p id="hint">Use full sentences.</p>
      <Field label="Notes" id="notes" aria-describedby="hint" aria-invalid="grammar">
        {(control, { invalid }) => <textarea {...control} data-invalid={invalid} />}
      </Field>
    </>,
  );
  const notes = screen.getByRole("textbox", { name: "Notes" });

  expect(notes).toHaveAttribute("id", "notes");
  expect(notes).toHaveAccessibleDescription("Use full sentences.");
  expect(notes).toHaveAttribute("aria-invalid", "grammar");
  expect(notes).toHaveAttribute("data-invalid", "false");
});

it("tells the control it is invalid when the consumer marks it so", () => {
  render(
    <Field label="Notes" aria-invalid="true">
      {(control, { invalid }) => <textarea {...control} data-invalid={invalid} />}
    </Field>,
  );

  expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute("data-invalid", "true");
});

it("makes the consumer's control required", () => {
  render(
    <Field label="Notes" required>
      {(control) => <textarea {...control} />}
    </Field>,
  );

  expect(screen.getByRole("textbox", { name: "Notes" })).toBeRequired();
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <Field label="Zone" className="zone">
      {(control) => <input {...control} />}
    </Field>,
  );

  expect(await losingOverrides(document.querySelector(".zone"))).toEqual([]);
});
