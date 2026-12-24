import { readFileSync } from "node:fs";
import { createRef, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Dialog, Drawer } from "./Dialog";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";
import { losingOverrides } from "../test/overrides";

function Confirm({
  initial = false,
  onOpenChange = () => {},
}: {
  initial?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(initial);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Log out
      </button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          onOpenChange(next);
          setOpen(next);
        }}
        title="Log out?"
        description="You will need to sign in again."
        closeLabel="Dismiss"
      >
        <button type="button">Stay</button>
      </Dialog>
    </>
  );
}

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

const dialog = () => document.querySelector("dialog") as HTMLDialogElement;

it("opens as a modal named by its title and described by its description", async () => {
  const user = userEvent.setup();
  render(<Confirm />);

  expect(dialog()).not.toHaveAttribute("open");
  await user.click(screen.getByRole("button", { name: "Log out" }));
  expect(dialog().showModal).toHaveBeenCalled();
  expect(dialog()).toHaveAttribute("open");
  expect(screen.getByRole("dialog", { name: "Log out?" })).toBe(dialog());
  expect(dialog()).toHaveAccessibleDescription("You will need to sign in again.");
  expect(screen.getByRole("heading", { level: 2, name: "Log out?" })).toHaveClass("text-pc-title");
});

it("tells the consumer when it closes itself, from Escape, its close button or the backdrop", async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();
  render(<Confirm initial onOpenChange={onOpenChange} />);

  act(() => dialog().close());
  expect(onOpenChange).toHaveBeenLastCalledWith(false);

  await user.click(screen.getByRole("button", { name: "Log out" }));
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(dialog()).not.toHaveAttribute("open");
  expect(onOpenChange).toHaveBeenCalledTimes(2);
  expect(dialog()).toHaveAttribute("closedby", "any");
});

