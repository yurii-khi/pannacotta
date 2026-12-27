import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "./Tooltip";
import { losingOverrides } from "../test/overrides";

it("shows on keyboard focus, describes its trigger and hides on Escape without moving focus", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Saves your draft">
      <button aria-describedby="hint">Save</button>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button", { name: "Save" });

  await user.tab();
  const tooltip = await screen.findByRole("tooltip");

  expect(tooltip).toHaveTextContent("Saves your draft");
  expect(trigger.getAttribute("aria-describedby")?.split(" ")).toEqual(["hint", tooltip.id]);

  const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  trigger.dispatchEvent(escape);

  expect(escape.defaultPrevented).toBe(true);
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-describedby", "hint");
});

it("leaves its trigger's description alone with describes off, on focus as on hover", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Search" describes={false}>
      <button aria-label="Search" aria-describedby="hint">
        <svg />
      </button>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button", { name: "Search" });

  await user.tab();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Search");
  expect(trigger).toHaveAttribute("aria-describedby", "hint");

  await user.keyboard("{Escape}");
  await user.hover(trigger);
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  expect(trigger).toHaveAttribute("aria-describedby", "hint");
});

it("shows on hover after its delay and hides when the pointer leaves", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Saves your draft" delay={0}>
      <button>Save</button>
    </Tooltip>,
  );

  await user.hover(screen.getByRole("button"));
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();

  await user.unhover(screen.getByRole("button"));
  await user.hover(document.body);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

it("keeps the trigger's own ref and handlers", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLButtonElement>();
  const onFocus = vi.fn();
  const onClick = vi.fn();
  render(
    <Tooltip content="Saves your draft">
      <button ref={ref} onFocus={onFocus} onClick={onClick}>
        Save
      </button>
    </Tooltip>,
  );

  await user.tab();
  await user.keyboard("{Enter}");

  expect(ref.current).toBe(screen.getByRole("button"));
  expect(onFocus).toHaveBeenCalledOnce();
  expect(onClick).toHaveBeenCalledOnce();
});

it("passes its ref and other props to the trigger, and panelClassName to the tooltip", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLElement>();
  const onPointerEnter = vi.fn();
  render(
    <Tooltip
      content="Saves your draft"
      ref={ref}
      data-track="save"
      onPointerEnter={onPointerEnter}
      panelClassName="w-40"
    >
      <button>Save</button>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button");

  await user.hover(trigger);
  await user.tab();

  expect(ref.current).toBe(trigger);
  expect(trigger).toHaveAttribute("data-track", "save");
  expect(onPointerEnter).toHaveBeenCalled();
  expect(await screen.findByRole("tooltip")).toHaveClass("w-40");
});

it("stays open while the pointer moves onto it", async () => {
  const user = userEvent.setup();
  const box = (top: number) => () => DOMRect.fromRect({ x: 0, y: top, width: 100, height: 30 });
  render(
    <Tooltip content="Saves your draft" delay={0}>
      <button>Save</button>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button");
  trigger.getBoundingClientRect = box(100);

  await user.pointer({ target: trigger, coords: { clientX: 50, clientY: 110 } });
  const tooltip = await screen.findByRole("tooltip");
  tooltip.getBoundingClientRect = box(64);
  await user.pointer([
    { target: trigger, coords: { clientX: 50, clientY: 101 } },
    { target: tooltip, coords: { clientX: 50, clientY: 80 } },
  ]);

  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

it("stays open on keyboard focus when the pointer leaves", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Saves your draft" delay={0}>
      <button>Save</button>
    </Tooltip>,
  );

  await user.tab();
  await user.hover(screen.getByRole("button"));
  await user.unhover(screen.getByRole("button"));
  await user.hover(document.body);

  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});

it("takes the dark theme from its trigger's surroundings", async () => {
  const user = userEvent.setup();
  render(
    <div className="dark">
      <Tooltip content="Saves your draft">
        <button>Save</button>
      </Tooltip>
    </div>,
  );

  await user.tab();

  expect(await screen.findByRole("tooltip")).toHaveClass("dark");
});

it("takes the nearest mode and theme from its trigger's surroundings", async () => {
  const user = userEvent.setup();
  render(
    <div className="dark" data-pc-theme="sorbet">
      <div className="pc-light" data-pc-theme="ledger">
        <Tooltip content="Saves your draft">
          <button>Save</button>
        </Tooltip>
      </div>
    </div>,
  );

  await user.tab();
  const tooltip = await screen.findByRole("tooltip");

  expect(tooltip).toHaveClass("pc-light");
  expect(tooltip).not.toHaveClass("dark");
  expect(tooltip).toHaveAttribute("data-pc-theme", "ledger");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Saves your draft">
      <button type="button">Save</button>
    </Tooltip>,
  );
  await user.tab();

  expect(await losingOverrides(await screen.findByRole("tooltip"))).toEqual([]);
});
