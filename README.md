# pannacotta

Calm, warm-grey React components with frosted-glass surfaces, built on Tailwind CSS v4.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/dashboard-dark.webp" />
  <img
    alt="Dashboard composed from pannacotta components: window frame, icon rail, navigation, tree, tabs, toolbar, stat cards and table"
    src="assets/dashboard-light.webp"
  />
</picture>

## Install

Install a tagged release tarball from GitHub:

```sh
npm install https://github.com/yurii-khi/pannacotta/releases/download/v0.2.0/pannacotta-0.2.0.tgz
```

npm 12 refuses tarball URLs by default: add `--allow-remote=root` to the command, and `allow-remote=root` to your
`.npmrc` for later installs.

Requires React 19 and Tailwind CSS v4. Tailwind setups with a `prefix()` are not supported.

## Use

Import the tokens after Tailwind in your stylesheet, and point Tailwind at the package so it generates the classes its
components use (the path is relative to that stylesheet):

```css
@import "tailwindcss";
@import "pannacotta/tokens.css";
@source "../node_modules/pannacotta/dist";
```

Then render a component:

```tsx
import { Button } from "pannacotta";

<Button variant="primary">Save</Button>;
```

## Components

Early work in progress; more components come next. Every component is a named export of `pannacotta`.

- **Buttons, fields and controls**: Button, IconButton, Checkbox, TextField, TextArea, Field, SearchField, Select,
  DateField, SegmentedControl, Toolbar
- **Navigation**: Tabs, TabNav, NavSection, NavItem, IconRail, Tree
- **Table and pagination**: Table (plain and `role="grid"`), Pagination
- **Overlays and feedback**: Tooltip, Popover, Dialog, Drawer, Toast, Alert, EmptyState, Spinner, Skeleton, ProgressBar
- **Cards, code and chrome**: Card, StatCard, Badge, Avatar, Kbd, CodeBlock, WindowDots, WindowFrame

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/feedback-dark.webp" />
  <img
    alt="Alert, empty state, spinner, skeleton, progress bars and avatar components"
    src="assets/feedback-light.webp"
  />
</picture>

<details>
<summary>Shared behaviour, styling and high contrast</summary>

Every component passes its `ref` and any other props, `data-*` attributes and event handlers included, to its
interactive element. The build is marked `"use client"`, so the components render from React Server Components;
`toast()` is client-only. No component hard-codes user-facing text without a prop to replace it.

Tooltip and Popover render on the frosted `pc-glass` surface in a portal, positioned with Floating UI, and take the
nearest `.dark` or `.pc-light`, the nearest `data-pc-theme` and the reading direction from around their trigger. Their
`ref` and other props go to the trigger: handlers, refs and `aria-describedby` compose with the trigger's own, and for
other attributes the trigger's own value wins. The two nest either way; `panelClassName` styles the floating panel.

Under forced colours, as in Windows high contrast, buttons, keys, code blocks, cards, Alert bands, Toolbar surfaces, the
IconRail's pill, tone discs, window dots and glass panels keep a one-pixel edge in the system colours, glass turns
opaque, and a selected NavItem, IconRailItem, Segment, TreeItem or TableRow takes `Highlight` and `HighlightText`, with
a Badge, Avatar or ProgressBar inside it following the system colours again. The selected Tab or TabLink has a thicker
underline in `Highlight`, and an invalid field a thicker start edge. A button window dot always shows its glyph.

Apart from Tooltip and Popover, which pass `className` to their trigger, every component appends your `className` after
its own classes on its element and merges nothing, so it composes with plain `clsx`. Default sizes, padding, margins,
gaps, radii and text sizes sit in `pc-*` utilities from `tokens.css`, such as `pc-badge`, so your own classes for those
win on the element that takes your `className`; for a Card or StatCard, set its variables instead. For other conflicts,
such as colours, the winner is decided by CSS order, not by the order in the attribute: use the props, or force a class
with Tailwind's `!` suffix.

</details>

<details>
<summary>Buttons, fields and controls</summary>

```tsx
<Button variant="primary" iconEnd={<ArrowRight />}>Continue</Button>
<Button href="/pricing">See the prices</Button>
<TextField label="Email" description="We never share it." error={emailError} required />
<TextArea label="Note" rows={3} />
<Toolbar aria-label="Table">
  <IconButton label="Add" icon={<Plus />} />
  <SearchField aria-label="Search rows" />
  <Button>Export</Button>
</Toolbar>
```

