import { readFileSync } from "node:fs";
import { act, createRef, useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { Dialog } from "./Dialog";
import { Popover } from "./Popover";
import { TextField } from "./TextField";
import { Toolbar } from "./Toolbar";
import { Tooltip } from "./Tooltip";
import { losingOverrides } from "../test/overrides";

function Formatting(props: { orientation?: "horizontal" | "vertical" }) {
  return (
    <>
      <button>Before</button>
      <Toolbar aria-label="Formatting" {...props}>
        <Button>Bold</Button>
        <Button disabled>Italic</Button>
        <Button>Underline</Button>
        <IconButton label="Clear" icon={null} />
      </Toolbar>
      <button>After</button>
    </>
  );
}

const button = (name: string) => screen.getByRole("button", { name });

it("is a named toolbar, horizontal by default", () => {
  render(<Formatting />);

  const toolbar = screen.getByRole("toolbar", { name: "Formatting" });
  expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
});

it("is one tab stop", async () => {
  const user = userEvent.setup();
  render(<Formatting />);

  await user.tab();
  await user.tab();
  expect(button("Bold")).toHaveFocus();

  await user.tab();
  expect(button("After")).toHaveFocus();
  expect(button("Italic")).toHaveAttribute("tabindex", "-1");
});

it("moves with the arrow keys, wrapping and skipping disabled items, and jumps with Home and End", async () => {
  const user = userEvent.setup();
  render(<Formatting />);
  await user.click(button("Bold"));

  await user.keyboard("{ArrowRight}");
  expect(button("Underline")).toHaveFocus();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(button("Bold")).toHaveFocus();
  await user.keyboard("{ArrowLeft}");
  expect(button("Clear")).toHaveFocus();
  await user.keyboard("{Home}");
  expect(button("Bold")).toHaveFocus();
  await user.keyboard("{End}");
  expect(button("Clear")).toHaveFocus();
});

it("uses the up and down arrows when vertical", async () => {
  const user = userEvent.setup();
  render(<Formatting orientation="vertical" />);
  await user.click(button("Bold"));

  expect(screen.getByRole("toolbar")).toHaveAttribute("aria-orientation", "vertical");
  await user.keyboard("{ArrowRight}");
  expect(button("Bold")).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(button("Underline")).toHaveFocus();
  await user.keyboard("{ArrowUp}");
  expect(button("Bold")).toHaveFocus();
});

it("returns to the last focused item when tabbed back into", async () => {
  const user = userEvent.setup();
  render(<Formatting />);
  await user.click(button("Bold"));
  await user.keyboard("{ArrowRight}");

  await user.tab();
  await user.tab({ shift: true });

  expect(button("Underline")).toHaveFocus();
});

it("passes its ref and other props to the toolbar and lets its handlers run first", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLDivElement>();
  const onKeyDown = vi.fn(
    (event: React.KeyboardEvent) => event.key === "End" && event.preventDefault(),
  );
  render(
    <Toolbar aria-label="Formatting" ref={ref} data-track="format" onKeyDown={onKeyDown}>
      <Button>Bold</Button>
      <Button>Underline</Button>
    </Toolbar>,
  );
  await user.click(button("Bold"));

  await user.keyboard("{End}");

  expect(ref.current).toBe(screen.getByRole("toolbar"));
  expect(ref.current).toHaveAttribute("data-track", "format");
  expect(onKeyDown).toHaveBeenCalled();
  expect(button("Bold")).toHaveFocus();
});

it("composes with Tooltip and Popover", async () => {
  const user = userEvent.setup();
  render(
    <Toolbar aria-label="Table">
      <Tooltip content="Add a row">
        <IconButton label="Add" icon={null} />
      </Tooltip>
      <Popover label="Filters" trigger={<Button>Filter</Button>}>
        <button>Only mine</button>
        <button>Archived</button>
      </Popover>
    </Toolbar>,
  );
  await user.tab();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Add a row");

  await user.keyboard("{ArrowRight}");
  expect(button("Filter")).toHaveFocus();
  await user.keyboard("{Enter}");
  await screen.findByRole("dialog", { name: "Filters" });
  await user.click(button("Only mine"));
  await user.keyboard("{ArrowRight}");

  expect(button("Only mine")).toHaveFocus();
  expect(button("Add")).toHaveAttribute("tabindex", "-1");
  expect(button("Filter")).toHaveAttribute("tabindex", "0");
});

