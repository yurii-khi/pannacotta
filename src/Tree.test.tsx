import { readFileSync } from "node:fs";
import { createRef, useEffect, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Tree, TreeItem } from "./Tree";
import type { TreeProps } from "./Tree";
import { losingOverrides } from "../test/overrides";

function Files({ music = true, ...props }: Partial<TreeProps> & { music?: boolean }) {
  return (
    <Tree aria-label="Files" {...(props as TreeProps)}>
      <TreeItem value="docs" label="Documents" count={3}>
        <TreeItem value="reports" label="Reports">
          <TreeItem value="q1" label="Q1 summary" />
        </TreeItem>
        <TreeItem value="drafts" label="Drafts" />
      </TreeItem>
      {music && <TreeItem value="music" label="Music" />}
      <TreeItem value="photos" label="Photos" />
    </Tree>
  );
}

const item = (name: string) => screen.getByRole("treeitem", { name, hidden: true });

const stops = () =>
  screen.getAllByRole("treeitem", { hidden: true }).filter((other) => other.tabIndex === 0);

it("is a named tree whose items are named by their label and count, not their children", () => {
  render(<Files />);

  expect(screen.getByRole("tree", { name: "Files" })).toBeInTheDocument();
  expect(item("Documents 3")).toHaveAttribute("aria-expanded", "false");
  expect(item("Reports")).toHaveAttribute("aria-expanded", "false");
  expect(item("Drafts")).not.toHaveAttribute("aria-expanded");
  expect(item("Q1 summary").closest('[role="group"]')).not.toBeVisible();
  expect(screen.getAllByRole("treeitem")).toHaveLength(3);
  for (const other of screen.getAllByRole("treeitem", { hidden: true })) {
    expect(other).toHaveAttribute("aria-selected", "false");
  }
});

it("has one tab stop: the selected item, or the first one when none is selected", () => {
  const { unmount } = render(<Files />);
  expect(stops()).toEqual([item("Documents 3")]);
  unmount();

  render(<Files defaultSelected="music" />);
  expect(stops()).toEqual([item("Music")]);
  expect(item("Music")).toHaveAttribute("aria-selected", "true");
});

