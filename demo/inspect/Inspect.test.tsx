import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as library from "pannacotta";
import { families } from "./catalogue";
import { Inspect } from "./Inspect";
import type { ComponentName } from "./catalogue";
import { codeOf, findPart, subjectOf } from "./marks";
import { Outline } from "./Outline";
import { readOut } from "./readOut";

afterEach(() => {
  act(() => library.toast.dismiss());
  history.replaceState(null, "", location.pathname);
  vi.unstubAllGlobals();
});

const pane = () => screen.getByRole("complementary", { name: "Inspector" });
const app = () => screen.getByRole("region", { name: "Repairs" });
const shown = () => within(pane()).getByRole("heading", { level: 2 }).textContent;
const code = () => within(pane()).getByRole("group", { name: /^Code: / }).textContent;

function fact(term: string) {
  const title = within(pane())
    .getAllByRole("term")
    .find((node) => node.textContent === term);
  return title?.nextElementSibling?.textContent;
}

async function openHash(name: string) {
  history.replaceState(null, "", `#${name}`);
  act(() => {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  await waitFor(() => expect(shown()).toBe(name));
}

it("starts on a part of the app, with one main and one h1", () => {
  render(<Inspect initialTheme="light" />);

  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(shown()).toBe("StatCard");
  expect(code()).toContain('label="Due now"');
  expect(fact("role")).toBe("group");
  expect(fact("name")).toBe("Due now");
});

it("shows the pressed part while the press still does its job", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);
  const box = within(app()).getByRole("checkbox", { name: "Select Road bike" });

  await user.click(box);

  expect(box).toBeChecked();
  expect(shown()).toBe("Checkbox");
  expect(location.hash).toBe("#Checkbox");
  expect(code()).toBe(
    [
      'import { Checkbox } from "pannacotta";',
      "",
      "<Checkbox",
      "  aria-label={`Select ${row.bike}`}",
      "  checked={chosen.includes(row.id)}",
      "  onChange={() => toggle(row.id)}",
      "/>",
    ].join("\n"),
  );
  await waitFor(() => expect(fact("checked")).toBe("true"));

  await user.click(box);
  await waitFor(() => expect(fact("checked")).toBe("false"));
});

it("tells two parts of the same kind apart", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(within(app()).getByRole("button", { name: "Mine" }));
  expect(code()).toContain("setOnlyMine(true)");
  expect(within(app()).queryByText("Cargo bike")).not.toBeInTheDocument();

  await user.click(within(app()).getByRole("button", { name: "Everyone" }));
  expect(code()).toContain("setOnlyMine(false)");
});

it("follows the keyboard, and F6 jumps to the panel and back", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  act(() => within(app()).getByRole("searchbox").focus());
  expect(shown()).toBe("StatCard");
  await user.tab();
  const segment = within(app()).getByRole("button", { name: "Everyone" });
  expect(segment).toHaveFocus();
  expect(shown()).toBe("Segment");

  await user.keyboard("{F6}");
  expect(within(pane()).getByRole("heading", { name: "Segment" })).toHaveFocus();
  await user.keyboard("{F6}");
  expect(segment).toHaveFocus();
});

it("steps out from a part to the one around it", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(within(app()).getByText("Brake bleed"));
  expect(shown()).toBe("TableCell");
  for (const name of ["TableRow", "TableBody", "Table", "WindowFrame"]) {
    await user.click(within(pane()).getByRole("button", { name }));
    expect(shown()).toBe(name);
  }
  expect(within(pane()).getByRole("heading", { name: "WindowFrame" })).toHaveFocus();
});

it("leaves the app alone while Inspect is off", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(screen.getByRole("checkbox", { name: "Inspect" }));
  await user.click(within(app()).getByRole("button", { name: /^Ready/ }));

  expect(within(app()).getAllByRole("row")).toHaveLength(3);
  expect(shown()).toBe("StatCard");
  expect(location.hash).toBe("");
});