it("closes when the consumer sets open to false, without calling back", () => {
  const onOpenChange = vi.fn();
  const view = (open: boolean) => (
    <Dialog open={open} onOpenChange={onOpenChange} aria-label="Filters">
      Body
    </Dialog>
  );
  const { rerender } = render(view(true));

  rerender(view(false));
  expect(dialog()).not.toHaveAttribute("open");
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(screen.queryByRole("heading")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});

it("passes its ref and props to the dialog, running the consumer's handlers first", () => {
  const ref = createRef<HTMLDialogElement>();
  const onOpenChange = vi.fn();
  const onClose = vi.fn();
  render(
    <>
      <h2 id="heading">Filters</h2>
      <Dialog
        ref={ref}
        open
        onOpenChange={onOpenChange}
        aria-labelledby="heading"
        description="Narrow the list."
        aria-describedby="heading"
        data-track="filters"
        closedby="closerequest"
        className="w-96"
        onClose={onClose}
      >
        Body
      </Dialog>
    </>,
  );

  expect(ref.current).toBe(dialog());
  expect(screen.getByRole("dialog", { name: "Filters" })).toBe(dialog());
  expect(dialog()).toHaveAccessibleDescription("Narrow the list. Filters");
  expect(dialog()).toHaveAttribute("data-track", "filters");
  expect(dialog()).toHaveAttribute("closedby", "closerequest");
  expect(dialog()).toHaveClass(
    "pc-dialog",
    "bg-pc-surface",
    "shadow-pc-pane",
    "forced-colors:border",
    "backdrop:bg-pc-scrim",
  );
  expect(dialog().className.endsWith("w-96")).toBe(true);
  act(() => dialog().close());
  expect(onClose).toHaveBeenCalledOnce();
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

it("keeps the title's name when aria-labelledby is passed as undefined", () => {
  render(
    <Dialog open onOpenChange={() => {}} title="Log out?" aria-labelledby={undefined}>
      Body
    </Dialog>,
  );

  expect(screen.getByRole("dialog", { name: "Log out?" })).toBe(dialog());
});

it("hosts a popover or tooltip inside it, even one open from the start, so neither is behind the modal", async () => {
  const user = userEvent.setup();
  render(
    <Dialog open onOpenChange={() => {}} aria-label="Filters">
      <Popover label="Help" defaultOpen trigger={<button type="button">Why?</button>}>
        Signs you out everywhere.
      </Popover>
      <Tooltip content="Ends every session" delay={0}>
        <button type="button">Everywhere</button>
      </Tooltip>
    </Dialog>,
  );
  const help = await screen.findByRole("dialog", { name: "Help" });

  expect(dialog().contains(help)).toBe(true);
  expect(help).toHaveStyle({ position: "fixed" });
  await user.hover(screen.getByRole("button", { name: "Everywhere" }));
  expect(dialog().contains(await screen.findByRole("tooltip"))).toBe(true);
});

it("sits at the start edge by default, or at the end", () => {
  const { rerender } = render(
    <Drawer open onOpenChange={() => {}} aria-label="Menu" closeLabel="Close menu" className="w-72">
      Links
    </Drawer>,
  );

  expect(screen.getByRole("dialog", { name: "Menu" })).toHaveClass("pc-drawer", "pc-drawer-start");
  expect(screen.getByRole("button", { name: "Close menu" })).toBeInTheDocument();
  expect(dialog().className.endsWith("w-72")).toBe(true);
  rerender(
    <Drawer open onOpenChange={() => {}} aria-label="Menu" closeLabel="Close menu" side="end">
      Links
    </Drawer>,
  );
  expect(dialog()).toHaveClass("pc-drawer-end");
  expect(dialog()).not.toHaveClass("pc-drawer-start");
});

it("centres a dialog and pins a drawer to the full height, both giving way to a consumer's size", async () => {
  const css = await rules(["pc-dialog", "pc-drawer", "w-96", "h-40", "rounded-none"]);

  expect(css).toMatch(
    /\.pc-dialog \{ margin: auto; width: min\(32rem, 100% - 2rem\); max-height: calc\(100% - 2rem\); border-radius: var\(--pc-card-radius\); font-size: [^}]*\}/,
  );
  expect(css).toMatch(
    /\.pc-drawer \{ width: min\(20rem, 100% - 3rem\); height: 100%; max-height: none; font-size: [^}]*\}.*\.h-40 \{.*\.w-96 \{.*\.rounded-none \{/,
  );
});

it("moves an end drawer by its inset, so a consumer's margin keeps it at that edge", async () => {
  expect(await rules(["pc-drawer-end"])).toMatch(/\.pc-drawer-end \{ inset-inline-start: auto;/);
});

it("lays an open dialog's body out to scroll, giving way to a consumer's display", async () => {
  const css = await rules(["pc-dialog", "pc-drawer", "hidden"]);
  const column = String.raw`&:where\(\[open\]\) \{ display: flex; flex-direction: column; \}`;

  for (const name of ["pc-dialog", "pc-drawer"])
    expect(css).toMatch(new RegExp(`\\.${name} \\{[^&]*${column}.*\\.hidden \\{`));
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <Dialog open onOpenChange={() => {}} aria-label="Filters">
        Body
      </Dialog>
      <Drawer open onOpenChange={() => {}} aria-label="Menu" closeLabel="Close">
        Links
      </Drawer>
      <Drawer open onOpenChange={() => {}} aria-label="Cart" closeLabel="Close" side="end">
        Empty
      </Drawer>
    </>,
  );

  expect(await losingOverrides(screen.getByRole("dialog", { name: "Filters" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("dialog", { name: "Menu" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("dialog", { name: "Cart" }))).toEqual([]);
});

it("stays open when a dialog inside it closes", () => {
  const onOpenChange = vi.fn();
  const onClose = vi.fn();
  render(
    <Dialog open onOpenChange={onOpenChange} onClose={onClose} aria-label="Edit">
      <Dialog open onOpenChange={() => {}} aria-label="Discard?">
        Body
      </Dialog>
    </Dialog>,
  );

  screen.getByRole<HTMLDialogElement>("dialog", { name: "Discard?" }).close();
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

it("stays open when it was opened again before the browser reported the close", () => {
  const onOpenChange = vi.fn();
  render(
    <Dialog open onOpenChange={onOpenChange} aria-label="Filters">
      Body
    </Dialog>,
  );

  fireEvent(dialog(), new Event("close"));
  expect(onOpenChange).not.toHaveBeenCalled();
});

it("closes the dialogs inside it, which would keep the page inert unseen", () => {
  const onOpenChange = vi.fn();
  const view = (inner: boolean) => (
    <Dialog open onOpenChange={() => {}} aria-label="Edit">
      <Dialog open={inner} onOpenChange={onOpenChange} aria-label="Discard?">
        Body
      </Dialog>
    </Dialog>
  );
  const { rerender } = render(view(false));
  rerender(view(true));
  const inner = screen.getByRole<HTMLDialogElement>("dialog", { name: "Discard?" });

  act(() => dialog().close());
  expect(inner.open).toBe(false);
  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

describe("where focus starts", () => {
  function browserFocuses(pick: (dialog: HTMLDialogElement) => HTMLElement) {
    vi.mocked(HTMLDialogElement.prototype.showModal).mockImplementationOnce(function (
      this: HTMLDialogElement,
    ) {
      this.setAttribute("open", "");
      pick(this).focus();
    });
  }
  const cannotFocus = (hidden: HTMLElement | null) => {
    if (hidden) hidden.focus = () => {};
  };
  const closeButton = (dialog: HTMLElement) => dialog.querySelector("button") as HTMLElement;

  it("is its first control when the browser would focus its scrolling body", () => {
    browserFocuses((dialog) => {
      const body = dialog.firstElementChild as HTMLElement;
      body.tabIndex = -1;
      return body;
    });
    render(
      <Dialog open onOpenChange={() => {}} title="Address">
        <input aria-label="Street" />
        <input aria-label="City" />
      </Dialog>,
    );

    expect(screen.getByRole("textbox", { name: "Street" })).toHaveFocus();
  });

  it("is a dialog's first field, not its close button", () => {
    browserFocuses(closeButton);
    render(
      <Dialog open onOpenChange={() => {}} title="Address" closeLabel="Close">
        <a href="#help">Help</a>
        <input aria-label="Street" />
      </Dialog>,
    );

    expect(screen.getByRole("textbox", { name: "Street" })).toHaveFocus();
  });

  it("is that field when the browser would focus a scrolling body, past hidden ones", () => {
    browserFocuses((dialog) => {
      const body = dialog.firstElementChild as HTMLElement;
      body.tabIndex = -1;
      return body;
    });
    render(
      <Dialog open onOpenChange={() => {}} title="Address" closeLabel="Close">
        <input type="file" aria-label="Photo" ref={cannotFocus} />
        <input aria-label="Street" />
      </Dialog>,
    );

    expect(screen.getByRole("textbox", { name: "Street" })).toHaveFocus();
  });

  it("stays at the top when the first field is below the fold", () => {
    browserFocuses(closeButton);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return new DOMRect(0, this.matches("input") ? 900 : 0, 100, 400);
    });
    render(
      <Dialog open onOpenChange={() => {}} title="Terms" closeLabel="Close">
        <p>Long text</p>
        <input type="checkbox" aria-label="I agree" />
      </Dialog>,
    );

    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });

  it("stays on the close button without a field, and in a drawer", () => {
    browserFocuses(closeButton);
    const { unmount } = render(
      <Dialog open onOpenChange={() => {}} title="Terms" closeLabel="Close">
        <button type="button">Accept</button>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    unmount();

    browserFocuses(closeButton);
    render(
      <Drawer open onOpenChange={() => {}} title="Menu" closeLabel="Close">
        <input aria-label="Search" />
      </Drawer>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  });
});

it("dims the page behind it with the scrim token", async () => {
  expect(await rules(["backdrop:bg-pc-scrim"])).toMatch(
    /::backdrop \{ background-color: var\(--color-pc-scrim\); \}/,
  );
});

it("keeps a footer in view below the content that scrolls", () => {
  const view = (footer?: string) => (
    <Dialog open onOpenChange={() => {}} title="Address" footer={footer}>
      Body
    </Dialog>
  );
  const { rerender } = render(view("Save"));
  const body = screen.getByText("Body");

  expect(body).toHaveClass("overflow-auto", "rounded-t-[inherit]");
  expect(body.nextElementSibling).toHaveTextContent("Save");
  expect(body.nextElementSibling).toHaveClass("flex-wrap", "justify-end");
  rerender(view());
  expect(body.nextElementSibling).toBeNull();
  expect(body).toHaveClass("rounded-[inherit]");
});

it("gives focus back when it leaves the page while open, unless focus has moved on", () => {
  const view = (dialog: boolean) => (
    <>
      <button type="button">Edit</button>
      <button type="button">Next</button>
      {dialog && (
        <Dialog open onOpenChange={() => {}} title="Address">
          <input aria-label="Street" />
        </Dialog>
      )}
    </>
  );
  const { rerender } = render(view(false));
  const edit = screen.getByRole("button", { name: "Edit" });
  const next = screen.getByRole("button", { name: "Next" });

  edit.focus();
  rerender(view(true));
  screen.getByRole("textbox").focus();
  const focus = vi.spyOn(edit, "focus");
  rerender(view(false));
  expect(edit).toHaveFocus();
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });

  rerender(view(true));
  next.focus();
  rerender(view(false));
  expect(next).toHaveFocus();

  rerender(view(true));
  act(() => dialog().close());
  next.blur();
  rerender(view(false));
  expect(document.body).toHaveFocus();
});
