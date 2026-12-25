import { Suspense, use, useEffect, useState } from "react";
import { renderToString } from "react-dom/server";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dialog, Drawer } from "./Dialog";
import { Popover } from "./Popover";
import { toast, ToastProvider } from "./Toast";
import type { ToastOptions, ToastProviderProps } from "./Toast";

function show(options: ToastOptions) {
  let id = "";
  act(() => {
    id = toast(options);
  });
  return id;
}

function elapse(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  act(() => toast.dismiss());
  vi.useRealTimers();
});

function setup(props?: ToastProviderProps) {
  render(
    <ToastProvider {...props}>
      <button>Page</button>
    </ToastProvider>,
  );
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
}

const toastNamed = (text: string) => screen.getByText(text).closest("li") as HTMLElement;

it("keeps an empty polite and an empty assertive live region ready in a named region", () => {
  setup();

  const region = screen.getByRole("region", { name: "Notifications" });
  expect(region).toHaveClass("fixed", "end-0", "bottom-0");
  expect(within(region).getByRole("status")).not.toHaveTextContent(/./);
  expect(within(region).getByRole("alert")).not.toHaveTextContent(/./);
});

it.each([
  ["info", "status"],
  ["success", "status"],
  ["warning", "status"],
  ["danger", "alert"],
] as const)("adds a %s toast to the %s region as a list item", (severity, role) => {
  setup();
  show({ title: "Heads up", description: "Details", severity });

  const item = within(screen.getByRole(role)).getByRole("listitem");
  expect(item).toHaveTextContent("Heads up");
  expect(item).toHaveTextContent("Details");
});

it.each([
  ["info", "bg-pc-info", "text-pc-on-info"],
  ["success", "bg-pc-success", "text-pc-on-success"],
  ["warning", "bg-pc-warning", "text-pc-on-warning"],
  ["danger", "bg-pc-danger", "text-pc-on-danger"],
] as const)(
  "marks a %s toast with its on-colour glyph on a disc of its colour",
  (severity, disc, glyph) => {
    setup();
    show({ title: "Heads up", severity });

    const mark = toastNamed("Heads up").querySelector('[aria-hidden="true"]');
    expect(mark).toHaveClass(disc, glyph);
  },
);

it("draws a different glyph for each severity", () => {
  setup();
  const severities = ["info", "success", "warning", "danger"] as const;
  for (const severity of severities) show({ title: severity, severity, duration: Infinity });

  const glyphs = severities.map((severity) =>
    toastNamed(severity).querySelector("path")?.getAttribute("d"),
  );
  expect(new Set(glyphs).size).toBe(severities.length);
});

