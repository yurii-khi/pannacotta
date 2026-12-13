import { render, screen } from "@testing-library/react";
import { Demo } from "./Demo";

it("shows every token section in both themes", () => {
  render(<Demo />);

  for (const theme of ["Light", "Dark"]) {
    expect(screen.getByRole("heading", { level: 2, name: theme })).toBeInTheDocument();
  }
  for (const section of ["Neutral scale", "Surfaces", "Signals", "Radius and shadow", "Type"]) {
    expect(screen.getAllByRole("heading", { level: 3, name: section })).toHaveLength(2);
  }
});

it("renders the dark sheet inside a .dark scope", () => {
  render(<Demo />);

  expect(screen.getByRole("heading", { level: 2, name: "Dark" }).parentElement).toHaveClass("dark");
  expect(screen.getByRole("heading", { level: 2, name: "Light" }).parentElement).not.toHaveClass(
    "dark",
  );
});