it("moves with the arrows, Home and End, opening and closing with right and left", async () => {
  const user = userEvent.setup();
  render(<Files />);

  await user.tab();
  expect(item("Documents 3")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(item("Documents 3")).toHaveAttribute("aria-expanded", "true");
  expect(item("Documents 3")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(item("Reports")).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(item("Drafts")).toHaveFocus();
  await user.keyboard("{ArrowDown}{ArrowDown}");
  expect(item("Photos")).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(item("Photos")).toHaveFocus();
  await user.keyboard("{Control>}{Home}{/Control}{Alt>}d{/Alt}{Meta>}{ArrowUp}{/Meta}");
  expect(item("Photos")).toHaveFocus();
  await user.keyboard("{Home}");
  expect(item("Documents 3")).toHaveFocus();
  await user.keyboard("{End}{ArrowUp}");
  expect(item("Music")).toHaveFocus();
  expect(stops()).toEqual([item("Music")]);

  await user.click(item("Drafts"));
  await user.keyboard("{ArrowLeft}");
  expect(item("Documents 3")).toHaveFocus();
  await user.keyboard("{ArrowLeft}");
  expect(item("Documents 3")).toHaveAttribute("aria-expanded", "false");
  await user.keyboard("{ArrowLeft}");
  expect(item("Documents 3")).toHaveFocus();
});

it("selects with Enter, Space or a click on the row, not as focus moves; the chevron only toggles", async () => {
  const user = userEvent.setup();
  render(<Files />);

  await user.tab();
  await user.keyboard("{ArrowDown}");
  expect(item("Music")).toHaveAttribute("aria-selected", "false");
  await user.keyboard("{Enter}");
  expect(item("Music")).toHaveAttribute("aria-selected", "true");
  await user.keyboard("{ArrowDown} ");
  expect(item("Photos")).toHaveAttribute("aria-selected", "true");
  expect(item("Music")).toHaveAttribute("aria-selected", "false");

  const docs = item("Documents 3");
  const toggle = docs.querySelector('[data-part="toggle"]');
  if (!toggle) throw new Error("no toggle");
  await user.click(toggle);
  expect(docs).toHaveAttribute("aria-expanded", "true");
  expect(docs).toHaveAttribute("aria-selected", "false");
  await user.click(screen.getByText("Drafts"));
  expect(item("Drafts")).toHaveAttribute("aria-selected", "true");
  expect(docs).toHaveAttribute("aria-expanded", "true");
});

it("selects on a click on an item or its own row, not in the gutter beside its children", async () => {
  const user = userEvent.setup();
  const onSelectedChange = vi.fn();
  render(
    <Files selected={null} onSelectedChange={onSelectedChange} expanded={["docs", "reports"]} />,
  );
  const group = item("Reports").querySelector('[role="group"]');
  const gutter = group?.parentElement;
  if (!group || !gutter) throw new Error("no group");

  expect(gutter).toHaveClass("ps-4");
  expect(group).not.toHaveClass("ms-4");
  await user.click(gutter);
  await user.click(group);
  expect(onSelectedChange).not.toHaveBeenCalled();

  item("Music").click();
  fireEvent.click(item("Photos"));
  await user.click(item("Drafts"));
  await user.click(screen.getByText("Q1 summary"));
  expect(onSelectedChange.mock.calls).toEqual([["music"], ["photos"], ["drafts"], ["q1"]]);
});
it("leaves keys and clicks its own handlers have already handled", async () => {
  const user = userEvent.setup();
  const onSelectedChange = vi.fn();
  render(
    <Tree aria-label="Files" onSelectedChange={onSelectedChange}>
      <TreeItem
        value="music"
        label="Music"
        onKeyDown={(event) => event.preventDefault()}
        onClick={(event) => event.preventDefault()}
      />
      <TreeItem value="photos" label="Photos" />
    </Tree>,
  );

  await user.click(screen.getByText("Music"));
  await user.keyboard("{Enter}{ArrowDown}");

  expect(onSelectedChange).not.toHaveBeenCalled();
  expect(item("Music")).toHaveFocus();
});

it("acts once per key or click on a nested item, leaving its ancestors alone", async () => {
  const user = userEvent.setup();
  const onSelectedChange = vi.fn();
  const onExpandedChange = vi.fn();
  render(
    <Files
      selected={null}
      onSelectedChange={onSelectedChange}
      expanded={["docs", "reports"]}
      onExpandedChange={onExpandedChange}
    />,
  );

  await user.click(screen.getByText("Q1 summary"));
  expect(onSelectedChange.mock.calls).toEqual([["q1"]]);
  await user.keyboard("{Enter}");
  expect(onSelectedChange.mock.calls).toEqual([["q1"], ["q1"]]);
  await user.keyboard("{ArrowRight}");
  expect(item("Q1 summary")).toHaveFocus();
  await user.click(screen.getByText("Drafts"));
  await user.keyboard("{ArrowRight}");
  expect(item("Drafts")).toHaveFocus();
  await user.click(screen.getByText("Q1 summary"));
  await user.keyboard("{ArrowLeft}");
  expect(item("Reports")).toHaveFocus();
  expect(onExpandedChange).not.toHaveBeenCalled();
  await user.keyboard("{ArrowLeft}");
  expect(onExpandedChange.mock.calls).toEqual([[["docs"]]]);
});

it("jumps to the next item starting with a typed letter, wrapping", async () => {
  const user = userEvent.setup();
  render(<Files />);

  await user.tab();
  await user.keyboard("p");
  expect(item("Photos")).toHaveFocus();
  await user.keyboard("d");
  expect(item("Documents 3")).toHaveFocus();
  await user.keyboard("m");
  expect(item("Music")).toHaveFocus();
  await user.keyboard("z");
  expect(item("Music")).toHaveFocus();
});

it("moves focus and its tab stop to the nearest shown ancestor when the focused item is collapsed away", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Files expanded={["docs", "reports"]} />);

  await user.click(screen.getByText("Q1 summary"));
  rerender(<Files expanded={[]} />);

  expect(item("Documents 3")).toHaveFocus();
  expect(stops()).toEqual([item("Documents 3")]);
});