it("takes its region and Dismiss labels from the provider", () => {
  setup({ label: "Benachrichtigungen", dismissLabel: "Schließen" });
  show({ title: "Gespeichert" });

  expect(screen.getByRole("region", { name: "Benachrichtigungen" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
});

it("dismisses itself after its duration, 5 seconds by default", () => {
  setup();
  show({ title: "Default" });
  show({ title: "Quick", duration: 1000 });
  show({ title: "Sticky", duration: Infinity });
  show({ title: "Huge", duration: 2 ** 40 });

  elapse(1000);
  expect(screen.queryByText("Quick")).not.toBeInTheDocument();
  expect(screen.getByText("Default")).toBeInTheDocument();

  elapse(4000);
  expect(screen.queryByText("Default")).not.toBeInTheDocument();
  expect(screen.getByText("Sticky")).toBeInTheDocument();
  expect(screen.getByText("Huge")).toBeInTheDocument();
});

it("pauses while the pointer is over the toasts and resumes with the time left", async () => {
  const user = setup();
  show({ title: "Draft saved", duration: 1000 });
  elapse(600);

  await user.hover(toastNamed("Draft saved"));
  elapse(5000);
  expect(screen.getByText("Draft saved")).toBeInTheDocument();

  await user.unhover(toastNamed("Draft saved"));
  elapse(300);
  expect(screen.getByText("Draft saved")).toBeInTheDocument();
  elapse(100);
  expect(screen.queryByText("Draft saved")).not.toBeInTheDocument();
});

it("pauses while focus is inside the toasts", async () => {
  const user = setup();
  show({ title: "Draft saved", duration: 1000 });

  await user.tab();
  await user.tab();
  expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
  elapse(5000);

  expect(screen.getByText("Draft saved")).toBeInTheDocument();
});

it("closes from the keyboard, handing focus to the next toast's Dismiss and then back to where it came from", async () => {
  const user = setup();
  show({ title: "First", duration: Infinity, action: { label: "Undo" } });
  show({ title: "Second", duration: Infinity, action: { label: "Retry" } });

  await user.tab();
  await user.tab();
  await user.tab();
  expect(within(toastNamed("First")).getByRole("button", { name: "Dismiss" })).toHaveFocus();
  await user.keyboard("{Enter}");

  expect(screen.queryByText("First")).not.toBeInTheDocument();
  expect(within(toastNamed("Second")).getByRole("button", { name: "Dismiss" })).toHaveFocus();

  await user.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Page" })).toHaveFocus();
});

it("keeps where focus came from when the window loses and regains focus", async () => {
  const user = setup();
  show({ title: "Draft saved", duration: Infinity });

  await user.tab();
  await user.tab();
  const dismiss = screen.getByRole("button", { name: "Dismiss" });
  fireEvent.focusOut(dismiss, { relatedTarget: null });
  fireEvent.focusIn(dismiss, { relatedTarget: null });
  await user.keyboard("{Enter}");

  expect(screen.getByRole("button", { name: "Page" })).toHaveFocus();
});

it("keeps focus where a mouse click left it and lets the rest expire", async () => {
  const user = setup();
  show({ title: "First", duration: Infinity });
  show({ title: "Second", duration: 1000 });

  await user.click(within(toastNamed("First")).getByRole("button", { name: "Dismiss" }));
  expect(screen.getByRole("region")).not.toContainElement(document.activeElement as HTMLElement);
  fireEvent.pointerLeave(screen.getByRole("region"));
  elapse(1000);

  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
});

it("resumes the others when a focused toast is removed by code", async () => {
  const user = setup();
  const first = show({ title: "First", duration: Infinity });
  show({ title: "Second", duration: 1000 });

  await user.tab();
  await user.tab();
  act(() => toast.dismiss(first));
  elapse(1000);

  expect(screen.queryByText("Second")).not.toBeInTheDocument();
});

it("runs its action, passes its props on, and closes", async () => {
  const user = setup();
  const onClick = vi.fn();
  const onDismissClick = vi.fn();
  show({
    title: "Row deleted",
    action: { label: "Undo", onClick, "data-track": "undo" },
    dismissProps: { onClick: onDismissClick, "data-track": "close" },
  });

  const undo = screen.getByRole("button", { name: "Undo" });
  expect(undo).toHaveAttribute("data-track", "undo");
  expect(undo).not.toHaveAttribute("label");
  expect(screen.getByRole("button", { name: "Dismiss" })).toHaveAttribute("data-track", "close");
  await user.click(undo);

  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.queryByText("Row deleted")).not.toBeInTheDocument();

  show({ title: "Saved", dismissProps: { onClick: onDismissClick } });
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(onDismissClick).toHaveBeenCalledOnce();
  expect(screen.queryByText("Saved")).not.toBeInTheDocument();
});

it("centres its action and dismiss on the title's line", () => {
  setup();
  show({ title: "Row deleted", action: { label: "Undo" } });

  for (const name of ["Undo", "Dismiss"]) {
    expect(screen.getByRole("button", { name }).parentElement).toHaveClass(
      "flex",
      "h-lh",
      "shrink-0",
      "items-center",
    );
  }
});

it("can be dismissed by id, or all at once", () => {
  setup();
  const first = show({ title: "First" });
  show({ title: "Second" });
  show({ title: "Third" });

  act(() => toast.dismiss(first));
  expect(screen.queryByText("First")).not.toBeInTheDocument();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);

  act(() => toast.dismiss());
  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
});

it("enters with the motion-safe animation class", () => {
  setup();
  show({ title: "Draft saved" });

  expect(toastNamed("Draft saved")).toHaveClass("motion-safe:animate-pc-enter");
});

describe("while a modal is open", () => {
  const region = () => screen.getByRole("region", { name: "Notifications" });
  const modal = (name: string) => screen.getByRole("dialog", { name });

  function Page({ confirm = false, menu = false }: { confirm?: boolean; menu?: boolean }) {
    return (
      <ToastProvider>
        <Dialog open={confirm} onOpenChange={() => {}} aria-label="Confirm">
          Body
        </Dialog>
        <Drawer open={menu} onOpenChange={() => {}} aria-label="Menu" closeLabel="Close menu">
          Links
        </Drawer>
      </ToastProvider>
    );
  }

  it("shows toasts inside the topmost one, then back where the provider is", () => {
    const { rerender, container } = render(<Page confirm />);
    show({ title: "Draft saved", duration: Infinity });
    const item = toastNamed("Draft saved");
    expect(modal("Confirm")).toContainElement(item);

    rerender(<Page confirm menu />);
    expect(modal("Menu")).toContainElement(item);

    rerender(<Page confirm />);
    expect(modal("Confirm")).toContainElement(item);

    rerender(<Page />);
    expect(item.closest("dialog")).toBeNull();
    expect(container).toContainElement(item);
  });

  it("takes them back from one that closes itself or unmounts while open", () => {
    const view = (shown: boolean) => (
      <>
        <ToastProvider />
        {shown && (
          <Dialog open onOpenChange={() => {}} aria-label="Confirm">
            Body
          </Dialog>
        )}
      </>
    );
    const { rerender } = render(view(true));
    expect(modal("Confirm")).toContainElement(region());

    act(() => (modal("Confirm") as HTMLDialogElement).close());
    expect(region().closest("dialog")).toBeNull();

    rerender(view(false));
    rerender(view(true));
    expect(modal("Confirm")).toContainElement(region());
    rerender(view(false));
    expect(region()).toBeInTheDocument();
  });

  it("stays in one opened again before the browser reported the close", () => {
    render(<Page confirm />);

    fireEvent(modal("Confirm"), new Event("close"));
    expect(modal("Confirm")).toContainElement(region());
  });

  it("comes back to the page when a dialog closes with one open inside it", () => {
    const view = (outer: boolean, inner: boolean) => (
      <ToastProvider>
        <Dialog open={outer} onOpenChange={() => {}} aria-label="Edit">
          <Dialog open={inner} onOpenChange={() => {}} aria-label="Discard?">
            Body
          </Dialog>
        </Dialog>
      </ToastProvider>
    );
    const { rerender } = render(view(true, false));
    rerender(view(true, true));
    expect(modal("Discard?")).toContainElement(region());

    rerender(view(false, true));
    expect(region().closest("dialog")).toBeNull();
  });

  it("resumes the ones the pointer was on when their modal goes away", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { rerender } = render(<Page confirm />);
    show({ title: "Draft saved", duration: 1000 });
    await user.hover(toastNamed("Draft saved"));

    rerender(<Page />);
    elapse(1000);
    expect(screen.queryByText("Draft saved")).not.toBeInTheDocument();
  });

  it("keeps waiting for the pointer when the browser reports the close later", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { rerender } = render(<Page confirm />);
    show({ title: "Draft saved", duration: 1000 });

    fireEvent(modal("Confirm"), Object.assign(new Event("beforetoggle"), { newState: "closed" }));
    await user.hover(toastNamed("Draft saved"));
    rerender(<Page />);
    elapse(1000);
    expect(screen.getByText("Draft saved")).toBeInTheDocument();
  });

  it("stays under a modal opened after a dialog of its own", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    function Details() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Details
          </button>
          <Dialog open={open} onOpenChange={setOpen} aria-label="Upload details">
            Too large
          </Dialog>
        </>
      );
    }
    const { rerender } = render(<Page />);
    show({ title: "Upload failed", description: <Details />, duration: Infinity });
    await user.click(screen.getByRole("button", { name: "Details" }));

    rerender(<Page confirm />);
    expect(modal("Confirm")).toContainElement(modal("Upload details"));
    expect(vi.mocked(HTMLDialogElement.prototype.showModal).mock.contexts.at(-1)).toBe(
      modal("Confirm"),
    );
  });

  it("leaves a modal before it closes, so its toasts don't enter again, but not for a popover in it", () => {
    const onBeforeToggle = vi.fn();
    render(
      <ToastProvider>
        <Dialog open onOpenChange={() => {}} onBeforeToggle={onBeforeToggle} aria-label="Confirm">
          <div popover="auto">Options</div>
        </Dialog>
      </ToastProvider>,
    );
    const closing = () => Object.assign(new Event("beforetoggle"), { newState: "closed" });

    fireEvent(screen.getByText("Options"), closing());
    expect(modal("Confirm")).toContainElement(region());
    fireEvent(modal("Confirm"), closing());
    expect(onBeforeToggle).toHaveBeenCalled();
    expect(region().closest("dialog")).toBeNull();
  });

  it("resumes one that lost focus without a word when its modal went away", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { rerender } = render(<Page confirm />);
    show({ title: "Draft saved", duration: 1000 });
    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();

    const active = vi.spyOn(document, "activeElement", "get").mockReturnValue(document.body);
    rerender(<Page />);
    elapse(1000);
    active.mockRestore();
    expect(screen.queryByText("Draft saved")).not.toBeInTheDocument();
  });

  it("sits in the inner one of two opened at once", () => {
    render(
      <ToastProvider>
        <Dialog open onOpenChange={() => {}} aria-label="Edit">
          <Dialog open onOpenChange={() => {}} aria-label="Discard?">
            Body
          </Dialog>
        </Dialog>
      </ToastProvider>,
    );

    expect(modal("Discard?")).toContainElement(region());
  });

  it("forgets the modal, and the pointer, while the app is suspended", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    let resolve = () => {};
    const loaded = new Promise<void>((done) => (resolve = done));
    const Rows = () => {
      use(loaded);
      return null;
    };
    const view = (confirm: boolean, loading: boolean) => (
      <Suspense fallback="Loading">
        <Page confirm={confirm} />
        {loading && <Rows />}
      </Suspense>
    );
    const { rerender } = render(view(true, false));
    show({ title: "Draft saved", duration: 1000 });
    show({
      title: "Upload failed",
      duration: Infinity,
      description: (
        <Popover label="Why" trigger={<button type="button">Why?</button>}>
          Too large
        </Popover>
      ),
    });
    await user.hover(toastNamed("Draft saved"));

    await act(async () => rerender(view(false, true)));
    await act(async () => resolve());
    elapse(1000);
    expect(screen.queryByText("Draft saved")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Why?" }));
    expect((await screen.findByText("Too large")).closest("dialog")).toBeNull();
  });

  it("leaves nothing in the modal when the provider unmounts", () => {
    const view = (provided: boolean) => (
      <>
        <Dialog open onOpenChange={() => {}} aria-label="Confirm">
          Body
        </Dialog>
        {provided && <ToastProvider />}
      </>
    );
    const { rerender } = render(view(true));
    expect(modal("Confirm")).toContainElement(region());

    rerender(view(false));
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("keeps their buttons working in a modal from another React root", async () => {
    const user = setup();
    render(
      <Dialog open onOpenChange={() => {}} aria-label="Confirm">
        Body
      </Dialog>,
    );
    const onClick = vi.fn();
    show({ title: "Row deleted", action: { label: "Undo", onClick } });

    expect(modal("Confirm")).toContainElement(toastNamed("Row deleted"));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("opens a toast's popover inside the modal, not behind it", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Page confirm />);
    show({
      title: "Upload failed",
      description: (
        <Popover label="Reason" trigger={<button type="button">Why?</button>}>
          Too large
        </Popover>
      ),
      duration: Infinity,
    });

    await user.click(screen.getByRole("button", { name: "Why?" }));
    expect(modal("Confirm")).toContainElement(
      await screen.findByRole("dialog", { name: "Reason" }),
    );
  });

  it("stays put for a dialog of its own", async () => {
    const user = setup();
    function Details() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Details
          </button>
          <Dialog open={open} onOpenChange={setOpen} aria-label="Upload details">
            Too large
          </Dialog>
        </>
      );
    }
    show({ title: "Upload failed", description: <Details />, duration: Infinity });

    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(region()).toContainElement(modal("Upload details"));
    expect(screen.getByRole("button", { name: "Page" })).toBeInTheDocument();
  });

  it("leaves an outer modal that goes away under a dialog of its own, which stays modal", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    function Details() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Details
          </button>
          <Dialog open={open} onOpenChange={setOpen} aria-label="Upload details">
            Too large
          </Dialog>
        </>
      );
    }
    const { rerender } = render(<Page confirm />);
    show({ title: "Upload failed", description: <Details />, duration: Infinity });
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(modal("Confirm")).toContainElement(region());

    const { showModal } = HTMLDialogElement.prototype;
    vi.mocked(showModal).mockClear();
    rerender(<Page />);
    expect(showModal).toHaveBeenCalledOnce();
    expect(region().closest("dialog")).toBeNull();
    expect(region()).toContainElement(modal("Upload details"));
  });

  it("never leaves the page when an open modal unmounts", () => {
    const view = (open: boolean) => (
      <>
        <ToastProvider />
        {open && (
          <Dialog open onOpenChange={() => {}} aria-label="Confirm">
            Body
          </Dialog>
        )}
      </>
    );
    const { rerender } = render(view(true));
    const section = region();
    const connected: boolean[] = [];
    const append = HTMLElement.prototype.append;
    vi.spyOn(HTMLElement.prototype, "append").mockImplementation(function (
      this: Element,
      ...nodes
    ) {
      if (nodes[0] === section) connected.push(section.isConnected);
      append.apply(this as HTMLElement, nodes);
    });

    rerender(view(false));
    expect(connected).toEqual([true]);
    expect(section).toBeInTheDocument();
  });

  it("moves them without a remove and insert where the browser can, so they don't enter again", () => {
    const moveBefore = vi.fn(function (this: Element, node: Node) {
      this.append(node);
    });
    Object.assign(HTMLElement.prototype, { moveBefore });
    try {
      const { rerender } = render(<Page />);
      rerender(<Page confirm />);
      expect(moveBefore).toHaveBeenCalledExactlyOnceWith(region(), null);
      expect(modal("Confirm")).toContainElement(region());
    } finally {
      delete (HTMLElement.prototype as { moveBefore?: unknown }).moveBefore;
    }
  });
});

