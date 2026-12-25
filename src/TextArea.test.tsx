import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TextArea } from "./TextArea";
import { losingOverrides } from "../test/overrides";

it("is a multi-line text box named by its label, passing its ref and other props to the textarea", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLTextAreaElement>();
  render(
    <TextArea
      ref={ref}
      label="Note"
      id="note"
      name="note"
      rows={4}
      data-track="note"
      className="font-mono"
    />,
  );
  const note = screen.getByRole("textbox", { name: "Note" });

  expect(ref.current).toBe(note);
  expect(note.tagName).toBe("TEXTAREA");
  expect(note).toHaveAttribute("id", "note");
  expect(note).toHaveAttribute("name", "note");
  expect(note).toHaveAttribute("rows", "4");
  expect(note).toHaveAttribute("data-track", "note");
  expect(note.className.endsWith("font-mono")).toBe(true);
  await user.click(screen.getByText("Note"));
  await user.keyboard("Ring twice.{Enter}Leave it at the door.");
  expect(note).toHaveValue("Ring twice.\nLeave it at the door.");
});

it("is described by its description and error, and marked invalid with the danger edge", () => {
  render(
    <>
      <p id="hint">Plain text only.</p>
      <TextArea
        label="Note"
        description="Printed on the label."
        error="Shorten the note."
        aria-describedby="hint"
        required
      />
      <TextArea aria-label="Reply" aria-invalid="true" />
      <TextArea label="Summary" />
    </>,
  );
  const note = screen.getByRole("textbox", { name: "Note" });

  expect(note).toHaveAccessibleDescription(
    "Printed on the label. Shorten the note. Plain text only.",
  );
  expect(note).toBeInvalid();
  expect(note).toBeRequired();
  expect(note).toHaveClass("border-pc-danger", "forced-colors:border-s-4");
  expect(screen.getByRole("textbox", { name: "Reply" })).toHaveClass("border-pc-danger");
  expect(screen.getByRole("textbox", { name: "Summary" })).toHaveClass("border-pc-fg-muted");
  expect(screen.getByRole("textbox", { name: "Summary" })).not.toHaveAttribute("aria-invalid");
});

it("dims the whole field while it is disabled", () => {
  render(<TextArea label="Note" disabled />);
  const note = screen.getByRole("textbox", { name: "Note" });

  expect(note).toBeDisabled();
  expect(
    note.parentElement?.parentElement?.matches(
      ':has(>[data-pc-field]>[data-part="input"]:disabled)',
    ),
  ).toBe(true);
});

it("sits in the same well as the other fields and follows the theme's colour scheme", () => {
  render(<TextArea label="Note" />);

  expect(screen.getByRole("textbox")).toHaveClass(
    "bg-pc-inset",
    "shadow-pc-well",
    "placeholder:text-pc-fg-muted",
    "scheme-light",
    "dark:scheme-dark",
    "focus-visible:outline-pc-primary",
    "disabled:cursor-not-allowed",
  );
});

it("needs a name", () => {
  // @ts-expect-error a field needs a label, aria-label or aria-labelledby
  render(<TextArea />);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<TextArea label="Note" />);

  expect(await losingOverrides(screen.getByRole("textbox"))).toEqual([]);
});