- **Button**: variants `primary`, `secondary` (default), `ghost`, `danger`; sizes `sm`, `md` (default), `lg`; a pill
  shape. `iconStart` and `iconEnd` take any icon. `loading` shows a spinner in the icon's place (or over a text-only
  label), so the width never jumps, and keeps the button focusable while it blocks its click. `aria-disabled` gives the
  disabled look and keeps focus, but your `onClick` still runs, so ignore it there; a link with it goes nowhere and
  ignores clicks. With `href` it is a link with the same look, and its ref and props go to the `<a>`; for a router's
  link, pass `render` instead, as on NavItem; inside a Tooltip it also gets a ref and handlers for its `<a>`. A link
  takes neither `disabled` nor `loading`.
- **IconButton**: a round, icon-only button whose `label` is required and becomes its accessible name. Same variants and
  sizes; `ghost` by default.
- **Checkbox**: a native checkbox with a drawn box; its children are the label, or it needs an `aria-label` or
  `aria-labelledby`. `indeterminate` shows the mixed state and is controlled: pair it with `onChange`. `aria-invalid`
  turns the box to the danger colour.
- **TextField**: a labelled text input; `label` names it, or it needs an `aria-label` or `aria-labelledby`.
  `description` and `error` join its accessible description, and `error` also marks it invalid. `required` adds a marker
  that stays out of the name. `start` and `end` sit inside the field, before and after the input; pressing the field
  outside its controls focuses the input. Its `className` styles the input; size the field through its container.
- **TextArea**: a `<textarea>` with the TextField's label, `description`, `error` and well; its ref and props go to the
  textarea. `rows` sets its height, and the user can drag it taller. To let it grow with its text, use
  `field-sizing-content` and a `max-h-*`, with a `min-h-*` in place of `rows`.
- **Field**: the label, description and error around one control of your own. Its `children` is a function that receives
  the `id`, `aria-describedby` and `aria-invalid` to spread onto the control, and a second argument whose `invalid` tells
  you to show the invalid look; `required` reaches the control too. TextField, TextArea and Select are built on it, and
  they dim while disabled; a control of your own styles its disabled look itself.
- **SearchField**: a TextField with `type="search"`, a search glyph in `start` (replaceable) and a clear button labelled
  by `clearLabel` ("Clear"). The button shows while there is text to clear and stays out of the tab order; Escape clears
  the text too, and reaches an enclosing Popover only when there is no editable text to clear.
- **Select**: a native `<select>` with the TextField's label, `description`, `error` and well, and a drawn chevron; its
  options are your `<option>` children, and its ref and props go to the select. It picks one value: `multiple` and
  `size` are left out. Size it through its container, so the chevron stays at its end.
- **DateField**: a TextField with `type="date"`. `presets`, each a `label` and a `YYYY-MM-DD` `value` plus Button props,
  show as buttons under an editable field in a group named by `presetsLabel`; pressing one fills in its date and fires
  the input's `onChange`, so it works controlled or not. A preset's own `onClick` runs first and can prevent the fill.
- **Numbers**: use a TextField with `type="number"` (and `inputMode`, `min`, `step` as you need);
  `className="text-end tabular-nums"` lines figures up. Fields follow the theme's colour scheme, so native date and
  number parts stay readable in the dark theme.
- **SegmentedControl**: a pill of choices in a `role="group"` named by `aria-label` or `aria-labelledby`. Each
  **Segment** is a button, or a link with `href` or through `render` (as on NavItem). `selected` sets `aria-pressed` on
  a button (`"false"` on the rest) and `aria-current="page"` on a link, and the raised look follows; you keep which one
  is selected. Each segment is its own tab stop. It wraps where its container is too narrow for one line; in a flex row
  beside something else, give the row `flex-wrap`. Link segments that differ only in search params meet the same router
  matching as TabNav: tune the router's rule until it marks only the current one.
- **Toolbar**: groups buttons as one tab stop, named by `aria-label` or `aria-labelledby`. `surface` sets it in a raised
  pill tray (`pc-toolbar`). The arrow keys move between items (left and right, following the reading direction, or up
  and down when `orientation="vertical"`), wrapping and skipping disabled items and hidden ones; Home and End jump to the
  ends, and tabbing back in returns to the last item used. Tooltip and Popover triggers work as items. Text, number,
  date and similar inputs, selects, text areas and editable content keep their own tab stop and keys, as do TextField,
  SearchField and a TabList with everything inside them.

</details>

<details>
<summary>Navigation</summary>

