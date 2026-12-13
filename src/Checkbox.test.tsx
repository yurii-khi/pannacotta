import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./Checkbox";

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