it("skips the focus guards of an open Popover and lets Tab enter its panel", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Toolbar aria-label="Table">
        <Button>Add</Button>
        <Popover open label="Filters" trigger={<Button>Filter</Button>}>
          <button>Only mine</button>
        </Popover>
        <Button>Export</Button>
      </Toolbar>
      <button>After</button>
    </>,
  );
  await waitFor(() => expect(button("Only mine")).toHaveFocus());

  act(() => button("Filter").focus());
  await user.keyboard("{ArrowRight}");
  expect(button("Export")).toHaveFocus();

  act(() => button("Filter").focus());
  await user.tab();
  expect(button("Only mine")).toHaveFocus();
});

function Saver() {
  const [busy, setBusy] = useState(false);
  return (
    <Button disabled={busy} onClick={() => setBusy(true)}>
      Save
    </Button>
  );
}

function More() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>More</Button>
      {open && <Button>Extra</Button>}
    </>
  );
}

it("keeps one tab stop when an item changes without the toolbar rendering", async () => {
  const user = userEvent.setup();
  render(
    <>
      <button>Before</button>
      <Toolbar aria-label="Draft">
        <Saver />
        <More />
        <Button>Share</Button>
      </Toolbar>
    </>,
  );

  await user.click(button("Save"));
  await act(async () => {});
  act(() => button("Before").focus());
  await user.tab();
  expect(button("More")).toHaveFocus();

  await user.keyboard("{Enter}");
  await act(async () => {});
  expect(button("Extra")).toHaveAttribute("tabindex", "-1");
});

