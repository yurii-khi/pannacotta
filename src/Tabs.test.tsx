import { readFileSync } from "node:fs";
import { createRef, useEffect, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Button } from "./Button";
import { Popover } from "./Popover";
import { Tab, TabLink, TabList, TabNav, TabPanel, Tabs } from "./Tabs";
import type { TabsProps } from "./Tabs";
import { TextField } from "./TextField";
import { Toolbar } from "./Toolbar";
import { losingOverrides } from "../test/overrides";

function Report(props: Partial<TabsProps>) {
  return (
    <>
      <button>Before</button>
      <Tabs {...({ defaultValue: "overview", ...props } as TabsProps)}>
        <TabList aria-label="Report">
          <Tab value="overview">Overview</Tab>
          <Tab value="activity">Activity</Tab>
          <Tab value="audit log" disabled>
            Audit log
          </Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>
        <TabPanel value="overview">Overview content</TabPanel>
        <TabPanel value="activity">Activity content</TabPanel>
        <TabPanel value="audit log">Audit content</TabPanel>
        <TabPanel value="settings">Settings content</TabPanel>
      </Tabs>
    </>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

it("is a named tab list whose selected tab controls the one visible panel", () => {
  render(<Report />);

  expect(screen.getByRole("tablist", { name: "Report" })).toBeInTheDocument();
  expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  expect(tab("Activity")).toHaveAttribute("aria-selected", "false");
  const panel = screen.getByRole("tabpanel", { name: "Overview" });
  expect(tab("Overview")).toHaveAttribute("aria-controls", panel.id);
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  expect(screen.getByText("Activity content")).not.toBeVisible();
});

it("gives every value a valid id, spaces included", () => {
  render(<Report />);

  for (const element of [tab("Audit log"), screen.getByText("Audit content")]) {
    expect(element.id).not.toMatch(/\s/);
  }
  expect(tab("Audit log")).toHaveAttribute("aria-controls", screen.getByText("Audit content").id);
});

it("is one tab stop on the selected tab, then the panel", async () => {
  const user = userEvent.setup();
  render(<Report defaultValue="activity" />);

  await user.tab();
  await user.tab();
  expect(tab("Activity")).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("tabpanel", { name: "Activity" })).toHaveFocus();
});

it("falls back to the first enabled tab as the tab stop when nothing usable is selected", async () => {
  const user = userEvent.setup();
  render(<Report defaultValue="audit log" />);

  await user.tab();
  await user.tab();

  expect(tab("Overview")).toHaveFocus();
});

it("selects as focus moves, wrapping, skipping disabled tabs, and jumping with Home and End", async () => {
  const user = userEvent.setup();
  render(<Report />);
  await user.click(tab("Overview"));

  await user.keyboard("{ArrowRight}");
  expect(tab("Activity")).toHaveFocus();
  expect(tab("Activity")).toHaveAttribute("aria-selected", "true");
  expect(screen.getByText("Activity content")).toBeVisible();

  await user.keyboard("{ArrowRight}");
  expect(tab("Settings")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(tab("Overview")).toHaveFocus();
  await user.keyboard("{ArrowLeft}");
  expect(tab("Settings")).toHaveFocus();
  await user.keyboard("{Home}");
  expect(tab("Overview")).toHaveFocus();
  await user.keyboard("{End}");
  expect(tab("Settings")).toHaveAttribute("aria-selected", "true");
});

it("keeps the chosen tab when something else focuses another", () => {
  const onValueChange = vi.fn();
  render(
    <Tabs defaultValue="b" onValueChange={onValueChange}>
      <TabList aria-label="Letters">
        <Tab value="a">A</Tab>
        <Tab value="b">B</Tab>
      </TabList>
    </Tabs>,
  );

  act(() => screen.getByRole("tab", { name: "A" }).focus());
  expect(onValueChange).not.toHaveBeenCalled();
});

it("with manual activation, moves focus with the arrows and selects on Enter or Space", async () => {
  const user = userEvent.setup();
  render(<Report activation="manual" />);
  await user.click(tab("Overview"));

  await user.keyboard("{ArrowRight}");
  expect(tab("Activity")).toHaveFocus();
  expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  expect(tab("Overview").tabIndex).toBe(0);

  await user.keyboard("{Enter}");
  expect(tab("Activity")).toHaveAttribute("aria-selected", "true");
  await user.keyboard("{ArrowRight}{ }");
  expect(tab("Settings")).toHaveAttribute("aria-selected", "true");
});

it("is controlled through value and onValueChange", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  function Controlled() {
    const [value, setValue] = useState("overview");
    return (
      <Report
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
      />
    );
  }
  const { unmount } = render(<Controlled />);

  await user.click(tab("Settings"));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenCalledWith("settings");
  expect(tab("Settings")).toHaveAttribute("aria-selected", "true");
  unmount();
  onValueChange.mockClear();

  render(<Report value="overview" onValueChange={onValueChange} />);
  await user.click(tab("Activity"));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange).toHaveBeenCalledWith("activity");
  expect(tab("Overview")).toHaveAttribute("aria-selected", "true");
  await user.click(tab("Activity"));
  expect(onValueChange).toHaveBeenCalledTimes(2);
});