it("says a toast's severity to screen readers when the provider has a label for it", () => {
  setup({ severityLabels: { danger: "Error" } });
  show({ title: "Upload failed", severity: "danger" });
  show({ title: "Draft saved", severity: "success" });

  expect(within(toastNamed("Upload failed")).getByText("Error")).toHaveClass("sr-only");
  expect(toastNamed("Draft saved")).toHaveTextContent(/^Draft saved$/);
});

it("has its live regions on the page before a toast raised on load arrives", () => {
  function Welcome() {
    useEffect(() => {
      toast({ title: "Welcome back" });
    }, []);
    return null;
  }
  const app = (
    <ToastProvider>
      <Welcome />
    </ToastProvider>
  );
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(app);
  const status = within(container).getByRole("status");
  expect(within(container).getByRole("alert")).not.toHaveTextContent(/./);

  render(app, { container, hydrate: true });
  expect(status).toHaveTextContent("Welcome back");
});

it("gives focus back to where a mouse click on a toast took it from", async () => {
  const user = setup();
  show({ title: "First", duration: Infinity, action: { label: "Undo" } });
  show({ title: "Second", duration: 1000 });
  const page = screen.getByRole("button", { name: "Page" });
  page.focus();

  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(page).toHaveFocus();
  fireEvent.pointerLeave(screen.getByRole("region"));
  elapse(1000);
  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
});

