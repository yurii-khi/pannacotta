import type * as library from "pannacotta";

export type ComponentName = keyof typeof library;

type Keys = [keys: string[], effect: string][];

export type Entry = { says: string; keys?: Keys; reads?: string };

const press: Keys = [[["Enter", "Space"], "Press it"]];
const follow: Keys = [[["Enter"], "Follow the link"]];
const pressOrFollow: Keys = [
  [["Enter"], "Press it, or follow it as a link"],
  [["Space"], "Press it, as a button"],
];
const tabKeys: Keys = [
  [["←", "→"], "Move to and show the next tab"],
  [["Home", "End"], "Jump to the first or last tab"],
  [["Tab"], "Go on to the panel"],
];
const treeKeys: Keys = [
  [["↑", "↓"], "Move between the shown items"],
  [["→"], "Open an item, or step into it"],
  [["←"], "Close an item, or go to its parent"],
  [["Home", "End"], "Jump to the first or last item"],
  [["A–Z"], "Jump to the next item starting with it"],
  [["Enter", "Space"], "Select the item"],
];
const modalKeys: Keys = [
  [["Escape"], "Close it and return to where you were"],
  [["Tab"], "Move between the parts inside"],
];

export const families: Record<string, Partial<Record<ComponentName, Entry>>> = {
  Actions: {
    Button: {
      says: "A pill button in four variants and three sizes, with optional icons; with href, a link.",
      keys: pressOrFollow,
    },
    IconButton: {
      says: "A round button with only an icon; its required label is what screen readers say.",
      keys: press,
    },
    Toolbar: {
      says: "Groups buttons into one tab stop, so a long row costs one press of Tab.",
      keys: [
        [["←", "→"], "Move between the items, wrapping at the ends"],
        [["Home", "End"], "Jump to the first or last item"],
      ],
    },
  },
  Fields: {
    TextField: {
      says: "A labelled text input that reads its description and error out with it.",
      reads: "input",
    },
    TextArea: {
      says: "The text field for more than one line; it can be dragged taller.",
      reads: "textarea",
    },
    SearchField: {
      says: "A search input with a glyph and a button that clears it.",
      keys: [[["Escape"], "Clear the text"]],
      reads: "input",
    },
    Select: {
      says: "The browser’s own select, with the same label, description and error as a text field.",
      keys: [
        [["Space"], "Open the list"],
        [["↑", "↓"], "Change the choice"],
      ],
      reads: "select",
    },
    DateField: {
      says: "A date input with optional buttons that fill in common dates.",
      keys: [
        [["↑", "↓"], "Change the day, month or year in focus"],
        [["Tab"], "Go on to the next part, then the common dates"],
      ],
      reads: "input",
    },
    Checkbox: {
      says: "A real checkbox with a drawn box and a mixed state for “some of them”.",
      keys: [[["Space"], "Tick or clear it"]],
    },
    Field: {
      says: "The label, description and error around a control of your own.",
      reads: "textarea",
    },
  },
  Navigation: {
    NavSection: { says: "A list of navigation rows, named by its quiet label." },
    NavItem: {
      says: "A navigation row with an icon and a count; the current one is raised.",
      keys: pressOrFollow,
    },
    IconRail: { says: "A dark pill of icon-only places, for the edge of an app." },
    IconRailItem: {
      says: "One place in the rail; its label shows as a tooltip on hover and focus.",
      keys: pressOrFollow,
    },
    TabNav: { says: "Page links that look like tabs and behave like links." },
    TabLink: { says: "One link in a TabNav; the current page is underlined.", keys: follow },
    Pagination: { says: "The row under a long list that holds its paging controls." },
    PaginationButton: {
      says: "Pages with a click, and keeps focus on the last page.",
      keys: press,
    },
    PaginationLink: {
      says: "Pages with your router’s link instead of a click handler.",
      keys: follow,
      reads: "a",
    },
    PaginationPageSize: {
      says: "Asks how many rows a page should hold.",
      keys: [[["↑", "↓"], "Change the choice"]],
    },
  },
  Choices: {
    SegmentedControl: { says: "A pill of two or more choices, one of them raised." },
    Segment: { says: "One choice; pressed when it is the current one.", keys: pressOrFollow },
    Tabs: { says: "Holds which tab is selected; its tabs and panels pair up by value." },
    TabList: { says: "The row of tabs, one tab stop for all of them.", keys: tabKeys },
    Tab: { says: "One tab; the arrow keys or a click select it.", keys: tabKeys },
    TabPanel: { says: "What a tab shows; hidden panels stay mounted and keep their state." },
  },
  Data: {
    StatCard: { says: "A card for one number, with a quiet label and an optional trend." },
    Badge: { says: "A small pill for a count or a status, plain or in a signal colour." },
    Avatar: { says: "A round picture that falls back to initials." },
    Kbd: { says: "One key of a keyboard, drawn as a small cap." },
    CodeBlock: { says: "Code under a label, with a button that copies it.", reads: "[role=group]" },
    ProgressBar: {
      says: "How far along something is, as one bar or one segment per step.",
      reads: "[role=progressbar]",
    },
    Tree: { says: "Nested items that open and close, in one tab stop.", keys: treeKeys },
    TreeItem: {
      says: "One row of a tree, with an icon, a count and items inside.",
      keys: treeKeys,
    },
  },
  Table: {
    Table: {
      says: "A real table in a pane that scrolls under its own header.",
      keys: [[["↑", "↓", "←", "→"], "Scroll it, when it is too big and holds nothing to focus"]],
    },
    TableCaption: { says: "Names the table for everyone; here only screen readers get it." },
    TableHeader: { says: "The group of header rows, which stays in view." },
    TableBody: { says: "The group of data rows." },
    TableFooter: { says: "The group of closing rows, such as a total." },
    TableRow: { says: "A row that lights on hover and is tinted while selected." },
    TableHead: { says: 'The header of a column, or of a row with scope="row".' },
    TableCell: { says: "One cell; aligned as numbers, its figures line up." },
    TableSortButton: {
      says: "The button in a sortable header; its arrow follows the column’s aria-sort.",
      keys: press,
    },
    TableRowCheckbox: {
      says: 'The checkbox of a row in a table with role="grid", which keeps the selection.',
      keys: [
        [["↑", "↓"], "Move to the same box in the next row"],
        [["Space"], "Tick or clear it"],
        [["Shift", "↓"], "From the row: select a range"],
      ],
    },
    TableSelectionBar: { says: "Announces how many rows are selected and holds what to do next." },
    TableState: { says: "One line for a table that is empty, loading or failed." },
    TableStateRow: { says: "The same line set across the table’s body." },
    TableSkeletonRows: { says: "Placeholder rows while the real ones load." },
  },
  Overlays: {
    Tooltip: {
      says: "A short description that opens on hover and on keyboard focus.",
      keys: [[["Escape"], "Close it"]],
    },
    Popover: {
      says: "A small panel opened by its trigger, with the page still usable around it.",
      keys: [
        [["Enter", "Space"], "Open it and move inside"],
        [["Escape"], "Close it and return to the trigger"],
      ],
    },
    Dialog: {
      says: "A modal on the browser’s own dialog; the page behind is inert.",
      keys: modalKeys,
    },
    Drawer: { says: "The same modal as a panel along one edge.", keys: modalKeys },
  },
  Feedback: {
    Alert: { says: "A notice in the page, announced when its text changes." },
    toast: {
      says: "Shows a short message in the corner that leaves after five seconds.",
      reads: "section > [role=status]",
    },
    ToastProvider: {
      says: "The corner where toasts appear; mount one per app.",
      reads: "section",
    },
    EmptyState: { says: "The quiet line for a list with nothing to show." },
    Spinner: { says: "A turning ring, one line high, that holds still with reduced motion." },
    Skeleton: { says: "A grey bar where text is about to appear." },
  },
  Surfaces: {
    Card: { says: "A plain or frosted pane whose radius and padding are two variables." },
    WindowFrame: { says: "A frosted window with a title bar, such as the one around this app." },
    WindowDots: { says: "The three window controls, as decoration or as working buttons." },
  },
};

const entries = new Map(Object.values(families).flatMap((family) => Object.entries(family))) as Map<
  string,
  Entry
>;

export function isComponent(name: string): name is ComponentName {
  return entries.has(name);
}

export function entryOf(name: ComponentName): Entry {
  return entries.get(name) ?? { says: "" };
}