```tsx
<Tabs defaultValue="overview">
  <TabList aria-label="Account">
    <Tab value="overview">Overview</Tab>
    <Tab value="activity">Activity</Tab>
  </TabList>
  <TabPanel value="overview">…</TabPanel>
  <TabPanel value="activity">…</TabPanel>
</Tabs>

<IconRail aria-label="Apps">
  <IconRailItem href="/" label="Home" icon={<House />} selected />
</IconRail>

<nav aria-label="Sections">
  <NavSection label="Mail">
    <NavItem href="/inbox" icon={<Inbox />} count={12} selected>Inbox</NavItem>
  </NavSection>
</nav>

<Tree aria-label="Files" defaultExpanded={["docs"]}>
  <TreeItem value="docs" label="Documents" count={2}>
    <TreeItem value="q1" label="Q1 summary" />
  </TreeItem>
</Tree>
```

- **Tabs**: `Tabs` holds the selection (`defaultValue`, or `value` with `onValueChange`); `TabList` needs an
  `aria-label` or `aria-labelledby`; each `Tab` and `TabPanel` pairs by `value`. The selected tab is the list's one tab
  stop (the first enabled tab when none is usable); the left and right arrows move between tabs, following the reading
  direction, wrapping and skipping disabled tabs and hidden ones; Home and End jump to the ends. A tab is selected as
  the arrows reach it, or with `activation="manual"` on Enter or Space. Inactive panels stay mounted but `hidden`, so
  their state survives; each panel is focusable.
