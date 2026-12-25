import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import { Tooltip } from "./Tooltip";
import { losingOverrides } from "../test/overrides";

const Icon = () => <svg data-testid="icon" />;

it("is a button named by its text that does not submit forms by default", () => {
  render(<Button>Save</Button>);

  expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "button");
});

it("activates on click, Enter and Space", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Save</Button>);

  await user.click(screen.getByRole("button"));
  await user.keyboard("{Enter}");
  await user.keyboard(" ");

  expect(onClick).toHaveBeenCalledTimes(3);
});

it("forwards its ref and passes other props to the button element", () => {
  const ref = createRef<HTMLButtonElement>();
  render(
    <Button ref={ref} data-track="save" className="w-40">
      Save
    </Button>,
  );
  const button = screen.getByRole("button");

  expect(ref.current).toBe(button);
  expect(button).toHaveAttribute("data-track", "save");
  expect(button).toHaveClass("w-40");
});

it("wraps its text in a label part between its icon parts", () => {
  render(
    <Button iconStart={<Icon />} iconEnd={<Icon />}>
      Next
    </Button>,
  );
  const button = screen.getByRole("button", { name: "Next" });
  const parts = [...button.children].map((child) => child.getAttribute("data-part"));

  expect(parts).toEqual(["icon", "label", "icon"]);
  expect(button.children[1]).toHaveTextContent("Next");
  for (const icon of screen.getAllByTestId("icon")) {
    expect(icon.parentElement).toHaveAttribute("aria-hidden", "true");
  }
});

it("shows the spinner in the icon slot while loading, keeping the same parts", () => {
  const { rerender } = render(<Button iconStart={<Icon />}>Save</Button>);
  const button = screen.getByRole("button");

  rerender(
    <Button iconStart={<Icon />} loading>
      Save
    </Button>,
  );

  expect([...button.children].map((child) => child.getAttribute("data-part"))).toEqual([
    "icon",
    "label",
  ]);
  expect(button.children[0]?.querySelector("svg")).not.toHaveAttribute("data-testid");
});

it("overlays the spinner on a text-only label without adding a part", () => {
  render(<Button loading>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" });

  expect(button.children).toHaveLength(1);
  expect(button.children[0]).toHaveAttribute("data-part", "label");
  expect(button.children[0]?.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument();
});

it("draws an edge when the system forces colours", () => {
  render(<Button variant="ghost">Save</Button>);

  expect(screen.getByRole("button", { name: "Save" })).toHaveClass("forced-colors:border");
});

it("ignores clicks when disabled", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  );

  await user.click(screen.getByRole("button"));

  expect(screen.getByRole("button")).toBeDisabled();
  expect(onClick).not.toHaveBeenCalled();
});

it("stays focusable but inert while loading", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
  render(
    <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
      <Button type="submit" loading onClick={onClick}>
        Save
      </Button>
    </form>,
  );
  const button = screen.getByRole("button", { name: "Save" });

  await user.tab();
  await user.click(button);
  await user.keyboard("{Enter}");
  await user.keyboard(" ");

  expect(button).toHaveFocus();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(button).toHaveAttribute("aria-disabled", "true");
  expect(onClick).not.toHaveBeenCalled();
  expect(onSubmit).not.toHaveBeenCalled();
});

it("keeps a zero as its label", () => {
  render(<Button>{0}</Button>);
  const button = screen.getByRole("button", { name: "0" });

  expect(button.children).toHaveLength(1);
  expect(button.children[0]).toHaveAttribute("data-part", "label");
});

it("keeps a consumer's aria-busy when not loading", () => {
  render(<Button aria-busy>Sync</Button>);

  expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    (["sm", "md", "lg"] as const).map((size) => (
      <Button key={size} size={size}>
        {size}
      </Button>
    )),
  );

  expect(await losingOverrides(screen.getByRole("button", { name: "sm" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("button", { name: "md" }))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("button", { name: "lg" }))).toEqual([]);
});

it.each(["primary", "secondary", "ghost", "danger"] as const)(
  "lights up a %s button only while it can be pressed",
  (variant) => {
    render(<Button variant={variant}>Save</Button>);
    const lit = [...screen.getByRole("button").classList].filter((name) =>
      /:(hover|active):/.test(name),
    );

    expect(lit).not.toEqual([]);
    for (const name of lit)
      expect(name).toMatch(/^not-disabled:not-aria-busy:not-aria-disabled:(hover|active):/);
  },
);