it("keeps one tab stop when a tab changes inside a child without the list rendering", async () => {
  const user = userEvent.setup();
  let lock = () => {};
  let grow = () => {};
  function Changing() {
    const [locked, setLocked] = useState(false);
    const [grown, setGrown] = useState(false);
    useEffect(() => {
      lock = () => setLocked(true);
      grow = () => setGrown(true);
    }, []);
    return (
      <>
        <Tab value="b" disabled={locked}>
          B
        </Tab>
        {grown && <Tab value="d">D</Tab>}
      </>
    );
  }
  render(
    <>
      <button>Before</button>
      <Tabs defaultValue="b">
        <TabList aria-label="Changing">
          <Tab value="a">A</Tab>
          <Changing />
          <Tab value="c">C</Tab>
        </TabList>
      </Tabs>
    </>,
  );

  await act(async () => lock());
  act(() => screen.getByRole("button", { name: "Before" }).focus());
  await user.tab();
  expect(tab("A")).toHaveFocus();

  await act(async () => grow());
  expect(tab("D").tabIndex).toBe(-1);
});

it("skips hidden tabs with the arrow keys", async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="a">
      <TabList aria-label="Some hidden">
        <Tab value="a">A</Tab>
        <Tab value="b" hidden>
          B
        </Tab>
        <Tab value="c">C</Tab>
      </TabList>
    </Tabs>,
  );

  await user.click(tab("A"));
  await user.keyboard("{ArrowRight}");

  expect(tab("C")).toHaveFocus();
});

it("draws the underline only on the selected tab, in its text colour", async () => {
  render(<Report />);
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const classes = tab("Activity").className.split(" ");

  expect(classes.filter((name) => /^after:border/.test(name))).toEqual([]);
  const output = build(classes).replace(/\s+/g, " ");
  expect(output).toContain(
    '.aria-selected\\:after\\:border-b-2[aria-selected="true"]::after { content: var(--tw-content); border-bottom-style: var(--tw-border-style); border-bottom-width: 2px; }',
  );
  expect(output).toContain(
    '.aria-selected\\:after\\:border-current[aria-selected="true"]::after { content: var(--tw-content); border-color: currentcolor; }',
  );
  expect(tab("Activity")).toHaveClass(
    "forced-colors:aria-selected:after:border-b-4",
    "forced-colors:aria-selected:after:border-[Highlight]",
  );
});

it("skips tabs inside a hidden wrapper for its tab stop and arrow keys", async () => {
  const user = userEvent.setup();
  render(
    <>
      <button>Before</button>
      <Tabs defaultValue="b">
        <TabList aria-label="Wrapped">
          <Tab value="a">A</Tab>
          <span hidden>
            <Tab value="b">B</Tab>
          </span>
          <Tab value="c">C</Tab>
        </TabList>
      </Tabs>
    </>,
  );

  await user.tab();
  await user.tab();
  expect(tab("A")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(tab("C")).toHaveFocus();
});

it("asks a declining parent again on each new press or keypress, even after an abandoned press", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(<Report value="overview" onValueChange={onValueChange} />);

  await user.click(tab("Overview"));
  fireEvent.pointerDown(tab("Activity"));
  await user.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenCalledTimes(1);
  await user.keyboard("{Enter}");
  expect(onValueChange).toHaveBeenCalledTimes(2);
  await user.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenCalledTimes(3);
  await user.click(tab("Settings"));
  expect(onValueChange).toHaveBeenCalledTimes(4);
  expect(onValueChange).toHaveBeenLastCalledWith("settings");
});

it("moves its tab stop when a tab inside a child takes the selected value, then is hidden", async () => {
  let rename = () => {};
  let hide = () => {};
  function Changing() {
    const [value, setValue] = useState("y");
    const [hidden, setHidden] = useState(false);
    useEffect(() => {
      rename = () => setValue("x");
      hide = () => setHidden(true);
    }, []);
    return (
      <Tab value={value} hidden={hidden}>
        X
      </Tab>
    );
  }
  render(
    <Tabs defaultValue="x">
      <TabList aria-label="Changing">
        <Tab value="a">A</Tab>
        <Changing />
      </TabList>
    </Tabs>,
  );
  expect(tab("A").tabIndex).toBe(0);

  await act(async () => rename());
  expect(tab("X").tabIndex).toBe(0);
  expect(tab("A").tabIndex).toBe(-1);

  await act(async () => hide());
  expect(tab("A").tabIndex).toBe(0);
});

