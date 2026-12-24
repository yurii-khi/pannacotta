import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { Kbd } from "./Kbd";
import { losingOverrides } from "../test/overrides";

it("is a kbd element, passing its ref and other props to it", () => {
  const ref = createRef<HTMLElement>();
  render(
    <Kbd ref={ref} data-track="jump" className="ms-1">
      F6
    </Kbd>,
  );
  const key = screen.getByText("F6");

  expect(ref.current).toBe(key);
  expect(key.tagName).toBe("KBD");
  expect(key).toHaveAttribute("data-track", "jump");
  expect(key.className.endsWith("ms-1")).toBe(true);
});

it("is a raised cap that keeps an edge and the system colours when they are forced", () => {
  render(<Kbd>F6</Kbd>);

  expect(screen.getByText("F6")).toHaveClass(
    "bg-pc-raised",
    "shadow-pc-raised",
    "forced-color-adjust-auto",
    "forced-colors:border",
  );
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<Kbd>F6</Kbd>);

  expect(await losingOverrides(screen.getByText("F6"))).toEqual([]);
});