it("dims and stops lighting up while aria-disabled, but not while loading", () => {
  render(
    <>
      <Button variant="primary" aria-disabled>
        Publish
      </Button>
      <Button variant="ghost">Save</Button>
    </>,
  );

  expect(screen.getByRole("button", { name: "Publish" })).toHaveClass(
    "aria-disabled:not-aria-busy:opacity-50",
    "aria-disabled:not-aria-busy:cursor-not-allowed",
    "not-disabled:not-aria-busy:not-aria-disabled:hover:bg-pc-primary/90",
  );
  expect(screen.getByRole("button", { name: "Save" }).className).not.toMatch(
    /(^|\s)not-disabled:not-aria-busy:(hover|active):/,
  );
});

it("moves a secondary button's hover towards the text colour, so it shows on any surface", () => {
  render(<Button>Cancel</Button>);
  const hover =
    "not-disabled:not-aria-busy:not-aria-disabled:hover:bg-[color-mix(in_oklab,var(--color-pc-raised)_95%,var(--color-pc-fg))]";

  expect(screen.getByRole("button")).toHaveClass("bg-pc-raised", hover);
});

it("is a link with a button's look when it has an href", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLAnchorElement>();
  const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
  render(
    <>
      <Button variant="primary" size="lg" iconStart={<Icon />} className="w-40">
        Export
      </Button>
      <Button
        ref={ref}
        href="/export"
        target="_blank"
        variant="primary"
        size="lg"
        iconStart={<Icon />}
        className="w-40"
        onClick={(event) => onClick(event.nativeEvent)}
      >
        Export
      </Button>
    </>,
  );
  const button = screen.getByRole("button", { name: "Export" });
  const link = screen.getByRole("link", { name: "Export" });

  expect(ref.current).toBe(link);
  expect(link).toHaveAttribute("href", "/export");
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).not.toHaveAttribute("type");
  expect(link.className).toBe(button.className);
  expect(link.innerHTML).toBe(button.innerHTML);
  await user.tab();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledOnce();
});

it("renders a router's link with the look and the parts of a button", () => {
  render(
    <Button
      size="sm"
      iconEnd={<Icon />}
      className="w-40"
      render={({ children, ...link }) => (
        <a href="/renewals" {...link}>
          {children}
        </a>
      )}
    >
      All renewals
    </Button>,
  );
  const link = screen.getByRole("link", { name: "All renewals" });

  expect(link).toHaveAttribute("href", "/renewals");
  expect(link).toHaveClass("pc-button", "pc-button-sm", "bg-pc-raised", "w-40");
  expect([...link.children].map((child) => child.getAttribute("data-part"))).toEqual([
    "label",
    "icon",
  ]);
});

it("hands a tooltip's props to the router's link", async () => {
  const user = userEvent.setup();
  render(
    <Tooltip content="Opens the archive">
      <Button
        render={({ children, ...link }) => (
          <a href="/archive" {...link}>
            {children}
          </a>
        )}
      >
        Archive
      </Button>
    </Tooltip>,
  );

  await user.tab();
  expect(screen.getByRole("link")).toHaveAccessibleDescription("Opens the archive");
});

it("is a button, a link by href or a link by render, and takes only the props of that one", () => {
  render(
    <>
      {/* @ts-expect-error a link cannot be disabled */}
      <Button href="/a" disabled>
        A
      </Button>
      {/* @ts-expect-error a link does not submit */}
      <Button href="/b" type="submit">
        B
      </Button>
      {/* @ts-expect-error a link does not load */}
      <Button href="/c" loading>
        C
      </Button>
      {/* @ts-expect-error a link has one target */}
      <Button href="/d" render={({ children }) => <a href="/d">{children}</a>}>
        D
      </Button>
      {/* @ts-expect-error a button has no target */}
      <Button target="_blank">E</Button>
    </>,
  );
});

it("does not go anywhere as a link that is disabled, and keeps its focus", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <>
      <Button href="#pay" aria-disabled onClick={onClick}>
        Pay
      </Button>
      <Button
        aria-disabled
        render={({ children, ...link }) => (
          <a href="#export" {...link}>
            {children}
          </a>
        )}
      >
        Export
      </Button>
      <Button href="#help" aria-disabled="false">
        Help
      </Button>
    </>,
  );
  const [pay, exports, help] = screen.getAllByRole("link");

  await user.tab();
  expect(pay).toHaveFocus();
  expect(pay).toHaveAttribute("aria-disabled", "true");
  expect(pay).not.toHaveAttribute("href");
  await user.keyboard("{Enter}");
  await user.click(pay as HTMLElement);
  expect(onClick).not.toHaveBeenCalled();
  expect(fireEvent.click(exports as HTMLElement)).toBe(false);
  expect(help).toHaveAttribute("href", "#help");
});