it("moves focus to the nearest shown ancestor even where hiding the focused item blurs it", async () => {
  const user = userEvent.setup();
  const tabIndex = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "tabIndex");
  vi.spyOn(HTMLElement.prototype, "tabIndex", "set").mockImplementation(function (
    this: HTMLElement,
    value: number,
  ) {
    tabIndex?.set?.call(this, value);
    if (this === document.activeElement && this.closest("[hidden]")) this.blur();
  });
  const { rerender } = render(<Files expanded={["docs", "reports"]} />);

  await user.click(screen.getByText("Q1 summary"));
  rerender(<Files expanded={[]} />);

  expect(item("Documents 3")).toHaveFocus();
});

it("keeps one tab stop when the selected item is collapsed away or the focused item removed", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Files selected="q1" expanded={["docs", "reports"]} />);
  expect(stops()).toEqual([item("Q1 summary")]);

  rerender(<Files selected="q1" expanded={["docs"]} />);
  expect(stops()).toEqual([item("Reports")]);

  await user.click(screen.getByText("Music"));
  rerender(<Files selected="q1" expanded={["docs"]} music={false} />);
  expect(stops()).toEqual([item("Photos")]);
});

function Late({ change }: { change: "hide" | "remove" | "rename" }) {
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setChanged(true));
    return () => clearTimeout(timer);
  }, []);
  if (changed && change === "remove") return null;
  return (
    <TreeItem
      value={changed && change === "rename" ? "late" : "early"}
      label="Late"
      hidden={changed && change === "hide"}
    />
  );
}

it.each([
  ["hidden", "hide"],
  ["removed", "remove"],
] as const)("moves its tab stop when an item inside a child component is %s", async (_, change) => {
  render(
    <Tree aria-label="Files" defaultSelected="early">
      <Late change={change} />
      <TreeItem value="music" label="Music" />
    </Tree>,
  );
  expect(stops()).toEqual([item("Late")]);

  await waitFor(() => expect(stops()).toEqual([item("Music")]));
});

it("moves its tab stop to an item inside a child component that takes the selected value", async () => {
  render(
    <Tree aria-label="Files" defaultSelected="late">
      <TreeItem value="music" label="Music" />
      <Late change="rename" />
    </Tree>,
  );
  expect(stops()).toEqual([item("Music")]);

  await waitFor(() => expect(stops()).toEqual([item("Late")]));
});

it("keeps its tab stop inside a hidden ancestor, as in an inactive tab panel", () => {
  render(
    <div hidden>
      <Files />
    </div>,
  );

  expect(stops()).toEqual([item("Documents 3")]);
});

it("marks the selected row and the focused row's ring on the row, not the subtree, and guides the indent", async () => {
  render(<Files selected="drafts" defaultExpanded={["docs"]} />);
  const row = item("Drafts").querySelector('[data-part="row"]');
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const rules = build(item("Drafts").className.split(" ")).replace(/\s+/g, " ");

  expect(row).toHaveClass(
    "bg-pc-raised-picked",
    "shadow-pc-raised",
    "forced-colors:bg-[Highlight]",
  );
  expect(item("Reports").querySelector('[data-part="row"]')).toHaveClass("hover:bg-pc-inset");
  expect(rules).toContain(
    ":outline-2:focus-visible > [data-part=row] { outline-style: var(--tw-outline-style); outline-width: 2px; }",
  );
  expect(item("Documents 3").querySelector('[role="group"]')).toHaveClass("border-s");
  expect(rules).toContain(
    "@media (forced-colors: active) { .forced-colors\\:\\[\\&\\:focus-visible\\>\\[data-part\\=row\\]\\]\\:outline-\\[CanvasText\\]:focus-visible > [data-part=row] { outline-color: CanvasText; } }",
  );
  expect(rules).toContain(".outline-none { --tw-outline-style: none; outline-style: none; }");
  expect(rules).not.toContain("outline: 2px solid transparent");
});

