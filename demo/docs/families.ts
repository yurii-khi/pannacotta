export type Key = { keys: string[]; does: string };

export type Layout = "block" | "narrow" | "pair" | "row" | "rows" | "stack";

export type Family = {
  id: string;
  name: string;
  parts: string[];
  about: string;
  keys?: Key[];
  layout?: Layout;
  backdrop?: boolean;
  moves?: boolean;
  wide?: boolean;
};

export type Group = { name: string; families: Family[] };

const press: Key = { keys: ["Enter", "Space"], does: "Presses it" };

const follow: Key = { keys: ["Enter"], does: "Follows the link" };

export const groups: Group[] = [
  {
    name: "Actions",
    families: [
      {
        id: "Button",
        name: "Button",
        layout: "rows",
        parts: ["Button"],
        about:
          "A labelled action that keeps its width and its focus while it loads. With href, a link.",
        keys: [press],
        moves: true,
      },
      {
        id: "IconButton",
        name: "IconButton",
        parts: ["IconButton"],
        about: "A round button with an icon only; its label is what a screen reader says.",
        keys: [press],
      },
      {
        id: "SegmentedControl",
        name: "SegmentedControl",
        layout: "block",
        parts: ["SegmentedControl", "Segment"],
        about: "One choice out of a few, all in view. You keep which one is selected.",
        keys: [{ keys: ["Tab"], does: "Moves to the next segment" }, press],
      },
      {
        id: "Toolbar",
        name: "Toolbar",
        layout: "block",
        parts: ["Toolbar"],
        about: "Groups controls as one tab stop. A text field inside keeps its own.",
        keys: [
          { keys: ["←", "→"], does: "Moves between items and wraps" },
          { keys: ["↑", "↓"], does: "The same in a vertical toolbar" },
          { keys: ["Home", "End"], does: "Jumps to the first or last item" },
          { keys: ["Tab"], does: "Leaves; coming back returns to the last item" },
        ],
      },
    ],
  },
  {
    name: "Fields",
    families: [
      {
        id: "TextField",
        name: "TextField",
        layout: "pair",
        parts: ["TextField"],
        about: "A text input with its label, help and error tied together.",
      },
      {
        id: "TextArea",
        name: "TextArea",
        layout: "pair",
        parts: ["TextArea"],
        about: "The text field for more than one line; the reader can drag it taller.",
      },
      {
        id: "SearchField",
        name: "SearchField",
        layout: "narrow",
        parts: ["SearchField"],
        about: "A text field for searching, with a button that clears it.",
        keys: [{ keys: ["Esc"], does: "Clears the text" }],
      },
      {
        id: "Select",
        name: "Select",
        layout: "pair",
        parts: ["Select"],
        about: "The browser's own select, dressed like the other fields.",
        keys: [
          { keys: ["↑", "↓"], does: "Changes the choice or opens the list, as the system does" },
        ],
      },
      {
        id: "DateField",
        name: "DateField",
        layout: "narrow",
        parts: ["DateField"],
        about: "The browser's own date input, with optional buttons for likely dates.",
        keys: [{ keys: ["↑", "↓"], does: "Changes the day, month or year" }],
      },
      {
        id: "Checkbox",
        name: "Checkbox",
        layout: "stack",
        parts: ["Checkbox"],
        about: "A native checkbox with a drawn box and a mixed state for partial lists.",
        keys: [{ keys: ["Space"], does: "Checks or unchecks it" }],
      },
      {
        id: "Field",
        name: "Field",
        layout: "narrow",
        parts: ["Field"],
        about: "The label, help and error of the other fields, around a control of your own.",
      },
    ],
  },
  {
    name: "Navigation",
    families: [
      {
        id: "Nav",
        name: "NavItem",
        layout: "narrow",
        parts: ["NavItem", "NavSection"],
        about: "Rows for a sidebar, in named sections, as links or as buttons.",
        keys: [{ keys: ["Enter"], does: "Follows the link or presses the button" }],
      },
      {
        id: "IconRail",
        name: "IconRail",
        layout: "block",
        parts: ["IconRail", "IconRailItem"],
        about: "A dark strip of icons between apps or areas. Each name shows in a tooltip.",
        keys: [
          { keys: ["Tab"], does: "Moves to the next item and shows its name" },
          { keys: ["Esc"], does: "Hides the name" },
        ],
      },
      {
        id: "Tabs",
        name: "Tabs",
        layout: "block",
        parts: ["Tabs", "TabList", "Tab", "TabPanel"],
        about: "Switches between panels in place. Closed panels keep their state.",
        keys: [
          { keys: ["←", "→"], does: "Selects the next tab, skips disabled ones and wraps" },
          { keys: ["Home", "End"], does: "Selects the first or last tab" },
          { keys: ["Tab"], does: "Moves from the tab into its panel" },
        ],
      },
      {
        id: "TabNav",
        name: "TabNav",
        layout: "block",
        parts: ["TabNav", "TabLink"],
        about: "Looks like tabs, but each one is a link to a page.",
        keys: [follow],
      },
      {
        id: "Tree",
        name: "Tree",
        layout: "narrow",
        parts: ["Tree", "TreeItem"],
        about: "Nested items that open and close, with one of them selected.",
        keys: [
          { keys: ["↑", "↓"], does: "Moves between the items in view" },
          { keys: ["→"], does: "Opens the item, then moves into it" },
          { keys: ["←"], does: "Closes the item, then moves to its parent" },
          { keys: ["Enter", "Space"], does: "Selects the item" },
          { keys: ["Home", "End"], does: "Jumps to the first or last item" },
          { keys: ["A–Z"], does: "Jumps to the next item with that letter" },
        ],
      },
      {
        id: "Pagination",
        name: "Pagination",
        layout: "block",
        parts: ["Pagination", "PaginationButton", "PaginationLink", "PaginationPageSize"],
        about: "Moves through pages of a list. The last page never drops your focus.",
        keys: [{ keys: ["Enter", "Space"], does: "Presses Previous or Next" }],
      },
    ],
  },
  {
    name: "Surfaces",
    families: [
      {
        id: "Card",
        name: "Card",
        layout: "pair",
        parts: ["Card"],
        about: "A pane for related content, solid or frosted.",
        backdrop: true,
      },
      {
        id: "StatCard",
        name: "StatCard",
        layout: "pair",
        parts: ["StatCard"],
        about: "One large figure with its label and, if you like, its trend.",
        backdrop: true,
      },
      {
        id: "Window",
        name: "WindowFrame",
        layout: "block",
        parts: ["WindowFrame", "WindowDots"],
        about: "A frosted window with a title bar. Dots you leave out stay decoration.",
        keys: [{ keys: ["Enter", "Space"], does: "Presses the focused dot" }],
        backdrop: true,
      },
    ],
  },
  {
    name: "Data",
    families: [
      {
        id: "Table",
        name: "Table",
        layout: "block",
        parts: [
          "Table",
          "TableCaption",
          "TableHeader",
          "TableBody",
          "TableFooter",
          "TableRow",
          "TableHead",
          "TableCell",
          "TableSortButton",
        ],
        about: "Rows and columns in a pane that scrolls under a fixed header. Sorting is yours.",
        keys: [
          { keys: ["Enter", "Space"], does: "Sorts by the focused column" },
          { keys: ["Arrow keys"], does: "Scrolls a table that holds nothing to focus" },
        ],
        wide: true,
      },
      {
        id: "TableGrid",
        name: "Table as a grid",
        layout: "block",
        parts: ["TableRowCheckbox"],
        about: "A table to walk with the arrow keys and pick rows in. One tab stop for all of it.",
        keys: [
          { keys: ["↑", "↓"], does: "Moves between the rows" },
          { keys: ["→", "←"], does: "Goes into a row's controls and back" },
          { keys: ["Home", "End"], does: "Jumps to the first or last row" },
          { keys: ["Space"], does: "Selects the row or lets it go" },
          { keys: ["Shift ↑", "Shift ↓"], does: "Selects a range" },
          { keys: ["Ctrl A"], does: "Selects every row" },
          { keys: ["Esc"], does: "Clears the selection" },
        ],
        wide: true,
      },
      {
        id: "TableState",
        name: "TableState",
        layout: "block",
        parts: ["TableState", "TableStateRow", "TableSkeletonRows", "TableSelectionBar"],
        about: "What a table shows while it loads, is empty, fails or has a full page selected.",
        moves: true,
        wide: true,
      },
      {
        id: "Badge",
        name: "Badge",
        parts: ["Badge"],
        about: "A small pill for a count or a status. Its text says what its colour says.",
      },
      {
        id: "Avatar",
        name: "Avatar",
        parts: ["Avatar"],
        about: "A round picture, or initials until the picture is there.",
      },
      {
        id: "Kbd",
        name: "Kbd",
        parts: ["Kbd"],
        about: "One key of a keyboard. Put several side by side for a combination.",
      },
      {
        id: "CodeBlock",
        name: "CodeBlock",
        layout: "block",
        parts: ["CodeBlock"],
        about: "Code under a label, with a button to copy it if you like.",
      },
    ],
  },
  {
    name: "Feedback",
    families: [
      {
        id: "Alert",
        name: "Alert",
        layout: "stack",
        parts: ["Alert"],
        about: "A notice in the page, plain beside a form or as a band across the top.",
        keys: [{ keys: ["Enter", "Space"], does: "Presses its action or Dismiss" }],
      },
      {
        id: "Toast",
        name: "Toast",
        parts: ["toast", "ToastProvider"],
        about: "A short message in the corner. Mount one ToastProvider, then call toast().",
        keys: [
          { keys: ["Enter", "Space"], does: "Dismisses it or runs its action; focus moves on" },
        ],
      },
      {
        id: "EmptyState",
        name: "EmptyState",
        layout: "block",
        parts: ["EmptyState"],
        about: "A quiet line where a list has nothing to show, with a way out.",
      },
      {
        id: "ProgressBar",
        name: "ProgressBar",
        layout: "narrow",
        parts: ["ProgressBar"],
        about: "How much is done, as one bar or in steps.",
      },
      {
        id: "Skeleton",
        name: "Skeleton",
        layout: "narrow",
        parts: ["Skeleton"],
        about: "A placeholder in the shape of what is loading. Screen readers skip it.",
        moves: true,
      },
      {
        id: "Spinner",
        name: "Spinner",
        parts: ["Spinner"],
        about: "A turning ring for a short wait, as tall as the text beside it.",
        moves: true,
      },
    ],
  },
  {
    name: "Overlays",
    families: [
      {
        id: "Dialog",
        name: "Dialog",
        parts: ["Dialog"],
        about: "A question or a small task that has to be settled before going on.",
        keys: [
          { keys: ["Esc"], does: "Closes it and returns focus to where it was" },
          { keys: ["Tab"], does: "Moves inside it; the page behind is out of reach" },
        ],
      },
      {
        id: "Drawer",
        name: "Drawer",
        parts: ["Drawer"],
        about: "A dialog along one edge, for a menu or details on a small screen.",
        keys: [{ keys: ["Esc"], does: "Closes it and returns focus to where it was" }],
      },
      {
        id: "Popover",
        name: "Popover",
        parts: ["Popover"],
        about: "A small panel beside its button. The page around it stays usable.",
        keys: [
          { keys: ["Enter", "Space"], does: "Opens or closes it" },
          { keys: ["Esc"], does: "Closes it and returns focus to its button" },
        ],
      },
      {
        id: "Tooltip",
        name: "Tooltip",
        parts: ["Tooltip"],
        about: "A few words about a control, on hover and on keyboard focus.",
        keys: [
          { keys: ["Tab"], does: "Shows it when its control takes focus" },
          { keys: ["Esc"], does: "Hides it" },
        ],
      },
    ],
  },
];

export const families = groups.flatMap((group) => group.families);
