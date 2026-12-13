import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconButton } from "./IconButton";

const Icon = () => <svg data-testid="icon" />;

it("is named by its label, with the icon hidden", () => {
  render(<IconButton label="Close" icon={<Icon />} />);

  expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("type", "button");
  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
});

it("holds a single icon part, so the shared button geometry makes it a circle", () => {
  render(<IconButton label="Close" icon={<Icon />} />);
  const button = screen.getByRole("button");

  expect(button.children).toHaveLength(1);
  expect(button.children[0]).toHaveAttribute("data-part", "icon");
});

it("requires a label", () => {
  // @ts-expect-error an icon-only button needs an accessible name
  render(<IconButton icon={<Icon />} />);
});

it("forwards its ref and passes other props to the button element", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLButtonElement>();
  const onClick = vi.fn();
  render(
    <IconButton ref={ref} label="Close" icon={<Icon />} data-track="close" onClick={onClick} />,
  );
  const button = screen.getByRole("button");

  await user.click(button);

  expect(ref.current).toBe(button);
  expect(button).toHaveAttribute("data-track", "close");
  expect(onClick).toHaveBeenCalledOnce();
});

it("activates on Enter and Space, and not when disabled", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const { rerender } = render(<IconButton label="Close" icon={<Icon />} onClick={onClick} />);

  await user.tab();
  await user.keyboard("{Enter}");
  await user.keyboard(" ");
  expect(onClick).toHaveBeenCalledTimes(2);

  rerender(<IconButton label="Close" icon={<Icon />} onClick={onClick} disabled />);
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toBeDisabled();
  expect(onClick).toHaveBeenCalledTimes(2);
});