it("leaves modified presses to the browser", async () => {
  const user = userEvent.setup();
  render(<Report />);
  await user.click(tab("Overview"));

  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");

  expect(tab("Overview")).toHaveFocus();
});

it("forwards refs and other props to each part, letting a consumer's onClick veto a manual selection", async () => {
  const user = userEvent.setup();
  const refs = {
    tabs: createRef<HTMLDivElement>(),
    list: createRef<HTMLDivElement>(),
    tab: createRef<HTMLButtonElement>(),
    panel: createRef<HTMLDivElement>(),
  };
  const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  render(
    <Tabs ref={refs.tabs} defaultValue="a" activation="manual" data-track="tabs">
      <TabList ref={refs.list} aria-label="Parts" data-track="list">
        <Tab value="a">A</Tab>
        <Tab ref={refs.tab} value="b" data-track="tab" onClick={onClick}>
          B
        </Tab>
      </TabList>
      <TabPanel ref={refs.panel} value="a" data-track="panel">
        A content
      </TabPanel>
    </Tabs>,
  );

  expect(refs.tabs.current).toHaveAttribute("data-track", "tabs");
  expect(refs.list.current).toBe(screen.getByRole("tablist"));
  expect(refs.list.current).toHaveAttribute("data-track", "list");
  expect(refs.tab.current).toBe(tab("B"));
  expect(refs.tab.current).toHaveAttribute("data-track", "tab");
  expect(refs.panel.current).toBe(screen.getByRole("tabpanel"));
  expect(refs.panel.current).toHaveAttribute("data-track", "panel");

  await user.click(tab("B"));
  expect(onClick).toHaveBeenCalled();
  expect(tab("B")).toHaveAttribute("aria-selected", "false");
});

it("leaves the keys of a text field in a panel alone", async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="a">
      <TabList aria-label="Form">
        <Tab value="a">A</Tab>
        <Tab value="b">B</Tab>
      </TabList>
      <TabPanel value="a">
        <TextField label="Name" defaultValue="Ada" />
      </TabPanel>
    </Tabs>,
  );

  await user.click(screen.getByRole("textbox"));
  await user.keyboard("{ArrowRight}{Home}{End}");

  expect(screen.getByRole("textbox")).toHaveFocus();
  expect(tab("A")).toHaveAttribute("aria-selected", "true");
});

it("keeps nested tabs to their own list, with one tab stop from inside a hidden panel", async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="outer-a">
      <TabList aria-label="Outer">
        <Tab value="outer-a">Outer A</Tab>
        <Tab value="outer-b">Outer B</Tab>
      </TabList>
      <TabPanel value="outer-b">
        <Tabs defaultValue="inner-a">
          <TabList aria-label="Inner">
            <Tab value="inner-a">Inner A</Tab>
            <Tab value="inner-b">Inner B</Tab>
          </TabList>
        </Tabs>
      </TabPanel>
    </Tabs>,
  );

  await user.click(tab("Outer B"));
  expect(tab("Inner B").tabIndex).toBe(-1);

  await user.click(tab("Inner A"));
  await user.keyboard("{ArrowRight}");

  expect(tab("Inner B")).toHaveAttribute("aria-selected", "true");
  expect(tab("Outer B")).toHaveAttribute("aria-selected", "true");
  expect(tab("Outer B").tabIndex).toBe(0);
});