it("finds a component by its purpose and shows it on its own", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(within(pane()).getByRole("tab", { name: "All components" }));
  await user.type(within(pane()).getByRole("searchbox", { name: "Filter components" }), "nested");
  const link = within(pane()).getByRole("link", { name: "Tree" });
  expect(link).toHaveAttribute("href", "#Tree");
  expect(within(pane()).getByText("1 component")).toBeInTheDocument();

  await user.click(link);
  await openHash("Tree");

  expect(within(pane()).getByRole("heading", { name: "Tree" })).toHaveFocus();
  const tree = within(pane()).getByRole("tree", { name: "Manuals" });
  await user.click(within(tree).getByText("Rim"));
  expect(shown()).toBe("TreeItem");
  await waitFor(() => expect(fact("selected")).toBe("true"));
});

it("opens on the component in the address", () => {
  history.replaceState(null, "", "#Popover");
  render(<Inspect initialTheme="light" />);

  expect(shown()).toBe("Popover");
  expect(within(pane()).getByRole("button", { name: "Columns" })).toBeInTheDocument();
});

it("lists every export once", () => {
  const listed = Object.values(families).flatMap((family) => Object.keys(family));

  expect(listed.toSorted()).toEqual(Object.keys(library).toSorted());
});

it("reaches every component, with its code and what screen readers get", async () => {
  render(<Inspect initialTheme="light" />);

  for (const name of Object.keys(library)) {
    await openHash(name);
    expect(code(), name).toMatch(
      new RegExp(
        `^import \\{ ${name} \\} from "pannacotta";\\n\\n<?${name}\\b[^]*(/>|</${name}>|\\}\\))$`,
      ),
    );
    expect(code(), name).not.toContain("data-inspect");
    await waitFor(() =>
      expect(within(pane()).getByRole("heading", { name: "Screen readers get" })).toBeVisible(),
    );
  }
}, 60_000);

it("reads roles, names and descriptions as the browser would", async () => {
  render(<Inspect initialTheme="light" />);

  for (const name of Object.keys(library) as ComponentName[]) {
    await openHash(name);
    const part = findPart(screen.getByRole("main"), name) ?? findPart(pane(), name);
    const subject = part && subjectOf(part, name);
    if (!subject) throw new Error(`${name} is not on the page`);
    const { role, name: read, description, hidden } = readOut(subject);
    if (hidden || !role) continue;
    if (role !== "date field") expect(subject, name).toHaveRole(role);
    if (subject instanceof HTMLDialogElement && !subject.open) continue;
    if (read) expect(subject, name).toHaveAccessibleName(read);
    else if (role !== "caption") expect(subject, name).not.toHaveAccessibleName();
    if (description) expect(subject, name).toHaveAccessibleDescription(description);
  }
}, 60_000);

it("lists a component's own props with defaults, and leaves the native ones out", async () => {
  render(<Inspect initialTheme="light" />);
  await openHash("Button");
  const props = within(pane()).getByRole("heading", { name: "Props" }).closest("section");

  expect(props).toHaveTextContent(/variantdefault "secondary"/);
  expect(props).toHaveTextContent(/iconStart/);
  expect(props).not.toHaveTextContent(/onClick|formAction/);
});

it("cuts one part out of its file", () => {
  expect(codeOf("Badge").part).toBe(
    'import { Badge } from "pannacotta";\n\n<Badge tone={tones[row.status]}>\n  {row.status}\n</Badge>',
  );
  expect(codeOf("Badge").whole).toContain("export function RepairTable");
  expect(codeOf("toast").part).toMatch(/\n\ntoast\(\{\n {2}title: "Ticket printed",[^]*\n\}\)$/);
  expect(codeOf("TreeItem").part).toMatch(
    /<TreeItem value="brakes"[^>]+icon=\{<Folder \/>\}[^>]*>[\s\S]*<\/TreeItem>$/,
  );
  expect(codeOf("TreeItem/gears").part).toMatch(
    /<TreeItem value="gears"[^>]+icon=\{<Folder \/>\}[^>]*>[\s\S]*<\/TreeItem>$/,
  );
  expect(codeOf("TreeItem/disc").part).toBe(
    'import { TreeItem } from "pannacotta";\n\n<TreeItem value="disc" label="Disc" icon={<Page />} />',
  );
});