it("leaves text fields their own keys and tab stop, with every other item still reachable", async () => {
  const user = userEvent.setup();
  render(
    <Toolbar aria-label="Search">
      <Button>Clear</Button>
      <input aria-label="Query" defaultValue="hello" />
      <Button>Go</Button>
    </Toolbar>,
  );
  const query = screen.getByRole("textbox");

  await user.tab();
  expect(button("Clear")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(button("Go")).toHaveFocus();
  await user.tab({ shift: true });
  expect(query).toHaveFocus();
  await user.keyboard("{ArrowLeft}{ArrowRight}{Home}{End}");
  expect(query).toHaveFocus();
  await user.tab();
  expect(button("Go")).toHaveFocus();
  await user.keyboard("{ArrowLeft}");
  expect(button("Clear")).toHaveFocus();
});

it("leaves modified presses to the browser", async () => {
  const user = userEvent.setup();
  render(<Formatting />);
  await user.click(button("Bold"));

  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");

  expect(button("Bold")).toHaveFocus();
});

it("moves its tab stop when the active item sits in a hidden group, without the toolbar rendering", async () => {
  const user = userEvent.setup();
  render(
    <>
      <button>Before</button>
      <Toolbar aria-label="Draft">
        <div>
          <Button>Save</Button>
        </div>
        <Button>Share</Button>
      </Toolbar>
    </>,
  );
  const group = button("Save").parentElement as HTMLElement;

  await act(async () => group.setAttribute("hidden", ""));
  act(() => button("Before").focus());
  await user.tab();
  expect(button("Share")).toHaveFocus();

  await act(async () => group.removeAttribute("hidden"));
  await user.keyboard("{Home}");
  expect(button("Save")).toHaveFocus();
});

it("keeps its last-used item while an ancestor outside it is hidden", async () => {
  const user = userEvent.setup();
  function Panel({ hidden }: { hidden: boolean }) {
    return (
      <>
        <button>Before</button>
        <div hidden={hidden}>
          <Toolbar aria-label="Panel">
            <Button>One</Button>
            <Button>Two</Button>
            <Button>Three</Button>
          </Toolbar>
        </div>
      </>
    );
  }
  const { rerender } = render(<Panel hidden={false} />);

  await user.tab();
  await user.tab();
  await user.keyboard("{ArrowRight}");
  rerender(<Panel hidden />);
  rerender(<Panel hidden={false} />);
  act(() => button("Before").focus());
  await user.tab();
  expect(button("Two")).toHaveFocus();
});

it("roves inside a text field's slot", async () => {
  const user = userEvent.setup();
  render(
    <TextField
      label="Note"
      end={
        <Toolbar aria-label="Format">
          <Button>Bold</Button>
          <Button>Italic</Button>
        </Toolbar>
      }
    />,
  );

  await user.tab();
  await user.tab();
  await user.keyboard("{ArrowRight}");

  expect(button("Italic")).toHaveFocus();
});

it("treats an image input as an item, not a text field", async () => {
  const user = userEvent.setup();
  render(
    <Toolbar aria-label="Map">
      <Button>Zoom in</Button>
      <input type="image" alt="Locate me" />
    </Toolbar>,
  );

  await user.tab();
  await user.keyboard("{ArrowRight}");

  expect(screen.getByRole("button", { name: "Locate me" })).toHaveFocus();
});

it("skips hidden items when choosing the tab stop", async () => {
  const user = userEvent.setup();
  render(
    <>
      <button>Before</button>
      <Toolbar aria-label="Draft">
        <input type="hidden" name="draft" value="1" />
        <Button hidden>Later</Button>
        <Button>Save</Button>
      </Toolbar>
    </>,
  );

  await user.tab();
  await user.tab();

  expect(button("Save")).toHaveFocus();
});

function checkVisibilityByStyle() {
  Object.assign(HTMLElement.prototype, {
    checkVisibility(this: HTMLElement) {
      const { display, visibility } = getComputedStyle(this);
      return display !== "none" && visibility !== "hidden";
    },
  });
  onTestFinished(() => void Reflect.deleteProperty(HTMLElement.prototype, "checkVisibility"));
}

it("moves its tab stop when a change of size hides the item, and keeps one while all are hidden", () => {
  checkVisibilityByStyle();
  let resized = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  onTestFinished(() => void vi.unstubAllGlobals());
  render(
    <Toolbar aria-label="Row">
      <button type="button">Edit</button>
      <button type="button">Delete</button>
    </Toolbar>,
  );
  const [edit, remove] = screen.getAllByRole("button") as [HTMLElement, HTMLElement];

  edit.style.visibility = "hidden";
  resized();
  expect([edit.tabIndex, remove.tabIndex]).toEqual([-1, 0]);

  remove.style.visibility = "hidden";
  resized();
  expect([edit.tabIndex, remove.tabIndex]).toEqual([-1, 0]);
});

it("passes over an item its styles hide, and leaves a dialog among them its own tab stops", async () => {
  const user = userEvent.setup();
  checkVisibilityByStyle();
  render(
    <Toolbar aria-label="Formatting">
      <button type="button" style={{ display: "none" }}>
        Undo
      </button>
      <button type="button">Bold</button>
      <Dialog open onOpenChange={() => {}} aria-label="Link">
        <button type="button">Insert</button>
      </Dialog>
      <button type="button">Italic</button>
    </Toolbar>,
  );

  await user.tab();
  expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Insert" })).not.toHaveAttribute("tabindex");
});

it("wraps items in a raised pill tray when surface is set, yielding to a consumer's classes", async () => {
  const { rerender } = render(
    <Toolbar aria-label="Table">
      <Button>Add</Button>
    </Toolbar>,
  );
  const toolbar = screen.getByRole("toolbar", { name: "Table" });

  expect(toolbar).not.toHaveClass("pc-toolbar");
  expect(toolbar).not.toHaveAttribute("surface");

  rerender(
    <Toolbar surface aria-label="Table" className="w-full rounded-pc-lg p-2">
      <Button>Add</Button>
    </Toolbar>,
  );

  expect(toolbar).toHaveClass("pc-toolbar");
  expect(toolbar).not.toHaveAttribute("surface");
  expect(toolbar.className.endsWith("w-full rounded-pc-lg p-2")).toBe(true);

  const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
  const tokens = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  const css = build(["pc-toolbar", "w-full", "p-2", "rounded-pc-lg"]).replace(/\s+/g, " ");

  expect(css).toMatch(
    /\.pc-toolbar \{ display: flex; width: fit-content; padding: 0\.25rem; border-radius: var\(--radius-pc-pill\); background-color: var\(--color-pc-surface\);.*@media \(forced-colors: active\) \{ border: 1px solid CanvasText; \}/,
  );
  expect(css).toMatch(/\.pc-toolbar \{.*\.w-full \{/);
  expect(css).toMatch(/\.pc-toolbar \{.*\.rounded-pc-lg \{/);
  expect(css).toMatch(/\.pc-toolbar \{.*\.p-2 \{/);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <Toolbar aria-label="Plain" />
      <Toolbar surface aria-label="Raised" />
    </>,
  );

  expect(await losingOverrides(screen.getByRole("toolbar", { name: "Plain" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("toolbar", { name: "Raised" }))).toEqual([]);
});

it("follows the reading direction with its arrow keys when horizontal", async () => {
  const user = userEvent.setup();
  const view = (orientation: "horizontal" | "vertical") => (
    <Toolbar aria-label="Table" orientation={orientation} style={{ direction: "rtl" }}>
      <Button>First</Button>
      <Button>Second</Button>
      <Button>Third</Button>
    </Toolbar>
  );
  const { rerender } = render(view("horizontal"));

  await user.tab();
  await user.keyboard("{ArrowLeft}");
  expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(screen.getByRole("button", { name: "Third" })).toHaveFocus();

  rerender(view("vertical"));
  await user.keyboard("{ArrowUp}");
  expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
});