- **TabNav**: page links that look like tabs, in a `<nav>` named by `aria-label` or `aria-labelledby`. Each **TabLink**
  is a link with `href` or through `render` (as on NavItem); `selected` sets `aria-current="page"`, and the underline
  follows that attribute, as on NavItem. They are ordinary links: no tab roles, no arrow keys, one tab stop each. When
  the tabs are router links to one route that differ only in search params, a router that marks its active link
  `aria-current="page"` itself does so for every tab its matching rule accepts, whatever `selected` says; tune that rule
  (in TanStack Router, the link's `activeOptions`) until it accepts only the current tab.
- **NavItem**: a navigation row with an optional `icon` and `count`, shown as a Badge whenever given, `0` included. It
  is a link with `href`, a button otherwise, and renders its own list item. `selected` sets `aria-current="page"`, and
  the raised look follows that attribute. For a router's link, pass `render` instead of `href`: it receives the
  `className`, `children` and `aria-current` to spread onto your link. A router that marks its active link
  `aria-current="page"` itself gets the raised look too, so the look and the attribute never disagree.
- **NavSection**: a list of NavItems in a group named by its quiet `label`. Wrap sections in your own named `<nav>`.
- **IconRail**: a named `<nav>` holding a dark pill of icon-only items in a frosted tray; its inside is always in the
  dark theme, so `dark:` classes apply there; a theme file can let its colours follow the page, and `dark:` classes
  apply even then, so colour what you put in it with `pc-` colours. Each **IconRailItem** is a link or button named by
  `label`, which its tooltip repeats on hover or focus without describing it again; `selected` and `render` work as on
  NavItem, with the `aria-label` in what `render` receives. The tooltip attaches its ref and handlers to your link, so a
  link component must pass them on to its `<a>`, as router links do.
- **Tree**: a tree view named by `aria-label` or `aria-labelledby`. Selection is `defaultSelected`, or `selected` with
  `onSelectedChange`, and expansion `defaultExpanded`, or `expanded` with `onExpandedChange` (the values of the open
  items). Each **TreeItem** has a `value`, a `label`, an optional `icon` and `count`, and child TreeItems; it is named
  by its label and count. The tree is one tab stop, on the last focused item, else the selected one, else the first; a
  hidden one passes the stop, and focus, to its nearest shown ancestor, and a removed one to the next item of its
  branch, else the one before. Up and down move between the shown items, right opens an item or moves into it, left
  closes it or moves to its parent (swapped in right-to-left text), Home and End jump to the ends, and a typed letter
  jumps to the next item starting with it. Enter, Space or a click on the row selects; focus alone does not, and a click
  on the chevron only opens or closes. Closed children stay mounted but `hidden`.

</details>

<details>
<summary>Table and pagination</summary>

- **Table**: a `<table>` in a pane that scrolls both ways, so the header stays put while the rows scroll under it. Its
  ref and props go to the `<table>`; a **TableCaption** names it. Bound the pane's height with `--pc-table-max-height`
  (`none`) on the Table's parent or above, or pass `fill` to take a parent's height, as in a window that fills the
  screen. `density="compact"` tightens the rows, whose vertical padding is `--pc-table-cell-py` (0.625rem, compact
  0.25rem; a class on the Table overrides both); the header keeps `--pc-table-head-py` (0.625rem) in both densities, and
  `striped` shades every other body row. **TableHeader**, **TableBody** and **TableFooter** are its row groups and
  **TableRow** its rows: a body row lights on hover, and `selected` gives a row a tint of the primary colour and
  `aria-selected`, which screen readers hear only with `role="grid"` on the Table, so in a plain table let a Checkbox in
  the row say it; a row with `tabIndex` shows a focus ring inside its edge. **TableHead** is a sticky column header
  (`scope="col"`), or with `scope="row"` a row header that looks like a cell and follows its row's colour, and
  **TableCell** a cell; both take `align` (`start`, `center`, `end`, or `number`, which lines figures up on their last
  digit, on the right in right-to-left text too). `sticky="end"` on a column's TableHead and TableCells pins it to the
  inline end (the right, or the left in right-to-left text), on a surface that follows the row's hover, stripe and
  selection, so a trailing actions column stays in view while the rest scrolls under it. While the pane scrolls and
  holds nothing else to focus, the table is a tab stop, so the arrow keys can scroll it. The parts carry no data logic,
  so they render plain arrays and the output of a headless table library alike.
- **Table as a grid**: with `role="grid"` on the Table and a unique `value` on each TableRow, the table is one tab stop
  and the arrow keys move in it. Up and down step through the rows and the header's controls, left and right go from a
  row into its links, buttons and checkboxes and back (swapped in right-to-left text), Home and End jump to the ends
  (inside a row to its own, unless Ctrl or Command is held), and Page Up and Page Down move ten rows. The stop stays
  with its row through sorting, filtering and paging; when the row goes, the stop and the focus pass to its neighbour.
  Text fields and selects in a row keep their own tab stop and keys. Your `onKeyDown`, `onMouseDown` and `onClick` run
  first, and `preventDefault()` in them keeps a key or click for yourself: Page Up and Page Down to turn pages, or Enter
  to open a row, where `event.target === event.currentTarget` on the TableRow tells it from Enter on a button inside. A
  row is read out by its cells; give it `aria-labelledby` where that is too long. To send focus back to the grid, for
  example after a Dialog of yours has deleted a row, focus the table's `[tabindex="0"]`. After turning a page, scroll
  the pane to its top yourself.

  ```tsx
  const [selected, setSelected] = useState<string[]>([]);

  <Table role="grid" aria-label="Orders" selected={selected} onSelectedChange={setSelected}>
    <TableBody>
      {orders.map((order) => (
        <TableRow key={order.id} value={order.id} aria-labelledby={`client-${order.id}`}>
          <TableCell>
            <TableRowCheckbox aria-label={`Select ${order.id}`} />
          </TableCell>
          <TableCell id={`client-${order.id}`}>{order.client}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>;
  ```

  `selected` lists the values of the selected rows, those on other pages included, and turns selection on; take a value
  out when you delete its row. The arrows only move; Space, a **TableRowCheckbox** or a Ctrl or Command click toggles a
  row, Shift with the arrows, Space or a click extends a range and keeps what was selected, Ctrl or Command and A adds
  every row shown, and Escape clears. A row you untick stays out of every range until you tick it itself, select all or
  clear, and a range from it unticks. A row with `aria-disabled`, or with a `disabled` TableRowCheckbox, is reached by
  the arrows but selected by nothing. With `selectionFollowsFocus`, as in a file list without checkboxes, a click or an
  arrow key selects that row alone, Ctrl or Command with an arrow moves without selecting, and Escape is left to you.
  Only rows whose selection changes render again, so in a table of thousands wrap the rows in `memo`.

- **TableSortButton**: the button inside a sortable column's TableHead. Set `aria-sort` (`ascending` or `descending`) on
  the TableHead and the button shows the matching arrow, before the label when the column is aligned to its end or as
  numbers; it handles no state, so two-state or three-state sorting is your `onClick`. The column keeps its label as its
  name; put a hint for the next step, such as "Sort ascending", in `aria-description`.
- **Selection column**: a Checkbox in a TableHead and one in each row's first TableCell, each with its own `aria-label`;
  the header one takes `indeterminate` while only some rows are checked. Pass `selected` to the rows it checks, or in a
  grid use a TableRowCheckbox, which follows the Table's `selected`. A checkbox or sort button in a cell adds no height
  to the row.
- **TableSelectionBar**: a bar beside the Table for the "select all" step: once a page is fully selected, put its
  message inside, a `status` region, and a "Select all" or "Clear selection" Button in `actions`. Keep it mounted so the
  change is announced; it collapses while both are empty, so give `actions` the same condition as the message, and move
  focus out of it, for example to the header checkbox, before clearing it.
- **TableState**: one line saying what the table holds: a `status` for an empty or loading table, an `alert` with
  `error`; keep it mounted and change its text so the change is announced. Put it beside the Table, or across the body
  in a **TableStateRow** (`colSpan`, the visible column count). **TableSkeletonRows** draws `rows` × `columns`
  placeholder rows, hidden from assistive tech, that pulse only when reduced motion is off; set `aria-busy` on the Table
  while they show. None of these rows light on hover.
- **Column visibility**: a Popover with a Checkbox per hideable column, its `checked` and `onChange` wired to the
  table's visibility state.
- **Pagination**: a `<nav>` named by `aria-label` or `aria-labelledby` that lays out the pager in a row; the "rows x–y
  of z" text is yours. **PaginationButton** pages with a button (`onClick`); `disabled` sets `aria-disabled` and blocks
  clicks but keeps focus, so pressing it to the last page does not drop focus. **PaginationLink** pages with your
  router's link: `render` receives the pager's `className` and `children` to put on it, and, when `disabled`,
  `aria-disabled` and a click blocker: spread it all onto your link, which keeps its `href` and its focus.
  **PaginationPageSize** is a labelled native `<select>` (`label`, then the `<option>`s, "all" included); its ref and
  props go to the select.

</details>

<details>
<summary>Overlays and feedback</summary>

```tsx
<Tooltip content="Close the panel">
  <IconButton label="Close" icon={<X />} />
</Tooltip>

<Popover label="Filters" trigger={<Button>Filter</Button>}>
  <Checkbox defaultChecked>Only mine</Checkbox>
</Popover>

<ToastProvider>{app}</ToastProvider>
toast({ title: "Draft saved", severity: "success" });
```

- **Tooltip**: wraps one focusable element and describes it. It opens on hover after `delay` (400 ms) and on keyboard
  focus, and closes on Escape, on blur, or when the pointer leaves (unless keyboard focus opened it); the pointer can
  move onto it. Its trigger must not be `disabled`; use `aria-disabled` instead. `describes={false}` keeps it out of
  the trigger's description, for a tooltip that only repeats the trigger's name.
- **Popover**: a non-modal dialog opened by its `trigger`; `label` or `aria-labelledby` names it. Focus moves into it on
  open and back to the trigger on Escape; a click outside closes it. It works uncontrolled (`defaultOpen`) or controlled
  (`open`, `onOpenChange`).
- **Toast**: `toast({ title, description, severity, duration, action, dismissProps })` shows one and returns its id;
  `toast.dismiss(id)` closes it, `toast.dismiss()` closes all. `action` takes Button props plus a `label`, and
  `dismissProps` go to the Dismiss button. Mount one `ToastProvider`; it lists toasts in the bottom end corner (the
  right, or the left in right-to-left text), in a region named by `label` ("Notifications"), in the theme where it is
  mounted, and renders no toasts on the server. `dismissLabel` ("Dismiss") names each Dismiss button, and
  `severityLabels`, such as `{ danger: "Error" }`, says a toast's severity to screen readers, which otherwise only its
  disc shows. `danger` toasts go to an `alert` live region and the rest to a `status` one, so the two groups stack
  apart. Each closes after `duration` (5 s; `Infinity` keeps it), paused while the pointer or focus is on the toasts,
  and enters with a short animation that reduced motion turns off. Closing one from the keyboard moves focus to the next
  toast, or back to where it was before the toasts; closing one with the mouse gives it straight back. While a Dialog or
  Drawer is open the region moves into the topmost one, so toasts stay visible and usable, and take its theme; a
  transform or filter on that Dialog or Drawer keeps them inside its box.
- **Dialog**: a modal on the native `<dialog>`, shown while `open` is true; `title` names it from a heading, or it needs
  an `aria-label` or `aria-labelledby`, and `description` describes it. `footer` holds your buttons at the end of a strip
  that stays in view while the content scrolls; a submit button there names its form with `form`. It moves focus inside
  on opening (past the close button, to the first field if one is in view), keeps the rest of the page inert behind a
  dimmed backdrop, and returns focus to where it was on closing. Escape, a click on the backdrop (from Chrome 134,
  Firefox 141 and Safari 27.3; in Firefox and in Chrome before 154 a tap on the backdrop also reaches what lies under it)
  and the close button (shown when you pass its `closeLabel`) close it and call `onOpenChange(false)`; set `open` to
  false in return, since it closes either way. Setting `open` to false closes it without the call. Closing it closes any
  dialog open inside it. Its ref and other props go to the `<dialog>`. While its content scrolls and holds nothing to
  focus, it is a tab stop itself. Tooltips and Popovers inside it render inside the dialog, so they stay usable, and
  Escape closes an open one before the dialog. The toasts move into it while it is open.
- **Drawer**: the same modal as a full-height panel at the `start` (default) or `end` edge, for a menu or sidebar on a
  small screen. It takes the same props, without `description`, and needs a `closeLabel`, so its close button is there
  wherever the backdrop does not close it.
- **Alert**: an inline notice: a disc in its `tone` (`info`, the default, `success`, `warning` or `danger`) beside its
  message in the body colour. `toneLabel`, such as "Error", says the tone to screen readers, which otherwise only the
  disc shows. A `danger` alert is an `alert` live region and the rest are `status` ones; pass `role` to choose another,
  or `role={undefined}` for a notice that is on the page from the start. Keep a live alert mounted and change its text,
  so the change is announced. `band` sets it on a tinted, rimmed surface for page-wide notices; `action` holds your
  Button, and `dismiss` takes IconButton props with a `label` for a close button, whose `onClick` removes the alert.
  While it has no message, the alert paints nothing.
- **EmptyState**: the centred, quiet line for a page or list with nothing to show, with an optional `icon` above it and
  your `action` below. It has no role; where results empty out as the user filters, keep a `role="status"` element
  mounted and render the empty state inside it, so the change is announced.
- **Spinner**: a turning ring in the text colour, one line high; size it with `className`. With `label` it is an image
  named by it; without one it is hidden from assistive tech, for a spinner beside words of its own. It holds still when
  the user asks for reduced motion. A spinner that appears is not announced: mark the loading region `aria-busy`, or keep
  a `role="status"` element mounted and render it inside.
- **Skeleton**: a placeholder bar, one line high and hidden from assistive tech; give it a width, or a height for a
  block, through `className`, and stack several for a paragraph. It pulses only when motion is welcome and shows in
  `GrayText` under forced colours. Mark the region it stands in for `aria-busy`.
- **ProgressBar**: a `role="progressbar"` bar from 0 to `max` (100 by default); `value` is kept within that range, and a
  `max` that is not a finite positive number counts as 100. `label` names it from above, or it needs an `aria-label` or
  `aria-labelledby`; pass `aria-valuetext` when the number alone does not say it ("3 of 5 photos"). `segmented` draws
  one segment per step of `max`, each filled once `value` reaches its end. Its ref, `id` and props go to the bar.

</details>

<details>
<summary>Cards, code and chrome</summary>

```tsx
<StatCard label="Visitors" value="18.4k" trend="+12%" tone="success" />

<CodeBlock label="Install" copy={{ label: "Copy", copied: "Copied", failed: "Not copied" }}>
  npm install react@19 tailwindcss@4
</CodeBlock>
```

- **Card**: a pane surface, or frosted with `glass`. Its radius and padding are `--pc-card-radius` and
  `--pc-card-padding` (`rounded-pc-xl` and 1rem); set them with a class such as `[--pc-card-padding:1.5rem]`. Give
  content inside it the `pc-nested` utility for the concentric radius, the card's radius minus its padding.
- **StatCard**: a Card that shows a quiet `label`, a large light `value`, an optional `trend` Badge in a signal `tone`
  (`info`, `success`, `warning`, `danger`; put the sign or direction in the text, as colour alone does not carry it)
  aligned opposite the label so rows stay even, and an optional `footer`, such as a link. A `value` too wide for the
  card shrinks, down to the title size, before it breaks. It is a group named by its label.
- **Badge**: a pill for counts or short labels; muted by default, or lit in a signal `tone` (`info`, `success`,
  `warning`, `danger`) for statuses and trends.
- **Avatar**: a round picture from `src` over your `initials`, which show while it loads and if it fails. With `label`
  it is an image named by it; without one it is hidden from assistive tech, for an avatar beside its name. Size it with
  `className`; set a larger text size with it.
- **Kbd**: one keyboard key, drawn as a small raised cap; put several side by side for a combination.
- **CodeBlock**: code in a recess under its `label`, which names it; where several blocks share a label such as "Code",
  add an `aria-label` that tells them apart. Its children are the code, as plain text or as your highlighter's elements.
  `copy` adds a button that copies their text: `label` is its text, `copied` is said in a `status` region once it
  worked, and `failed` when the browser refuses. The code reads left to right in right-to-left text too, and is a tab
  stop while it scrolls, so the arrow keys can scroll it. Its ref, `className` and other props go to the block:
  `max-h-80` bounds its height, `whitespace-pre-wrap wrap-anywhere` wraps long lines.
- **WindowDots**: the three round window controls, close, minimise and zoom, in the danger, warning and success fills
  with a gloss that follows the light. `close`, `minimize` and `zoom` each take a `label`, which names the button, and
  any other button props such as `onClick`; a dot you don't pass stays a decorative circle hidden from assistive tech,
  so with none the row is decoration. The glyphs show while the pointer is over the row or a dot has focus, and always
  on touch screens. Each dot is 14px on a 24px pitch, and a button dot has a 24px hit area.
- **WindowFrame**: a frosted window: a title bar with `controls` (such as WindowDots) at the start, the `title` in the
  middle and `actions` at the end, over its children. It is a `<section>` named by its title, or by your `aria-label` or
  `aria-labelledby`; the title is not a heading, so pass one, such as `<h1>`, when the frame heads a page. A long title
  ends in an ellipsis. Its radius is `--pc-card-radius`, as for Card.

</details>

<details>
<summary>Pill geometry</summary>

Both buttons share the `pc-button` utility from `tokens.css`, set by `--pc-py` (0.5em) and `--pc-px` (1em); a size only
changes the font size and line height, and everything else follows:

- the height is `1lh + 2 × py`, and the pill radius is half of it;
- an icon is `1lh` square, and an icon at an end sits `py` from the edge, centred in the rounded end;
- text at an end gets the curve's average inset, `r² × (1 − π/4) / (half the height)`, as extra space, so its average
  distance to the curved edge equals `px` (with `r` capped at half the height, as the browser draws it);
- the gap is `max(py, px − (1lh − 1cap) / 2)`.

The same rules cover icon-start, icon-end, text-only and icon-only buttons; the last becomes a circle. To change the
geometry, set the variables on the button, e.g. `className="[--pc-px:1.5em]"` or `[--pc-r:0.5rem]`; plain `px-*`,
`rounded-*` or `h-*` classes change the box without the rules that depend on it.

Browsers without CSS typed arithmetic (before Chrome 140, Safari 26 and Firefox 158) use the pill-only form
`(1 − π/4) × r` for the text's extra space, and browsers without the `cap` unit assume a cap height of 0.7em.

</details>

## Tokens

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/surfaces-dark.webp" />
  <img
    alt="Warm neutral scale, canvas, surface, inset, raised and frosted glass surfaces, and signal colours"
    src="assets/surfaces-light.webp"
  />
</picture>

<details>
<summary>Token reference</summary>

The tokens are a Tailwind `@theme` block, so each one is both a CSS variable and a utility class; the same file also
carries the `pc-glass` and `pc-nested` utilities and the ones that hold the components' default shapes. Everything
except the neutral scale lives under a `pc-` prefix, so importing the tokens leaves your app's classes alone. The one
exception is `dark:`, which then follows the `.dark` class.

- **Neutral scale** `warm-50` … `warm-950`: one warm grey that carries the interface.
- **Surfaces** `pc-canvas`, `pc-surface`, `pc-inset`, `pc-raised`, and `pc-glass` (translucent).
- **Scrim** `pc-scrim`, the translucent backdrop of Dialog and Drawer, the same in both themes.
- **Lines** `pc-line`, and `pc-fg-tint-line` for the hairlines inside a component.
- **States** `pc-raised-picked`, the fill of a selected item (`pc-raised` unless a theme sets it), and `pc-fg-tint`, the
  tint of tracks and skeletons. These two and `pc-fg-tint-line` are for classes only, not for `var()`.
- **Text** `pc-fg` and `pc-fg-muted`, at WCAG AA contrast on every surface and on glass over any of them or over a
  signal colour.
- **Signals** `pc-primary`, `pc-success`, `pc-warning`, `pc-danger`, `pc-info`, each with a `pc-on-*` text colour.
- **Radius** `rounded-pc-sm`, `-md`, `-lg`, `-xl`, `-pill`; **shadow** `shadow-pc-raised`, `shadow-pc-glass`,
  `shadow-pc-filled` for signal-coloured fills, `shadow-pc-lip` for a surface that keeps its own border,
  `shadow-pc-well` for a recessed field, and `shadow-pc-pane` for a large panel; **blur** `blur-pc-glass`.
- **Type** `text-pc-label`, `text-pc-body`, `text-pc-title`, `text-pc-display`.
- **Motion** `animate-pc-enter`.

Light falls from the top, slightly right of vertical. Every shadow but `shadow-pc-well` carries a 1px inner rim, brighter
along the top edge and faintly along the right (`shadow-pc-lip` keeps only that lip), and drops down-left;
`shadow-pc-well` shades a recess's inner top edge instead. `--pc-light-x` (the horizontal lean, 0.41 by default) sets
the angle. The `pc-glass` utility adds the backdrop blur and shadow, and falls back to an opaque surface under
`prefers-reduced-transparency` or where `backdrop-filter` is unsupported.

Dark mode follows a `.dark` class on any ancestor, usually `<html>`: the `pc-` colours except `pc-scrim`, and the
shadows, switch under it, the neutral scale stays fixed. A `.pc-light` class inside it switches back, except for your
own `dark:` classes, which still apply there. Setting `color-scheme` is left to your app.

</details>

<details>
<summary>Themes</summary>

Themes are on `main` and ship with the next release; the 0.2.0 tarball under [Install](#install) does not include them
yet.

A theme is a file of values. Import the ones you use after the tokens, and name one on any element, usually `<html>`:

```css
@import "tailwindcss";
@import "pannacotta/tokens.css";
@import "pannacotta/themes/ledger.css";
@source "../node_modules/pannacotta/dist";
```

```html
<html data-pc-theme="ledger" class="dark"></html>
```

- **ledger**: flat ink on paper. Square, dense, no glass, no shadow; hairlines draw every edge and a marker yellow shows
  what is selected.
- **sorbet**: saturated violet glass, round and roomy, lit from the left.
- **default**: the library's own look as a theme file, for a part of a page that sits inside another theme.

Each theme has a light and a dark mode, chosen by the nearest `.pc-light` or `.dark`. Themes and modes nest either way
round.

To write your own, copy `themes/default.css`, rename its `data-pc-theme` and change the values:

- `--pc-<colour>-light` and `--pc-<colour>-dark` set each `pc-` colour, and also the light: `rim` (the lit edge),
  `rim-on-color` (the same on signal fills), `shadow`, and `edge` (the outline of raised surfaces, a faint `rim` when
  `initial`). An `initial` `picked`, `divider` or `faint` follows `raised` or `fg`.
- `--radius-pc-*` and `--text-pc-*` are the tokens themselves; `--pc-control-radius` is the buttons' radius, a pill when
  `initial`. `--pc-font` is the font family, and `--pc-overline-case` and `--pc-overline-tracking` shape the quiet
  labels of StatCard and NavSection.
- `--pc-density` scales the vertical padding of buttons, fields and navigation rows (keep small buttons at 24px or
  more), and `--pc-depth` the long shadows of panels and glass.
- `--pc-rail-page: initial` with an empty `--pc-rail-dark` lets the IconRail follow the page; the other way round it
  stays dark. `--pc-rail-tray` is the padding of its tray.

What a theme leaves out keeps the default, or the outer theme's value when it sits inside one; popovers and tooltips take
only the nearest theme with them, so make one for use inside another part a full copy. Toasts look like the place where
their ToastProvider is mounted, or like the Dialog they move into, whatever part raised them. Check its contrast: text
needs 4.5:1 on every surface and on glass over any of them. Errors and other red text keep theirs on glass only while a
surface lies behind it, not a strong colour, in the default look too. To change one value of a shipped theme, set it
under the same selector in your own CSS, after the import:

```css
[data-pc-theme="ledger"] {
  --pc-picked-light: oklch(0.93 0.05 230);
}
```

A colour you change in your own `@theme` shows in the default look, and in the light mode of a theme that leaves it out,
but not under `default`, which repeats the library's own values.

These names are the library's: `--color-warm-*`, everything with `pc-` in it, the `data-pc-` attributes and the
`.pc-light` class. Setting `--color-pc-*` changes a colour everywhere. Setting your own `--color-warm-*` changes the
dark surfaces and text too, or is overwritten if it comes before the tokens. Leave `--color-pc-raised-picked`,
`--color-pc-fg-tint` and `--color-pc-fg-tint-line` out of your `@theme`, where they would freeze every theme and mode on
one value: give a theme its `picked`, `faint` and `divider` instead. If you reset Tailwind's palette with
`--color-*: initial`, do it before the tokens are imported, or theirs go with it.

</details>

---

<details>
<summary>Develop</summary>

```sh
npm install
npm run dev
```

`npm run dev` serves the demo pages, which take `?theme=ledger` or `?theme=sorbet`, and `&dark`; `npm test`, `npm run
lint` and `npm run typecheck` check the code, and `npm run licenses` checks the licences of the runtime dependencies. After `npm run build`, `npm run typecheck:consumer`
checks that the published types work in a consumer with `strict` and `exactOptionalPropertyTypes`, under
`moduleResolution` `bundler` and `nodenext`.

</details>

<details>
<summary>Releasing</summary>

Run `npm run licenses`, then bump the version: `npm version X.Y.Z --no-git-tag-version` changes `package.json` and
`package-lock.json`, and the tarball line under [Install](#install) is changed by hand. Commit and push `main`, then
push a matching tag (`git tag vX.Y.Z && git push origin vX.Y.Z`). The release workflow runs the checks, builds and packs
the tarball, and creates the GitHub Release with `pannacotta-<version>.tgz` attached.

The workflow generates the release notes from GitHub alone. When users have something to change, replace them with notes
written by hand: `gh release edit vX.Y.Z --notes-file <file>`.

</details>

## Licence

[MIT](LICENSE)
