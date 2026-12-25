import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast, ToastProvider } from "pannacotta";
import { example } from "./examples";
import { families } from "./families";

afterEach(() => act(() => toast.dismiss()));

const strokes: Record<string, string> = {
  "←": "{ArrowLeft}",
  "→": "{ArrowRight}",
  "↑": "{ArrowUp}",
  "↓": "{ArrowDown}",
  Home: "{Home}",
  End: "{End}",
  Tab: "{Tab}",
  Esc: "{Escape}",
  Enter: "{Enter}",
  Space: " ",
  "A–Z": "o",
  "Shift ↑": "{Shift>}{ArrowUp}{/Shift}",
  "Shift ↓": "{Shift>}{ArrowDown}{/Shift}",
  "Ctrl A": "{Control>}a{/Control}",
};

const moves = [
  ["SegmentedControl", "Tab", "button", "List", "Grid"],
  ["Toolbar", "→", "button", "Add", "Copy"],
  ["Toolbar", "←", "button", "Add", "Export"],
  ["Toolbar", "Home", "button", "Copy", "Add"],
  ["Toolbar", "End", "button", "Add", "Export"],
  ["IconRail", "Tab", "button", "Home", "Messages"],
  ["Tabs", "→", "tab", "Care", "Size"],
  ["Tabs", "←", "tab", "Care", "Returns"],
  ["Tabs", "Home", "tab", "Size", "Care"],
  ["Tabs", "End", "tab", "Care", "Returns"],
  ["Tabs", "Tab", "tab", "Care", "Care"],
  ["Tree", "↓", "treeitem", "Shino", "Tenmoku"],
  ["Tree", "↑", "treeitem", "Shino", "Glazes 2"],
  ["Tree", "→", "treeitem", "Glazes 2", "Shino"],
  ["Tree", "←", "treeitem", "Shino", "Glazes 2"],
  ["Tree", "Home", "treeitem", "Tenmoku", "Glazes 2"],
  ["Tree", "End", "treeitem", "Shino", "Orders"],
  ["Tree", "A–Z", "treeitem", "Shino", "Orders"],
  ["TableGrid", "↓", "row", "Contract.pdf", "Invoice.pdf"],
  ["TableGrid", "↑", "row", "Sketch.png", "Invoice.pdf"],
  ["TableGrid", "→", "row", "Invoice.pdf", "Select Invoice.pdf"],
  ["TableGrid", "←", "checkbox", "Select Invoice.pdf", "Invoice.pdf"],
  ["TableGrid", "Home", "row", "Sketch.png", "Contract.pdf"],
  ["TableGrid", "End", "row", "Contract.pdf", "Sketch.png"],
] as const;

const button = (name: string) => screen.getByRole("button", { name });
const file = (name: string) => screen.getByRole("row", { name });
const picked = () =>
  screen
    .queryAllByRole("row", { selected: true })
    .map((item) => item.getAttribute("aria-label")?.split(".")[0]);

type Effect = [id: string, keys: string[], from: () => HTMLElement, proof: () => void];