it("passes refs and other props to the tree and its items", () => {
  const tree = createRef<HTMLUListElement>();
  const music = createRef<HTMLLIElement>();
  render(
    <Tree ref={tree} aria-label="Files" data-track="files">
      <TreeItem
        ref={music}
        value="music"
        label="Music"
        data-track="music"
        className="font-medium"
      />
    </Tree>,
  );

  expect(tree.current).toBe(screen.getByRole("tree"));
  expect(tree.current).toHaveAttribute("data-track", "files");
  expect(music.current).toBe(item("Music"));
  expect(music.current).toHaveAttribute("data-track", "music");
  expect(music.current).toHaveClass("font-medium");
});

it("throws outside a Tree", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});

  expect(() => render(<TreeItem value="music" label="Music" />)).toThrow(
    "TreeItem must be rendered inside Tree",
  );
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <Tree aria-label="Files">
      <TreeItem value="a" label="Notes" />
    </Tree>,
  );

  expect(await losingOverrides(screen.getByRole("tree"))).toEqual([]);
});

it("opens and closes towards the reading direction", async () => {
  const user = userEvent.setup();
  render(
    <Tree aria-label="Files">
      <TreeItem value="docs" label="Documents" style={{ direction: "rtl" }}>
        <TreeItem value="q1" label="Summary" style={{ direction: "rtl" }} />
      </TreeItem>
    </Tree>,
  );
  const docs = screen.getByRole("treeitem", { name: "Documents" });

  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(docs).toHaveAttribute("aria-expanded", "false");
  await user.keyboard("{ArrowLeft}");
  expect(docs).toHaveAttribute("aria-expanded", "true");
  await user.keyboard("{ArrowLeft}");
  expect(screen.getByRole("treeitem", { name: "Summary" })).toHaveFocus();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(docs).toHaveAttribute("aria-expanded", "false");
});

it.each([
  ["a left-to-right page", undefined, undefined, false],
  ["a right-to-left page", "rtl", undefined, true],
  ["a right-to-left tree", "ltr", "rtl", true],
  ["a left-to-right tree in a right-to-left page", "rtl", "ltr", false],
])("points its chevrons the way %s reads", (_, page, tree, flipped) => {
  render(
    <div dir={page}>
      <Tree aria-label="Files" dir={tree} defaultExpanded={["docs"]}>
        <TreeItem value="docs" label="Documents">
          <TreeItem value="q1" label="Summary" />
        </TreeItem>
      </Tree>
    </div>,
  );
  const toggle = screen
    .getByRole("treeitem", { name: "Documents" })
    .querySelector('[data-part="toggle"]');

  for (const [element, turn] of [
    [toggle, "-rotate-90"],
    [toggle?.firstElementChild, "-scale-x-100"],
  ] as const) {
    const turned = [...(element?.classList ?? [])].find((name) => name.endsWith(`]:${turn}`));
    const selector = turned?.slice(2, turned.indexOf("]:")).replaceAll("_", " ");
    expect(element?.matches(selector ?? "")).toBe(flipped);
  }
});

