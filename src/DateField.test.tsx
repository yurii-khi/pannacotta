import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateField } from "./DateField";

it("is a labelled date input that passes its ref and props to the input", () => {
  const ref = createRef<HTMLInputElement>();
  render(<DateField ref={ref} label="Publish on" data-track="publish" description="Local time." />);
  const input = screen.getByLabelText("Publish on");

  expect(ref.current).toBe(input);
  expect(input).toHaveAttribute("type", "date");
  expect(input).toHaveAttribute("data-track", "publish");
  expect(input).toHaveAccessibleDescription("Local time.");
  expect(screen.queryByRole("group")).toBeNull();
});

it("fills in a preset's date when an uncontrolled field's preset is pressed", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <DateField
      label="Publish on"
      onChange={(event) => onChange(event.target.value)}
      presetsLabel="Quick dates"
      presets={[
        { label: "Today", value: "2026-12-15", "data-track": "date-today" },
        { label: "Tomorrow", value: "2026-12-16", variant: "ghost" },
      ]}
    />,
  );
  const group = screen.getByRole("group", { name: "Quick dates" });
  const tomorrow = screen.getByRole("button", { name: "Tomorrow" });

  expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute("data-track", "date-today");
  expect(group.contains(tomorrow)).toBe(true);
  expect(tomorrow).not.toHaveClass("bg-pc-raised");
  await user.click(tomorrow);
  expect(screen.getByLabelText("Publish on")).toHaveValue("2026-12-16");
  expect(onChange).toHaveBeenCalledWith("2026-12-16");
  expect(tomorrow).toHaveFocus();
});

it("lets a controlled field take the preset through its onChange", async () => {
  const user = userEvent.setup();
  function Controlled() {
    const [date, setDate] = useState("");
    return (
      <DateField
        label="Publish on"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        presetsLabel="Quick dates"
        presets={[{ label: "Today", value: "2026-12-15" }]}
      />
    );
  }
  render(<Controlled />);

  await user.click(screen.getByRole("button", { name: "Today" }));
  expect(screen.getByLabelText("Publish on")).toHaveValue("2026-12-15");
});

it("runs a preset's own click first and skips the fill when it prevents default", async () => {
  const user = userEvent.setup();
  const calls: string[] = [];
  render(
    <DateField
      label="Publish on"
      defaultValue="2026-01-01"
      presetsLabel="Quick dates"
      presets={[
        {
          label: "Today",
          value: "2026-12-15",
          onClick: (event) => {
            calls.push("preset");
            event.preventDefault();
          },
        },
      ]}
    />,
  );

  await user.click(screen.getByRole("button", { name: "Today" }));
  expect(calls).toEqual(["preset"]);
  expect(screen.getByLabelText("Publish on")).toHaveValue("2026-01-01");
});

it("offers no presets on a disabled or read-only field, nor an empty group", () => {
  const presets = [{ label: "Today", value: "2026-12-15" }];
  const { rerender } = render(
    <DateField label="Due" disabled presetsLabel="Quick dates" presets={presets} />,
  );
  expect(screen.queryByRole("group")).toBeNull();

  rerender(<DateField label="Due" readOnly presetsLabel="Quick dates" presets={presets} />);
  expect(screen.queryByRole("group")).toBeNull();

  rerender(<DateField label="Due" presetsLabel="Quick dates" presets={[]} />);
  expect(screen.queryByRole("group")).toBeNull();
});

it("keeps the same input while presets come and go", () => {
  const presets = [{ label: "Today", value: "2026-12-15" }];
  const { rerender } = render(<DateField label="Due" defaultValue="2026-01-02" />);
  const input = screen.getByLabelText("Due");

  rerender(
    <DateField
      label="Due"
      defaultValue="2026-01-02"
      presetsLabel="Quick dates"
      presets={presets}
    />,
  );
  expect(screen.getByLabelText("Due")).toBe(input);
  rerender(
    <DateField
      label="Due"
      defaultValue="2026-01-02"
      disabled
      presetsLabel="Quick dates"
      presets={presets}
    />,
  );
  expect(screen.getByLabelText("Due")).toBe(input);
});

it("takes two presets for the same date without a key clash, and sits at its own height", () => {
  const error = vi.spyOn(console, "error");
  render(
    <DateField
      label="Due"
      presetsLabel="Quick dates"
      presets={[
        { label: "Today", value: "2026-12-15" },
        { label: "Now", value: "2026-12-15" },
      ]}
    />,
  );

  expect(screen.getAllByRole("button")).toHaveLength(2);
  expect(error).not.toHaveBeenCalled();
  expect(screen.getByRole("group").parentElement).toHaveClass("grid", "content-start");
});