it("books a repair in, asking for the bike first", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(within(app()).getByRole("button", { name: "New repair" }));
  const bike = within(app()).getByRole("textbox", { name: "Bike" });
  expect(bike).toHaveFocus();
  await user.click(within(app()).getByRole("button", { name: "Save repair" }));
  expect(bike).toHaveAccessibleDescription("Say which bike it is");

  await user.type(bike, "Red tandem");
  await user.selectOptions(within(app()).getByRole("combobox", { name: "Job" }), "Gear tune");
  await user.click(within(app()).getByRole("button", { name: "Save repair" }));

  expect(
    within(app()).getByRole("row", { name: /Red tandem Gear tune Today/ }),
  ).toBeInTheDocument();
  expect(within(app()).getByRole("button", { name: "New repair" })).toHaveFocus();
  expect(screen.getByText("Repair saved")).toBeInTheDocument();
});

it("hands a bike over and takes it back", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.click(within(app()).getByRole("checkbox", { name: "Select Road bike" }));
  await user.click(within(app()).getByRole("button", { name: "Mark as collected" }));
  expect(within(app()).queryByText("Road bike")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Undo" }));
  expect(within(app()).getByText("Road bike")).toBeInTheDocument();
});

it("offers a way back when nothing matches", async () => {
  const user = userEvent.setup();
  render(<Inspect initialTheme="light" />);

  await user.type(within(app()).getByRole("searchbox"), "boat");
  expect(within(app()).getByText("No repairs match")).toBeInTheDocument();
  await user.click(within(app()).getByRole("button", { name: "Show all repairs" }));

  expect(within(app()).getAllByRole("row")).toHaveLength(7);
  expect(within(app()).getByRole("searchbox")).toHaveFocus();
});

it("shows each standalone example's own code instead of the hidden app copy", async () => {
  render(<Inspect initialTheme="light" />);

  for (const [name, snippet] of [
    ["Card", "Steel tourer"],
    ["TextField", 'defaultValue="Red tandem"'],
    ["Select", 'defaultValue="Gear tune"'],
    ["DateField", 'defaultValue="2027-03-11"'],
    ["EmptyState", "No repairs booked in"],
  ] as const) {
    await openHash(name);
    expect(code(), name).toContain(snippet);
  }
});

it("hides the outline with display none while its part is clipped off screen", () => {
  const layer = document.createElement("div");
  const scroller = document.createElement("div");
  scroller.style.overflow = "auto";
  const part = document.createElement("span");
  scroller.append(part);
  layer.append(scroller);
  document.body.append(layer);

  let partRect = DOMRect.fromRect({ x: 420, y: 20, width: 80, height: 24 });
  vi.spyOn(layer, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 340, height: 400 }),
  );
  vi.spyOn(scroller, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 340, height: 200 }),
  );
  vi.spyOn(part, "getBoundingClientRect").mockImplementation(() => partRect);

  const { container, unmount } = render(<Outline part={part} tag="Badge" />, { container: layer });
  const outline = container.querySelector<HTMLElement>("[aria-hidden='true']");
  expect(outline?.style.display).toBe("none");

  partRect = DOMRect.fromRect({ x: 40, y: 20, width: 80, height: 24 });
  act(() => {
    scroller.dispatchEvent(new Event("scroll"));
  });
  expect(outline?.style.display).toBe("");
  expect(outline?.style.visibility).toBe("visible");

  unmount();
  layer.remove();
});

it("shows standalone examples for sidebar parts below 80rem", async () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  render(<Inspect initialTheme="light" />);

  for (const name of ["NavSection", "NavItem", "ProgressBar"] as const) {
    await openHash(name);
    expect(within(pane()).getByRole("group", { name: `${name}, live` })).not.toBeEmptyDOMElement();
    expect(code(), name).toContain(`import { ${name} } from "pannacotta";`);
    await waitFor(() =>
      expect(within(pane()).getByRole("heading", { name: "Screen readers get" })).toBeVisible(),
    );
  }
});