describe("when the focused item is removed", () => {
  const view = (values: string[]) => (
    <>
      <button type="button">Elsewhere</button>
      <Tree aria-label="Files" defaultExpanded={["docs"]}>
        <TreeItem value="docs" label="docs">
          {values.map((value) => (
            <TreeItem key={value} value={value} label={value} />
          ))}
        </TreeItem>
        <TreeItem value="music" label="music" />
      </Tree>
    </>
  );
  const item = (name: string) => screen.getByRole("treeitem", { name });

  it.each([
    ["the next one", ["a", "b", "c"], "b", ["a", "c"], "c"],
    ["the one before the last", ["a", "b"], "b", ["a"], "a"],
    ["the first that replaces it", ["loading"], "loading", ["x", "y"], "x"],
    ["the parent of the only one", ["a"], "a", [], "docs"],
  ])("focuses %s", async (_, before, focused, after, next) => {
    const { rerender } = render(view(before));
    act(() => item(focused).focus());

    rerender(view(after));
    await vi.waitFor(() => expect(item(next)).toHaveFocus());
  });

  it("leaves focus alone once it has left the tree", async () => {
    const { rerender } = render(view(["a", "b"]));
    act(() => item("a").focus());
    act(() => item("a").blur());

    rerender(view(["b"]));
    await vi.waitFor(() => expect(item("b")).toHaveAttribute("tabindex", "0"));
    expect(document.body).toHaveFocus();
  });
});

it("keeps its tab stop on the selected item when its items are replaced", async () => {
  const view = (reload: number) => (
    <Tree aria-label="Files" defaultSelected="b">
      {["a", "b", "c"].map((value) => (
        <TreeItem key={`${reload}-${value}`} value={value} label={value} />
      ))}
    </Tree>
  );
  const { rerender } = render(view(0));
  act(() => item("b").focus());
  act(() => item("b").blur());

  rerender(view(1));
  await act(async () => {});
  expect(item("b")).toHaveAttribute("tabindex", "0");
  expect(document.body).toHaveFocus();
  rerender(view(2));
  await act(async () => {});
  expect(item("b")).toHaveAttribute("tabindex", "0");
});

it("leaves focus where it is when the emptied tree fills again", async () => {
  const view = (values: string[]) => (
    <>
      <input aria-label="Search" />
      <Tree aria-label="Files">
        {values.map((value) => (
          <TreeItem key={value} value={value} label={value} />
        ))}
      </Tree>
    </>
  );
  const { rerender } = render(view(["a"]));
  act(() => item("a").focus());
  rerender(view([]));
  await act(async () => {});
  expect(document.body).toHaveFocus();

  rerender(view(["b"]));
  await vi.waitFor(() => expect(item("b")).toHaveAttribute("tabindex", "0"));
  expect(document.body).toHaveFocus();

  act(() => item("b").focus());
  rerender(view([]));
  act(() => screen.getByRole("textbox").focus());
  rerender(view(["c"]));
  await vi.waitFor(() => expect(item("c")).toHaveAttribute("tabindex", "0"));
  expect(screen.getByRole("textbox")).toHaveFocus();
});

it("moves focus to the parent when the browser takes it from an item collapsed away", () => {
  const { rerender } = render(<Files expanded={["docs", "reports"]} />);
  act(() => item("Q1 summary").focus());

  const activeElement = vi.spyOn(document, "activeElement", "get").mockReturnValue(document.body);
  rerender(<Files expanded={[]} />);
  activeElement.mockRestore();

  expect(item("Documents 3")).toHaveFocus();
});

it("moves focus to the parent when the focused item is collapsed away behind another window", () => {
  const { rerender } = render(<Files expanded={["docs", "reports"]} />);
  act(() => item("Q1 summary").focus());

  fireEvent.blur(item("Q1 summary"));
  rerender(<Files expanded={[]} />);

  expect(item("Documents 3")).toHaveFocus();
});

it("stays on an open branch that holds no items yet", async () => {
  const user = userEvent.setup();
  render(
    <Tree aria-label="Files" defaultExpanded={["docs"]}>
      <TreeItem value="docs" label="Documents">
        <li>Loading</li>
      </TreeItem>
      <TreeItem value="music" label="Music" />
    </Tree>,
  );

  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(item("Documents")).toHaveFocus();
});
