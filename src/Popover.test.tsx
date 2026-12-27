import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";
import { losingOverrides } from "../test/overrides";

function Filters(props: { onTriggerClick?: () => void }) {
  return (
    <>
      <Popover label="Filters" trigger={<button onClick={props.onTriggerClick}>Filter</button>}>
        <button>Only mine</button>
        <button>Archived</button>
      </Popover>
      <button>Elsewhere</button>
    </>
  );
}

it("opens a named dialog from its trigger and moves focus into it", async () => {
  const user = userEvent.setup();
  render(<Filters />);
  const trigger = screen.getByRole("button", { name: "Filter" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");

  await user.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Filters" });

  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(trigger).toHaveAttribute("aria-controls", dialog.id);
  await waitFor(() => expect(screen.getByRole("button", { name: "Only mine" })).toHaveFocus());
});

it("closes on Escape and returns focus to the trigger", async () => {
  const user = userEvent.setup();
  render(<Filters />);
  await user.click(screen.getByRole("button", { name: "Filter" }));
  await screen.findByRole("dialog");

  const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
  screen.getByRole("button", { name: "Filter" }).dispatchEvent(escape);

  expect(escape.defaultPrevented).toBe(true);
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole("button", { name: "Filter" })).toHaveFocus());
});

it("closes on an outside click without taking focus back", async () => {
  const user = userEvent.setup();
  render(<Filters />);
  await user.click(screen.getByRole("button", { name: "Filter" }));
  await screen.findByRole("dialog");

  await user.click(screen.getByRole("button", { name: "Elsewhere" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus());
});

it("keeps the trigger's own click handler", async () => {
  const user = userEvent.setup();
  const onTriggerClick = vi.fn();
  render(<Filters onTriggerClick={onTriggerClick} />);

  await user.click(screen.getByRole("button", { name: "Filter" }));

  expect(onTriggerClick).toHaveBeenCalledOnce();
  expect(await screen.findByRole("dialog")).toBeInTheDocument();
});

it("can be controlled and passes its ref and other props to the trigger", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLElement>();
  const onOpenChange = vi.fn();
  render(
    <Popover
      label="Filters"
      open
      onOpenChange={onOpenChange}
      ref={ref}
      data-track="filters"
      panelClassName="w-72"
      trigger={<button>Filter</button>}
    >
      <button>Only mine</button>
    </Popover>,
  );
  const dialog = await screen.findByRole("dialog");
  const trigger = screen.getByRole("button", { name: "Filter" });

  expect(ref.current).toBe(trigger);
  expect(trigger).toHaveAttribute("data-track", "filters");
  expect(dialog).toHaveClass("w-72");

  await user.keyboard("{Escape}");

  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

it("can be named by aria-labelledby instead of label", async () => {
  const user = userEvent.setup();
  render(
    <>
      <h2 id="filters-title">Filters</h2>
      <Popover aria-labelledby="filters-title" trigger={<button>Filter</button>}>
        <button>Only mine</button>
      </Popover>
    </>,
  );

  await user.click(screen.getByRole("button", { name: "Filter" }));

  expect(await screen.findByRole("dialog", { name: "Filters" })).not.toHaveAttribute("aria-label");
});

it("works with a Tooltip around its trigger", async () => {
  const user = userEvent.setup();
  render(
    <Popover
      label="Filters"
      trigger={
        <Tooltip content="Filter the list">
          <button>Filter</button>
        </Tooltip>
      }
    >
      <button>Only mine</button>
    </Popover>,
  );
  const trigger = screen.getByRole("button", { name: "Filter" });

  await user.hover(trigger);
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Filter the list");

  await user.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Filters" });
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(trigger).toHaveAttribute("aria-controls", dialog.id);
});

it("works inside a Tooltip", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Filter the list">
      <Popover label="Filters" trigger={<button>Filter</button>}>
        <button>Only mine</button>
      </Popover>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button", { name: "Filter" });

  await user.hover(trigger);
  const tooltip = await screen.findByRole("tooltip");
  expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);

  await user.click(trigger);
  expect(await screen.findByRole("dialog", { name: "Filters" })).not.toHaveAttribute(
    "aria-describedby",
  );
  expect(trigger).toHaveAttribute("aria-expanded", "true");
});

it("keeps its trigger's own description beside a wrapping Tooltip's", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Filter the list">
      <Popover label="Filters" trigger={<button aria-describedby="hint">Filter</button>}>
        <button>Only mine</button>
      </Popover>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button", { name: "Filter" });

  await user.tab();

  expect(trigger).toHaveAttribute(
    "aria-describedby",
    `hint ${(await screen.findByRole("tooltip")).id}`,
  );
});

it("lets Escape close a tooltip inside it before closing itself", async () => {
  const user = userEvent.setup();
  render(
    <Popover label="Filters" trigger={<button>Filter</button>}>
      <button>Only mine</button>
      <Tooltip content="Clears every filter">
        <button>Reset</button>
      </Tooltip>
    </Popover>,
  );
  await user.click(screen.getByRole("button", { name: "Filter" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Only mine" })).toHaveFocus());

  await user.tab();
  expect(await screen.findByRole("tooltip")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <Popover label="Filters" defaultOpen trigger={<button type="button">Filter</button>}>
      Body
    </Popover>,
  );

  expect(await losingOverrides(await screen.findByRole("dialog"))).toEqual([]);
});

it("opens its panel in the theme and mode around its trigger", async () => {
  const user = userEvent.setup();
  render(
    <div className="dark" data-pc-theme="ledger">
      <Filters />
    </div>,
  );

  await user.click(screen.getByRole("button", { name: "Filter" }));
  const dialog = await screen.findByRole("dialog", { name: "Filters" });

  expect(dialog).toHaveClass("dark");
  expect(dialog).toHaveAttribute("data-pc-theme", "ledger");
});

it("leaves its panel unmarked outside a theme", async () => {
  const user = userEvent.setup();
  render(<Filters />);

  await user.click(screen.getByRole("button", { name: "Filter" }));
  const dialog = await screen.findByRole("dialog", { name: "Filters" });

  expect(dialog).not.toHaveClass("dark", "pc-light");
  expect(dialog).not.toHaveAttribute("data-pc-theme");
});

it("reads in its trigger's direction, and a tooltip likewise", async () => {
  const user = userEvent.setup();
  render(
    <div style={{ direction: "rtl" }}>
      <Popover label="Filters" defaultOpen trigger={<button type="button">Filter</button>}>
        Body
      </Popover>
      <Tooltip content="Add a row" delay={0}>
        <button type="button">Add</button>
      </Tooltip>
    </div>,
  );

  expect(await screen.findByRole("dialog", { name: "Filters" })).toHaveAttribute("dir", "rtl");
  await user.hover(screen.getByRole("button", { name: "Add" }));
  expect(await screen.findByRole("tooltip")).toHaveAttribute("dir", "rtl");
});

it("follows the page, not a copy of its mode and theme, when both are set on the page itself", async () => {
  document.body.className = "pc-light";
  document.body.dataset.pcTheme = "ledger";
  onTestFinished(() => {
    document.body.className = "";
    delete document.body.dataset.pcTheme;
  });
  render(
    <Popover label="Help" defaultOpen trigger={<button type="button">Why?</button>}>
      Signs you out everywhere.
    </Popover>,
  );
  const help = await screen.findByRole("dialog", { name: "Help" });

  expect(help).not.toHaveClass("pc-light");
  expect(help).not.toHaveAttribute("data-pc-theme");
});
