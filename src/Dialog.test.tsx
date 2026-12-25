import { readFileSync } from "node:fs";
import { createRef, Suspense, use, useState } from "react";
import type { ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Dialog, Drawer } from "./Dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
} from "./Table";
import { Tree, TreeItem } from "./Tree";
import { Popover } from "./Popover";
import { Tab, TabList, TabPanel, Tabs } from "./Tabs";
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

it("takes over a dialog the browser has opened already", () => {
  const view = (open: boolean) => (
    <Dialog open={open} onOpenChange={() => {}} aria-label="Filters">
      Body
    </Dialog>
  );
  const { rerender } = render(view(false));

  dialog().showModal();
  rerender(view(true));
  expect(dialog()).toHaveAttribute("open");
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

it("starts on the chosen tab, not on the first one, which Tab would skip", () => {
  const onValueChange = vi.fn();
  vi.mocked(HTMLDialogElement.prototype.showModal).mockImplementationOnce(function (
    this: HTMLDialogElement,
  ) {
    this.setAttribute("open", "");
    this.querySelector("button")?.focus();
  });
  render(
    <Dialog open onOpenChange={() => {}} aria-label="Settings">
      <Tabs defaultValue="team" onValueChange={onValueChange}>
        <TabList aria-label="Section">
          <Tab value="you">You</Tab>
          <Tab value="team">Team</Tab>
        </TabList>
        <TabPanel value="you">Your name</TabPanel>
        <TabPanel value="team">Members</TabPanel>
      </Tabs>
    </Dialog>,
  );

  expect(screen.getByRole("tab", { name: "Team" })).toHaveFocus();
  expect(onValueChange).not.toHaveBeenCalled();
});

describe("with one open inside another", () => {
  const topLayer: HTMLDialogElement[] = [];
  const handlers = { onOpenChange: vi.fn(), onBeforeToggle: vi.fn(), onClose: vi.fn() };
  const openers = new Map<string | null, HTMLElement>();
  const names = () => topLayer.map((modal) => modal.getAttribute("aria-label"));
  const nested = (open = true) => (
    <Dialog open={open} aria-label="Edit" {...handlers}>
      <Dialog open aria-label="Discard?" {...handlers}>
        <button type="button">Discard</button>
      </Dialog>
    </Dialog>
  );

  beforeEach(() => {
    topLayer.length = 0;
    const toggle = (modal: HTMLDialogElement, newState: string) =>
      fireEvent(modal, Object.assign(new Event("beforetoggle"), { newState }));
    vi.mocked(HTMLDialogElement.prototype.showModal).mockImplementation(function (
      this: HTMLDialogElement,
    ) {
      openers.set(this.getAttribute("aria-label"), document.activeElement as HTMLElement);
      toggle(this, "open");
      this.setAttribute("open", "");
      topLayer.push(this);
      const body = this.querySelector("div");
      if (body) body.tabIndex = -1;
      body?.focus();
    });
    vi.mocked(HTMLDialogElement.prototype.close).mockImplementation(function (
      this: HTMLDialogElement,
    ) {
      toggle(this, "closed");
      this.removeAttribute("open");
      topLayer.splice(topLayer.indexOf(this), 1);
      if (this.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      openers.get(this.getAttribute("aria-label"))?.focus();
      fireEvent(this, new Event("close"));
    });
  });

  it("keeps the inner one on top when both open at once", () => {
    render(nested());

    expect(names()).toEqual(["Edit", "Discard?"]);
    expect(openers.get("Edit")).toBe(document.body);
    expect(screen.getByRole("button", { name: "Discard" })).toHaveFocus();
    expect(handlers.onBeforeToggle).not.toHaveBeenCalledWith(
      expect.objectContaining({ newState: "closed" }),
    );
    expect(handlers.onClose).not.toHaveBeenCalled();
    expect(handlers.onOpenChange).not.toHaveBeenCalled();
  });

  it("closes the inner one first where the browser does not say it is about to close", () => {
    const { rerender } = render(nested());
    const closed: (string | null)[] = [];
    vi.mocked(HTMLDialogElement.prototype.close).mockImplementation(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute("open");
      closed.push(this.getAttribute("aria-label"));
    });

    rerender(nested(false));
    expect(closed).toEqual(["Discard?", "Edit"]);
  });

  describe("while suspended", () => {
    let resolve = () => {};
    let loaded: Promise<void>;
    const Rows = () => {
      use(loaded);
      return null;
    };
    const page = (loading: boolean, content: ReactNode) => (
      <Suspense fallback="Loading">
        {loading && <Rows />}
        {content}
      </Suspense>
    );

    beforeEach(() => {
      loaded = new Promise<void>((done) => (resolve = done));
    });

    it("frees the page without a word, and comes back in order", async () => {
      const { rerender } = render(page(false, nested()));
      for (const handler of Object.values(handlers)) handler.mockClear();

      await act(async () => rerender(page(true, nested())));
      expect(screen.getByText("Loading")).toBeInTheDocument();
      expect(names()).toEqual([]);

      await act(async () => resolve());
      expect(names()).toEqual(["Edit", "Discard?"]);
      for (const handler of Object.values(handlers)) expect(handler).not.toHaveBeenCalled();
    });

    it("still knows the button to give focus back to, though that was hidden too", async () => {
      const content = (open: boolean) => (
        <>
          <button type="button">Rename</button>
          <Dialog open={open} aria-label="Name" {...handlers}>
            Body
          </Dialog>
        </>
      );
      const { rerender } = render(page(false, content(false)));
      const trigger = screen.getByRole("button", { name: "Rename" });
      act(() => trigger.focus());
      rerender(page(false, content(true)));

      await act(async () => rerender(page(true, content(true))));
      act(() => (document.activeElement as HTMLElement).blur());
      await act(async () => resolve());
      expect(names()).toEqual(["Name"]);
      expect(openers.get("Name")).toBe(trigger);
    });

    it("speaks again once it is closed", async () => {
      const content = (open: boolean) => (
        <Dialog open={open} aria-label="Name" {...handlers}>
          Body
        </Dialog>
      );
      const { rerender } = render(page(false, content(true)));
      await act(async () => rerender(page(true, content(false))));
      await act(async () => resolve());
      handlers.onBeforeToggle.mockClear();

      act(() => dialog().showModal());
      expect(handlers.onBeforeToggle).toHaveBeenCalledOnce();
    });
  });

  it("closes in the browser too when it goes away while open", () => {
    const { unmount } = render(nested());

    unmount();
    expect(names()).toEqual([]);
    expect(handlers.onOpenChange).not.toHaveBeenCalled();
  });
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

it.each(["start", "end"])("rounds a %s drawer only away from its edge", async (side) => {
  expect(await rules([`pc-drawer-${side}`])).toContain(
    `border-radius: var(--pc-card-radius); border-start-${side}-radius: 0; border-end-${side}-radius: 0; }`,
  );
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
        <input type="file" aria-label="Photo" hidden />
        <input aria-label="Street" />
      </Dialog>,
    );

    expect(screen.getByRole("textbox", { name: "Street" })).toHaveFocus();
  });

  it("is the tab stop of a grid or a tree, not the first thing in it", () => {
    const start = (selector: string) =>
      browserFocuses((dialog) => dialog.querySelector(selector) as HTMLElement);
    const grid = (
      <Dialog open onOpenChange={() => {}} title="Pick a city">
        <Table role="grid">
          <TableHeader>
            <TableRow>
              <TableHead>
                <TableSortButton>Name</TableSortButton>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow value="Ayr">
              <TableCell>Ayr</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Dialog>
    );
    start("th button");
    const { unmount } = render(grid);
    expect(screen.getByRole("row", { name: "Ayr" })).toHaveFocus();
    unmount();

    browserFocuses((dialog) => {
      const pane = dialog.querySelector("table")?.parentElement as HTMLElement;
      pane.focus = () => {
        pane.tabIndex = -1;
        HTMLElement.prototype.focus.call(pane);
        pane.removeAttribute("tabindex");
      };
      return pane;
    });
    const scrolling = render(grid);
    expect(screen.getByRole("row", { name: "Ayr" })).toHaveFocus();
    scrolling.unmount();

    start('[role="treeitem"]');
    render(
      <Dialog open onOpenChange={() => {}} title="Pick a folder">
        <Tree aria-label="Folders" defaultSelected="b">
          <TreeItem value="a" label="Drafts" />
          <TreeItem value="b" label="Sent" />
        </Tree>
      </Dialog>,
    );
    expect(screen.getByRole("treeitem", { name: "Sent" })).toHaveFocus();
  });

  it.each([380, 900])("stays at the top when most of the first field is below the fold", (top) => {
    browserFocuses(closeButton);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      return new DOMRect(0, this.matches("input") ? top : 0, 100, this.matches("input") ? 60 : 400);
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

it("asks a question with a description and a footer alone", () => {
  render(
    <Dialog
      open
      onOpenChange={() => {}}
      title="Delete it?"
      description="It cannot be brought back."
      footer={<button>Delete</button>}
    />,
  );

  expect(dialog()).toHaveAccessibleDescription("It cannot be brought back.");
  expect(screen.getByRole("button", { name: "Delete" })).toBeVisible();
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