const effects: Effect[] = [
  [
    "SegmentedControl",
    ["Enter", "Space"],
    () => button("Grid"),
    () => expect(button("Grid")).toHaveAttribute("aria-pressed", "true"),
  ],
  [
    "SearchField",
    ["Esc"],
    () => screen.getByRole("searchbox"),
    () => expect(screen.getByRole("searchbox")).toHaveValue(""),
  ],
  [
    "Checkbox",
    ["Space"],
    () => screen.getByRole("checkbox", { name: "Sunday" }),
    () => expect(screen.getByRole("checkbox", { name: "Weekend" })).toBeChecked(),
  ],
  [
    "Nav",
    ["Enter"],
    () => button("Drafts"),
    () => expect(button("Drafts")).toHaveAttribute("aria-current", "page"),
  ],
  [
    "Tree",
    ["Enter", "Space"],
    () => screen.getByRole("treeitem", { name: "Tenmoku" }),
    () => expect(screen.getByRole("treeitem", { name: "Tenmoku", selected: true })).toBeVisible(),
  ],
  [
    "Pagination",
    ["Enter", "Space"],
    () => button("Next"),
    () => expect(screen.getByText(/Page 2 of 3/)).toBeInTheDocument(),
  ],
  [
    "Window",
    ["Enter", "Space"],
    () => button("Zoom"),
    () => expect(screen.getByText("Last pressed: Zoom")).toBeInTheDocument(),
  ],
  [
    "Table",
    ["Enter", "Space"],
    () => button("Total"),
    () =>
      expect(screen.getByRole("columnheader", { name: "Total" })).toHaveAttribute(
        "aria-sort",
        "ascending",
      ),
  ],
  [
    "TableGrid",
    ["Space"],
    () => file("Sketch.png"),
    () => expect(picked()).toEqual(["Invoice", "Sketch"]),
  ],
  [
    "TableGrid",
    ["Shift ↑"],
    () => file("Sketch.png"),
    () => expect(picked()).toEqual(["Invoice", "Sketch"]),
  ],
  [
    "TableGrid",
    ["Shift ↓"],
    () => file("Invoice.pdf"),
    () => expect(picked()).toEqual(["Invoice", "Sketch"]),
  ],
  [
    "TableGrid",
    ["Ctrl A"],
    () => file("Sketch.png"),
    () => expect(picked()).toEqual(["Contract", "Invoice", "Sketch"]),
  ],
  ["TableGrid", ["Esc"], () => file("Sketch.png"), () => expect(picked()).toEqual([])],
  [
    "Alert",
    ["Enter", "Space"],
    () => button("Dismiss"),
    () => expect(screen.queryByText(/closed on Sunday/)).not.toBeInTheDocument(),
  ],
  [
    "Toast",
    ["Enter", "Space"],
    () => {
      act(() => button("Order archived").click());
      return button("Undo");
    },
    () => expect(screen.getByText("Order restored")).toBeInTheDocument(),
  ],
  [
    "Popover",
    ["Enter", "Space"],
    () => button("Filter"),
    () => expect(screen.getByRole("dialog", { name: "Filter orders" })).toBeInTheDocument(),
  ],
];

const hides = [
  ["IconRail", "Home", "tooltip"],
  ["Tooltip", "Send", "tooltip"],
  ["Popover", "Filter", "dialog"],
] as const;

const leftToTheBrowser = [
  ...["Button Enter", "Button Space", "IconButton Enter", "IconButton Space", "TabNav Enter"],
  ...["Select ↑", "Select ↓", "DateField ↑", "DateField ↓", "Table Arrow keys"],
  ...["Dialog Esc", "Dialog Tab", "Drawer Esc"],
];

const testedWithToolbar = ["Toolbar ↑", "Toolbar ↓", "Toolbar Tab"];

function show(id: string) {
  const { Live } = example(id);
  render(
    <ToastProvider>
      <Live />
    </ToastProvider>,
  );
  return userEvent.setup();
}

const press = (key: string) => strokes[key] ?? key;

it.each(moves)("%s: %s moves from the %s %s to %s", async (id, key, role, from, to) => {
  const user = show(id);
  act(() => screen.getByRole(role, { name: from }).focus());
  await user.keyboard(press(key));
  expect(document.activeElement).toHaveAccessibleName(to);
});

it.each(
  effects.flatMap(([id, keys, from, proof]) => keys.map((key) => [id, key, from, proof] as const)),
)("%s: %s does what the list says", async (id, key, from, proof) => {
  const user = show(id);
  const target = from();
  act(() => target.focus());
  await user.keyboard(press(key));
  proof();
});

it.each(hides)("%s: Esc hides what %s shows", async (id, name, role) => {
  const user = show(id);
  await user.tab();
  expect(button(name)).toHaveFocus();
  if (role === "dialog") await user.keyboard("{Enter}");
  expect(await screen.findByRole(role)).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole(role)).not.toBeInTheDocument();
  expect(button(name)).toHaveFocus();
});

it("proves every key the page lists", () => {
  const listed = families.flatMap(({ id, keys = [] }) =>
    keys.flatMap((entry) => entry.keys.map((key) => `${id} ${key}`)),
  );
  const proven = [
    ...moves.map(([id, key]) => `${id} ${key}`),
    ...effects.flatMap(([id, keys]) => keys.map((key) => `${id} ${key}`)),
    ...hides.map(([id]) => `${id} Esc`),
    "Tooltip Tab",
    ...leftToTheBrowser,
    ...testedWithToolbar,
  ];
  expect(proven.toSorted()).toEqual(listed.toSorted());
});