it("forgets where focus came from once it leaves the toasts", async () => {
  const user = setup();
  show({ title: "Draft saved", duration: Infinity });
  const page = screen.getByRole("button", { name: "Page" });
  await user.tab();
  await user.tab();
  await user.tab({ shift: true });
  expect(page).toHaveFocus();
  page.blur();

  const dismiss = screen.getByRole("button", { name: "Dismiss" });
  act(() => dismiss.focus());
  await user.keyboard("{Enter}");
  expect(document.body).toHaveFocus();
});

it("forgets where focus came from after a click elsewhere on the page, and with the last toast", async () => {
  const user = setup();
  const page = screen.getByRole("button", { name: "Page" });
  const clickText = async () => {
    show({ title: "Draft saved", duration: Infinity });
    page.focus();
    await user.click(screen.getByText("Draft saved"));
  };

  await clickText();
  await user.click(document.body);
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(document.body).toHaveFocus();

  await clickText();
  act(() => toast.dismiss());
  show({ title: "Later", duration: Infinity });
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(document.body).toHaveFocus();
});

it("remembers where focus came from through a click on a toast's text", async () => {
  const user = setup();
  show({ title: "Draft saved", duration: Infinity });
  const page = screen.getByRole("button", { name: "Page" });
  page.focus();

  await user.click(screen.getByText("Draft saved"));
  expect(document.body).toHaveFocus();
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(page).toHaveFocus();
});

it("gives focus back past a popover it opened, from the keyboard and the mouse", async () => {
  const user = setup();
  const page = screen.getByRole("button", { name: "Page" });
  const why = (
    <Popover label="Reason" trigger={<button type="button">Why?</button>}>
      <button type="button">Got it</button>
    </Popover>
  );
  const openAndClose = async () => {
    page.focus();
    await user.tab();
    await user.keyboard("{Enter}");
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Got it" })).toHaveFocus());
    await user.keyboard("{Escape}");
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Why?" })).toHaveFocus());
  };

  show({ title: "Upload failed", description: why, duration: Infinity });
  await openAndClose();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(page).toHaveFocus();

  show({ title: "Upload failed", description: why, duration: Infinity });
  await openAndClose();
  await user.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(page).toHaveFocus();
});

it("gives focus back in a browser whose buttons take none from a click", () => {
  setup();
  show({ title: "Draft saved", duration: Infinity });
  const page = screen.getByRole("button", { name: "Page" });
  const dismiss = screen.getByRole("button", { name: "Dismiss" });
  page.focus();

  fireEvent.pointerDown(dismiss);
  page.blur();
  fireEvent.click(dismiss, { detail: 1 });
  expect(page).toHaveFocus();
});