it("works inside a Popover, which still closes on Escape", async () => {
  const user = userEvent.setup();
  render(
    <Popover label="Views" trigger={<Button>Views</Button>}>
      <Tabs defaultValue="b">
        <TabList aria-label="Views">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
      </Tabs>
    </Popover>,
  );

  await user.click(screen.getByRole("button", { name: "Views" }));
  await waitFor(() => expect(tab("B")).toHaveFocus());
  await user.keyboard("{ArrowLeft}");
  expect(tab("A")).toHaveAttribute("aria-selected", "true");

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("keeps its own tab stop and keys inside a Toolbar", async () => {
  const user = userEvent.setup();
  render(
    <Toolbar aria-label="Table">
      <Button>Filter</Button>
      <Tabs defaultValue="b">
        <TabList aria-label="Views">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
      </Tabs>
      <Button>Export</Button>
    </Toolbar>,
  );

  await user.tab();
  expect(screen.getByRole("button", { name: "Filter" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Export" })).toHaveFocus();

  act(() => tab("B").focus());
  await user.keyboard("{ArrowLeft}");
  expect(tab("A")).toHaveFocus();
  expect(tab("A").tabIndex).toBe(0);
  expect(tab("B").tabIndex).toBe(-1);
});

it("needs to be inside Tabs", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});

  expect(() => render(<Tab value="a">A</Tab>)).toThrow("Tab must be rendered inside Tabs");
});

it("lays out page links as tabs in a named navigation, with no tab roles or arrow keys", async () => {
  const user = userEvent.setup();
  const nav = createRef<HTMLElement>();
  const link = createRef<HTMLAnchorElement>();
  render(
    <TabNav ref={nav} aria-label="Status" data-track="status" className="mb-4">
      <TabLink ref={link} href="?status=active" selected data-track="status-active">
        Active
      </TabLink>
      <TabLink href="?status=closed" aria-current="page" className="px-1">
        Closed
      </TabLink>
    </TabNav>,
  );
  const landmark = screen.getByRole("navigation", { name: "Status" });
  const active = screen.getByRole("link", { name: "Active" });
  const closed = screen.getByRole("link", { name: "Closed" });

  expect(nav.current).toBe(landmark);
  expect(link.current).toBe(active);
  expect(landmark).toHaveAttribute("data-track", "status");
  expect(landmark).toHaveClass("mb-4");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(screen.queryAllByRole("tab")).toHaveLength(0);
  expect(active).toHaveAttribute("aria-current", "page");
  expect(active).toHaveAttribute("data-track", "status-active");
  expect(closed).not.toHaveAttribute("aria-current");
  expect(active).not.toHaveAttribute("tabindex");
  expect(closed.className).toBe(`${active.className} px-1`);

  active.focus();
  await user.keyboard("{ArrowRight}");
  expect(active).toHaveFocus();
  await user.tab();
  expect(closed).toHaveFocus();
});

it("underlines the current link, keyed to its mark, and renders through the consumer's link", async () => {
  render(
    <TabNav aria-label="Days">
      <TabLink
        selected
        render={({ children, ...link }) => (
          <a href="/days/mon" data-track="day-mon" {...link}>
            {children}
          </a>
        )}
      >
        Monday
      </TabLink>
      <TabLink
        render={({ children, ...link }) => (
          <a href="/days/tue" {...link} aria-current="page">
            {children}
          </a>
        )}
      >
        Tuesday
      </TabLink>
    </TabNav>,
  );
  const monday = screen.getByRole("link", { name: "Monday" });
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);

  expect(monday).toHaveAttribute("aria-current", "page");
  expect(monday).toHaveAttribute("data-track", "day-mon");
  expect(screen.getByRole("link", { name: "Tuesday" }).className).toBe(monday.className);
  expect(monday).toHaveClass(
    "text-pc-fg-muted",
    "hover:text-pc-fg",
    "aria-[current=page]:text-pc-fg",
    "aria-[current=page]:after:border-current",
    "forced-colors:aria-[current=page]:after:border-b-4",
    "forced-colors:aria-[current=page]:after:border-[Highlight]",
    "focus-visible:outline-pc-primary",
  );
  expect(build(monday.className.split(" ")).replace(/\s+/g, " ")).toContain(
    '.aria-\\[current\\=page\\]\\:after\\:border-b-2[aria-current="page"]::after {',
  );
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <Tabs defaultValue="a">
        <TabList aria-label="Account">
          <Tab value="a">Overview</Tab>
        </TabList>
        <TabPanel value="a">Panel</TabPanel>
      </Tabs>
      <TabNav aria-label="Status">
        <TabLink href="?open">Open</TabLink>
      </TabNav>
    </>,
  );

  expect(await losingOverrides(screen.getByRole("tablist"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("tab"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("tabpanel"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("link"))).toEqual([]);
});

it("follows the reading direction with its arrow keys", async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="a">
      <TabList aria-label="Account" style={{ direction: "rtl" }}>
        <Tab value="a">First</Tab>
        <Tab value="b">Second</Tab>
        <Tab value="c">Third</Tab>
      </TabList>
    </Tabs>,
  );

  await user.tab();
  await user.keyboard("{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Second" })).toHaveFocus();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
});

it("keeps to its list's reading direction on a tab of another direction", async () => {
  const user = userEvent.setup();
  render(
    <Tabs defaultValue="a">
      <TabList aria-label="Account" style={{ direction: "rtl" }}>
        <Tab value="a">First</Tab>
        <Tab value="b" style={{ direction: "ltr" }}>
          API
        </Tab>
        <Tab value="c">Third</Tab>
      </TabList>
    </Tabs>,
  );

  await user.tab();
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
});
