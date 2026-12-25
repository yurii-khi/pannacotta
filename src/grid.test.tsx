import { Profiler, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { act, createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createPortal } from "react-dom";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { Dialog } from "./Dialog";
import { TableRowCheckbox } from "./grid";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton,
  TableStateRow,
} from "./Table";
import type { TableGridProps } from "./Table";

const cities = ["Ayr", "Bath", "Cork", "Derby", "Ely"];

type CitiesProps = Omit<TableGridProps, "role" | "selected" | "onSelectedChange"> & {
  names?: string[];
  initial?: string[] | undefined;
  onChange?: (selected: string[]) => void;
};

function Cities({ names = cities, initial = [], onChange, ...props }: CitiesProps) {
  const [selected, setSelected] = useState(initial);
  return (
    <>
      <button onClick={() => setSelected([])}>Clear</button>
      <Table
        role="grid"
        aria-label="Cities"
        {...props}
        selected={selected}
        onSelectedChange={(next) => {
          setSelected(next);
          onChange?.(next);
        }}
      >
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSortButton>Name</TableSortButton>
            </TableHead>
            <TableHead>
              <TableSortButton>Actions</TableSortButton>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {names.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>
                <TableRowCheckbox aria-label={`Select ${name}`} />
                {name}
              </TableCell>
              <TableCell>
                <button>Open {name}</button>
              </TableCell>
            </TableRow>
          ))}
          {names.length === 0 && (
            <TableStateRow colSpan={2}>
              <button>Show all</button>
            </TableStateRow>
          )}
        </TableBody>
      </Table>
      <button>After</button>
    </>
  );
}

const row = (name: string) => screen.getByRole("row", { name: new RegExp(`Open ${name}`) });
const button = (name: string) => screen.getByRole("button", { name });
const tick = (name: string) => screen.getByRole("checkbox", { name: `Select ${name}` });
const selected = () =>
  screen
    .queryAllByRole("row", { selected: true })
    .map((item) => item.querySelector("button")?.textContent.replace("Open ", ""));
const stops = () => [...screen.getByRole("grid").querySelectorAll('[tabindex="0"]')];
const focus = (element: HTMLElement) => act(() => element.focus());

describe("moving", () => {
  it("steps through the rows, stops at the last one and jumps to the ends", async () => {
    const user = userEvent.setup();
    render(<Cities />);

    await user.tab();
    await user.tab();
    expect(row("Ayr")).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(row("Cork")).toHaveFocus();
    await user.keyboard("{End}{ArrowDown}");
    expect(row("Ely")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(row("Ayr")).toHaveFocus();
    await user.keyboard("{PageDown}");
    expect(row("Ely")).toHaveFocus();
    await user.keyboard("{PageUp}");
    expect(row("Ayr")).toHaveFocus();
    expect(selected()).toEqual([]);
  });

  it("goes into a row's controls, along a column of them and up to the header", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Ayr"));

    await user.keyboard("{ArrowRight}");
    expect(tick("Ayr")).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(button("Open Ayr")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(button("Open Bath")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(row("Bath")).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowUp}{ArrowUp}");
    expect(button("Name")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowRight}");
    expect(button("Actions")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(row("Ayr")).toHaveFocus();
  });

  it("swaps left and right in right-to-left text", async () => {
    const user = userEvent.setup();
    render(<Cities style={{ direction: "rtl" }} />);
    focus(row("Ayr"));

    await user.keyboard("{ArrowRight}");
    expect(row("Ayr")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(tick("Ayr")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(row("Ayr")).toHaveFocus();
  });

  it("leaves sideways arrows with nowhere to go, and those with a modifier, to the browser", () => {
    render(<Cities />);
    const prevented = (init: KeyboardEventInit) => {
      const event = createEvent.keyDown(row("Ayr"), init);
      fireEvent(row("Ayr"), event);
      return event.defaultPrevented;
    };

    expect(prevented({ key: "ArrowLeft" })).toBe(false);
    expect(prevented({ key: "ArrowRight", metaKey: true })).toBe(false);
    expect(prevented({ key: "ArrowDown", altKey: true })).toBe(false);
    expect(prevented({ key: "ArrowRight" })).toBe(true);
  });

  it("leaves the keys of a text field in a row to the field, which stays a tab stop", async () => {
    const user = userEvent.setup();
    render(
      <Table role="grid" aria-label="Cities" selected={[]}>
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>
              <input aria-label="Note" defaultValue="ab" />
            </TableCell>
          </TableRow>
          <TableRow value="Bath">
            <TableCell>Bath</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const note = screen.getByRole("textbox");

    await user.tab();
    await user.tab();
    expect(note).toHaveFocus();
    await user.keyboard("{ArrowDown} {Control>}a{/Control}");
    expect(note).toHaveFocus();
    expect(note).toHaveValue(" ");
  });

  it("works without a selection, saying nothing of one", async () => {
    const user = userEvent.setup();
    render(
      <Table role="grid" aria-label="Cities">
        <TableBody>
          {cities.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>{name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown} ");
    const bath = screen.getByRole("row", { name: "Bath" });
    expect(bath).toHaveFocus();
    expect(bath).not.toHaveAttribute("aria-selected");
    expect(screen.getByRole("grid")).not.toHaveAttribute("aria-multiselectable");
  });

  it("goes to the first and last row from a control with Ctrl or Command and Home or End", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(button("Open Cork"));

    await user.keyboard("{Control>}{End}{/Control}");
    expect(row("Ely")).toHaveFocus();
    focus(button("Open Cork"));
    await user.keyboard("{Meta>}{Home}{/Meta}");
    expect(row("Ayr")).toHaveFocus();
  });
});

describe("the tab stop", () => {
  it("is one for the whole table, and is where focus was", async () => {
    const user = userEvent.setup();
    render(<Cities />);

    expect(stops()).toEqual([row("Ayr")]);
    focus(row("Ayr"));
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(stops()).toEqual([tick("Bath")]);
    await user.tab();
    expect(button("After")).toHaveFocus();
    await user.tab({ shift: true });
    expect(tick("Bath")).toHaveFocus();
  });

  it("starts on the first selected row", () => {
    render(<Cities initial={["Derby", "Cork"]} />);
    expect(stops()).toEqual([row("Cork")]);
  });

  it("follows the selection until the grid has had focus", () => {
    const view = (names: string[], picked: string[]) => (
      <Table role="grid" aria-label="Cities" selected={picked}>
        <TableBody>
          {names.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>
                <button>Open {name}</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
    const { rerender } = render(view([], []));
    rerender(view(cities, ["Derby"]));
    expect(stops()).toEqual([row("Derby")]);
    rerender(view(cities, ["Bath"]));
    expect(stops()).toEqual([row("Bath")]);

    focus(row("Cork"));
    rerender(view(cities, ["Ely"]));
    expect(stops()).toEqual([row("Cork")]);
  });

  it("stays with its row through sorting", () => {
    const { rerender } = render(<Cities />);
    focus(row("Bath"));
    rerender(<Cities names={cities.toReversed()} />);

    expect(row("Bath")).toHaveFocus();
    expect(stops()).toEqual([row("Bath")]);
  });

  it("passes focus to the next row left when its row goes, else the one before", () => {
    const { rerender } = render(<Cities />);
    focus(button("Open Bath"));

    rerender(<Cities names={["Ayr", "Derby", "Ely"]} />);
    expect(row("Derby")).toHaveFocus();

    focus(row("Ely"));
    rerender(<Cities names={["Ayr", "Derby"]} />);
    expect(row("Derby")).toHaveFocus();
    expect(stops()).toEqual([row("Derby")]);
  });

  it("moves without taking focus from elsewhere on the page", () => {
    const { rerender } = render(<Cities />);
    focus(row("Bath"));
    focus(button("After"));
    rerender(<Cities names={["Ayr", "Cork"]} />);

    expect(button("After")).toHaveFocus();
    expect(stops()).toEqual([row("Cork")]);
    rerender(<Cities names={["Ayr", "Cork", "Derby"]} />);
    expect(stops()).toEqual([row("Cork")]);
  });

  it("goes to the first row of a new page", () => {
    const { rerender } = render(<Cities />);
    focus(row("Cork"));
    rerender(<Cities names={["Frome", "Goole"]} />);

    expect(row("Frome")).toHaveFocus();
  });

  it("falls back to the header while there are no rows, and returns to them", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Cities names={[]} />);
    expect(stops()).toEqual([button("Name")]);

    focus(button("Name"));
    await user.keyboard("{ArrowDown}");
    expect(button("Show all")).toHaveFocus();

    focus(button("After"));
    rerender(<Cities />);
    expect(stops()).toEqual([row("Ayr")]);
  });

  it("moves to the row when its own control is disabled", async () => {
    const view = (disabled: boolean) => (
      <Table role="grid" aria-label="Cities">
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>
              <button disabled={disabled}>Pay</button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const { rerender } = render(view(false));
    focus(button("Pay"));
    rerender(view(true));

    await waitFor(() => expect(stops()).toEqual([screen.getByRole("row")]));
    expect(screen.getByRole("row")).toHaveFocus();
  });
});

describe("selection by ticking", () => {
  it("toggles with Space, keeps the rest and clears with Escape", async () => {
    const user = userEvent.setup();
    render(<Cities initial={["Ely"]} />);
    focus(row("Ayr"));

    expect(screen.getByRole("grid")).toHaveAttribute("aria-multiselectable", "true");
    await user.keyboard(" {ArrowDown} ");
    expect(selected()).toEqual(["Ayr", "Bath", "Ely"]);
    await user.keyboard(" ");
    expect(selected()).toEqual(["Ayr", "Ely"]);
    await user.keyboard("{Escape}");
    expect(selected()).toEqual([]);
    expect(row("Bath")).toHaveFocus();
  });

  it("extends with Shift from where it starts, shrinks again and keeps what was there", async () => {
    const user = userEvent.setup();
    render(<Cities initial={["Ely"]} />);
    focus(row("Ayr"));

    await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Bath", "Cork", "Ely"]);
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Bath", "Ely"]);
    await user.keyboard("{Shift>}{ArrowUp}{ArrowUp}{ArrowUp}{/Shift}");
    expect(row("Ayr")).toHaveFocus();
    await user.keyboard("{Shift>}{End}{/Shift}");
    expect(selected()).toEqual(cities);
  });

  it("starts a new range after the app has changed the selection", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Ayr"));

    await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    await user.click(button("Clear"));
    focus(row("Derby"));
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(selected()).toEqual(["Derby", "Ely"]);
  });

  it("selects from the last toggled row with Shift and Space", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Bath"));

    await user.keyboard(" {ArrowDown}{ArrowDown}{Shift>} {/Shift}");
    expect(selected()).toEqual(["Bath", "Cork", "Derby"]);
  });

  it("adds every row shown with Ctrl or Command and A, keeping those of other pages", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Cities names={["Ayr", "Bath"]} initial={["Ely"]} onChange={onChange} />);
    focus(row("Ayr"));

    await user.keyboard("{Meta>}a{/Meta}");
    expect(onChange).toHaveBeenLastCalledWith(["Ely", "Ayr", "Bath"]);
  });

  it("ticks from the row's checkbox, and a range with Shift", async () => {
    const user = userEvent.setup();
    render(<Cities />);

    await user.click(tick("Bath"));
    expect(tick("Bath")).toBeChecked();
    expect(selected()).toEqual(["Bath"]);
    await user.keyboard("{Shift>}");
    await user.click(tick("Derby"));
    await user.click(tick("Cork"));
    await user.keyboard("{/Shift}");
    expect(selected()).toEqual(["Bath", "Cork"]);
    await user.click(tick("Bath"));
    expect(selected()).toEqual(["Cork"]);
  });

  it("leaves a plain click on a row alone", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Cities onChange={onChange} />);

    await user.click(row("Bath"));
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Control>}");
    await user.click(row("Bath"));
    expect(selected()).toEqual(["Bath"]);
  });

  it("passes over a disabled row, and one whose checkbox is disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const view = (follows: boolean) => (
      <Table
        role="grid"
        aria-label="Cities"
        selected={[]}
        onSelectedChange={onChange}
        selectionFollowsFocus={follows}
      >
        <TableBody>
          {cities.map((name) => (
            <TableRow key={name} value={name} aria-disabled={name === "Bath"}>
              <TableCell>
                <TableRowCheckbox aria-label={`Select ${name}`} disabled={name === "Cork"} />
                <button>Open {name}</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
    const { rerender } = render(view(false));

    for (const name of ["Bath", "Cork"]) {
      focus(row(name));
      expect(row(name)).toHaveFocus();
      await user.keyboard(" {Control>}");
      await user.click(row(name));
      await user.keyboard("{/Control}");
    }
    await user.click(tick("Bath"));
    rerender(view(true));
    await user.click(row("Bath"));
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard("{Control>}a{/Control}");
    expect(onChange).toHaveBeenLastCalledWith(["Ayr", "Derby", "Ely"]);
    focus(row("Ayr"));
    await user.keyboard("{Shift>}{End}{/Shift}");
    expect(onChange).toHaveBeenLastCalledWith(["Ayr", "Derby", "Ely"]);
  });

  it("unticks a range from the row just unticked, and never ticks that row again", async () => {
    const user = userEvent.setup();
    render(<Cities initial={cities} />);

    await user.click(tick("Bath"));
    await user.keyboard("{Shift>}");
    await user.click(tick("Ely"));
    expect(selected()).toEqual(["Ayr"]);
    await user.click(tick("Derby"));
    await user.keyboard("{/Shift}");
    expect(selected()).toEqual(["Ayr", "Ely"]);

    focus(row("Cork"));
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Ely"]);
  });

  it("does the same with the keys, and ticks a row again only by itself", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Bath"));

    await user.keyboard("{Control>}a{/Control} {Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Ely"]);
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Derby", "Ely"]);
    await user.keyboard(" {Shift>}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Cork", "Derby", "Ely"]);
    await user.keyboard(" {Shift>}{ArrowDown}{/Shift}");
    expect(selected()).toEqual(["Ayr", "Bath", "Cork", "Derby", "Ely"]);
  });

  it("leaves the one row it has just unticked out of a range", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Bath"));

    await user.keyboard("  {Shift>}{ArrowDown}{/Shift}");
    expect(selected()).toEqual([]);
  });

  it("ticks a range from an unticked row once the app has cleared the selection", async () => {
    const user = userEvent.setup();
    render(<Cities initial={cities} />);

    await user.click(tick("Bath"));
    await user.click(button("Clear"));
    await user.keyboard("{Shift>}");
    await user.click(tick("Derby"));
    await user.keyboard("{/Shift}");
    expect(selected()).toEqual(["Bath", "Cork", "Derby"]);
  });

  it.each([
    ["a Russian layout", { key: "\u0444", code: "KeyA" }, 5],
    ["a French one", { key: "a", code: "KeyQ" }, 5],
    ["not the A key's place on a French one", { key: "q", code: "KeyA" }, 0],
  ])("selects all by the letter on %s", (_, init, count) => {
    render(<Cities />);
    fireEvent.keyDown(row("Ayr"), { ...init, ctrlKey: true });
    expect(selected()).toHaveLength(count);
  });

  it("keeps every unticked row out of a range, not only the last one", async () => {
    const user = userEvent.setup();
    render(<Cities initial={cities} />);
    focus(row("Bath"));

    await user.keyboard(" {ArrowDown}{ArrowDown} {ArrowUp}{ArrowUp}{Shift>}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Cork", "Ely"]);
    await user.keyboard("{End}{Shift>}{Home}{/Shift}");
    expect(selected()).toEqual(["Cork", "Ely"]);
  });

  it("forgets what was unticked with select all and with Escape", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Bath"));

    await user.keyboard("  {Control>}a{/Control}{Escape}{Shift>}{ArrowDown}{/Shift}");
    expect(selected()).toEqual(["Bath", "Cork"]);
  });

  it("goes on with a range begun by the keys on a Shift click", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Bath"));

    await user.keyboard("{Shift>}{ArrowDown}");
    await user.click(tick("Ely"));
    await user.keyboard("{/Shift}");
    expect(selected()).toEqual(["Bath", "Cork", "Derby", "Ely"]);
  });
});

describe("selection that follows focus", () => {
  it("picks the row the arrows reach, and Ctrl or Command moves without picking", async () => {
    const user = userEvent.setup();
    render(<Cities selectionFollowsFocus initial={["Ayr"]} />);
    focus(row("Ayr"));

    await user.keyboard("{ArrowDown}");
    expect(selected()).toEqual(["Bath"]);
    await user.keyboard("{Control>}{ArrowDown}{ArrowDown}{/Control} ");
    expect(selected()).toEqual(["Bath", "Derby"]);
    await user.keyboard("{Escape}");
    expect(selected()).toEqual(["Bath", "Derby"]);
    await user.keyboard("{Control>}a{/Control}{End}");
    expect(selected()).toEqual(["Ely"]);
    await user.keyboard("{Shift>}{ArrowUp}{ArrowUp}{/Shift}");
    expect(selected()).toEqual(["Cork", "Derby", "Ely"]);
  });

  it("picks with a click, adds with Ctrl or Command and extends with Shift", async () => {
    const user = userEvent.setup();
    render(<Cities selectionFollowsFocus />);

    await user.click(row("Bath"));
    await user.keyboard("{Shift>}");
    await user.click(row("Ely"));
    expect(row("Ely")).toHaveFocus();
    await user.click(row("Cork"));
    await user.keyboard("{/Shift}{Meta>}");
    expect(selected()).toEqual(["Bath", "Cork"]);
    await user.click(row("Ely"));
    await user.keyboard("{/Meta}");
    expect(selected()).toEqual(["Bath", "Cork", "Ely"]);
    await user.click(row("Derby"));
    expect(selected()).toEqual(["Derby"]);
  });

  it("does not pick on a click in a control or at the end of a text selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Cities selectionFollowsFocus onChange={onChange} />);

    await user.click(button("Open Cork"));
    getSelection()?.selectAllChildren(row("Bath"));
    fireEvent.mouseDown(row("Bath"), { clientX: 10 });
    fireEvent.click(row("Bath"), { clientX: 60 });
    expect(onChange).not.toHaveBeenCalled();

    getSelection()?.selectAllChildren(button("After"));
    fireEvent.click(row("Bath"));
    expect(onChange).toHaveBeenLastCalledWith(["Bath"]);
  });

  it("picks with a click on text that was already selected", () => {
    const onChange = vi.fn();
    render(<Cities selectionFollowsFocus onChange={onChange} />);

    getSelection()?.selectAllChildren(row("Bath"));
    fireEvent.mouseDown(row("Bath"), { clientX: 10 });
    fireEvent.click(row("Bath"), { clientX: 12 });
    expect(onChange).toHaveBeenLastCalledWith(["Bath"]);
  });
});

describe("what is hidden or goes away", () => {
  it("is passed over, by the tab stop too", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    row("Ayr").hidden = true;
    row("Cork").hidden = true;
    await waitFor(() => expect(row("Bath")).toHaveAttribute("tabindex", "0"));

    focus(row("Bath"));
    await user.keyboard("{ArrowDown}");
    expect(row("Derby")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(row("Bath")).toHaveFocus();
  });

  it("gives its tab stop back to the row when only its styles hide it", async () => {
    const user = userEvent.setup();
    Object.assign(HTMLElement.prototype, {
      checkVisibility(this: HTMLElement) {
        return this.style.display !== "none";
      },
    });
    onTestFinished(() => void Reflect.deleteProperty(HTMLElement.prototype, "checkVisibility"));
    render(<Cities />);
    const cork = row("Cork");
    focus(button("Open Cork"));

    button("Open Cork").style.display = "none";
    await user.click(button("After"));
    expect(cork).toHaveAttribute("tabindex", "0");
  });

  it("hands focus to the new page's rows, not to the header it waited on", async () => {
    const { rerender } = render(<Cities />);
    focus(row("Cork"));

    rerender(<Cities names={[]} />);
    await waitFor(() => expect(button("Name")).toHaveFocus());
    rerender(<Cities names={["Fowey", "Goole"]} />);
    await waitFor(() => expect(row("Fowey")).toHaveFocus());
  });

  it("hands focus on when a row is deleted from a panel it has opened", async () => {
    const view = (names: string[]) => (
      <Table role="grid" aria-label="Cities">
        <TableBody>
          {names.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>
                <button>Open {name}</button>
                {createPortal(<button>Delete {name}</button>, document.body)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
    const { rerender } = render(view(["Ayr", "Bath"]));
    focus(row("Ayr"));
    focus(button("Delete Ayr"));

    rerender(view(["Bath"]));
    await waitFor(() => expect(row("Bath")).toHaveFocus());
  });

  it("hands focus from a button that loads the last rows to the row before it", async () => {
    const view = (names: string[], more: boolean) => (
      <Table role="grid" aria-label="Cities">
        <TableBody>
          {names.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>{name}</TableCell>
            </TableRow>
          ))}
          {more && (
            <TableRow>
              <TableCell>
                <button>Load more</button>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    );
    const { rerender } = render(view(["Ayr", "Bath"], true));
    focus(button("Load more"));

    rerender(view(cities, false));
    await waitFor(() => expect(screen.getByRole("row", { name: "Bath" })).toHaveFocus());
  });

  it("returns to the same row after a refresh through placeholder rows", async () => {
    const { rerender } = render(<Cities />);
    focus(row("Cork"));

    rerender(<Cities names={[]} />);
    await waitFor(() => expect(button("Name")).toHaveFocus());
    rerender(<Cities />);
    await waitFor(() => expect(row("Cork")).toHaveFocus());
  });

  it("goes to the row before a button that is disabled or replaced while it loads", async () => {
    const view = (more: ReactNode, names = ["Ayr", "Bath"]) => (
      <Table role="grid" aria-label="Cities">
        <TableBody>
          {names.map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>{name}</TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell>{more}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const bath = () => screen.getByRole("row", { name: "Bath" });
    const { rerender } = render(view(<button>Load more</button>));
    focus(button("Load more"));
    rerender(view(<button disabled>Load more</button>));
    await waitFor(() => expect(bath()).toHaveFocus());

    rerender(view(<button>Load more</button>));
    focus(button("Load more"));
    rerender(view("Loading"));
    await waitFor(() => expect(bath()).toHaveFocus());
    rerender(view(null, cities));
    expect(bath()).toHaveFocus();
  });
});

describe("around the grid", () => {
  it("leaves a dialog in a cell its keys, clicks and tab stops", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Table role="grid" selected={["Ayr"]} onSelectedChange={onChange} selectionFollowsFocus>
        <TableBody>
          {["Ayr", "Bath"].map((name) => (
            <TableRow key={name} value={name}>
              <TableCell>
                {name}
                {name === "Bath" && (
                  <Dialog open onOpenChange={() => {}} aria-label="Edit">
                    <p>Rename the city</p>
                    <button>Save</button>
                    <button>Cancel</button>
                  </Dialog>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>,
    );
    await user.click(screen.getByText("Rename the city"));
    focus(button("Save"));
    await user.keyboard("{ArrowDown}{Control>}a{/Control}{Tab}");

    expect(button("Cancel")).toHaveFocus();
    expect(button("Save")).not.toHaveAttribute("tabindex");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("comes back out of a table in a cell", async () => {
    const user = userEvent.setup();
    render(
      <Table role="grid" aria-label="Cities">
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>
              <table>
                <tbody>
                  <tr>
                    <td>
                      <button>Pier</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const outer = screen.getAllByRole("row")[0] as HTMLElement;
    focus(outer);
    await user.keyboard("{ArrowRight}");
    expect(button("Pier")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(outer).toHaveFocus();
  });

  it("presses a row's button with Space, toggles its row with Ctrl and Space, moves ten rows a page", async () => {
    const user = userEvent.setup();
    const names = Array.from(
      { length: 12 },
      (_, index) => `Town ${String.fromCharCode(65 + index)}`,
    );
    render(<Cities names={names} />);
    focus(button("Open Town B"));
    await user.keyboard(" ");
    expect(selected()).toEqual([]);

    focus(row("Town B"));
    await user.keyboard("{Control>} {/Control}");
    expect(selected()).toEqual(["Town B"]);
    await user.keyboard("{PageDown}");
    expect(row("Town L")).toHaveFocus();
  });

  it("starts a range where the arrows last were, not on an old row", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    focus(row("Ayr"));

    await user.keyboard(
      "{Shift>}{ArrowDown}{/Shift}{ArrowDown}{ArrowDown}{Shift>}{ArrowDown}{/Shift}",
    );
    expect(selected()).toEqual(["Ayr", "Bath", "Derby", "Ely"]);
  });

  it("passes the app's ref and handlers on, and keeps Shift clicks from selecting text", () => {
    const ref = vi.fn();
    const handlers = { onFocus: vi.fn(), onBlur: vi.fn(), onMouseDown: vi.fn(), onChange: vi.fn() };
    render(
      <Table role="grid" ref={ref} selected={[]} {...handlers}>
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>
              <TableRowCheckbox aria-label="Select Ayr" />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const ayr = screen.getByRole("row");
    focus(ayr);
    act(() => ayr.blur());
    fireEvent.click(tick("Ayr"));

    expect(ref).toHaveBeenCalledWith(screen.getByRole("grid"));
    expect(fireEvent.mouseDown(ayr)).toBe(true);
    expect(fireEvent.mouseDown(ayr, { shiftKey: true })).toBe(false);
    for (const [name, handler] of Object.entries(handlers))
      expect(handler, name).toHaveBeenCalled();
  });

  it("refuses a row checkbox with no grid row around it", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <Table>
          <TableBody>
            <TableRow value="Ayr">
              <TableCell>
                <TableRowCheckbox aria-label="Select Ayr" />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>,
      ),
    ).toThrow("TableRowCheckbox needs a TableRow with a value");
  });

  it("lets the app's own handlers go first and prevent it", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn((event: KeyboardEvent) => {
      if (event.key === "PageDown") event.preventDefault();
    });
    const onChange = vi.fn();
    render(
      <Cities
        onKeyDown={onKeyDown}
        onClick={(event) => event.preventDefault()}
        selectionFollowsFocus
        onChange={onChange}
      />,
    );
    await user.click(row("Ayr"));
    await user.keyboard("{PageDown}");

    expect(row("Ayr")).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{ArrowDown}");
    expect(row("Bath")).toHaveFocus();
  });

  it("ignores keys and clicks from a panel a row opens elsewhere on the page", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Table role="grid" aria-label="Cities" selected={[]} onSelectedChange={onChange}>
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>{createPortal(<button>In a panel</button>, document.body)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    focus(button("In a panel"));
    await user.keyboard("{ArrowDown}{Control>}a{/Control}");
    await user.click(button("In a panel"));

    expect(button("In a panel")).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("leaves a grid whose rows have no value to the app", async () => {
    const user = userEvent.setup();
    render(
      <Table role="grid" aria-label="Cities">
        <TableBody>
          {cities.map((name) => (
            <TableRow key={name} selected={name === "Bath"} tabIndex={0}>
              <TableCell>
                <button>Open {name}</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>,
    );
    focus(row("Ayr"));
    await user.keyboard("{ArrowDown}");

    expect(row("Ayr")).toHaveFocus();
    expect(stops()).toHaveLength(5);
    expect(button("Open Ayr")).not.toHaveAttribute("tabindex");
    expect(selected()).toEqual(["Bath"]);
  });

  it("does nothing in a table that is not a grid", () => {
    render(
      // @ts-expect-error only a grid has a selection
      <Table selected={["Ayr"]}>
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>Ayr</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("row").getAttributeNames()).toEqual(["class"]);
    expect(screen.getByRole("table")).not.toHaveAttribute("selected");
  });

  it("renders the selection on the server", () => {
    const html = renderToString(<Cities initial={["Bath"]} />);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toContain('checked=""');
  });

  it("re-renders only the rows whose selection changed", async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    const rows = (
      <TableBody>
        {cities.map((name) => (
          <Profiler key={name} id={name} onRender={(id) => seen.push(id)}>
            <TableRow value={name}>
              <TableCell>{name}</TableCell>
            </TableRow>
          </Profiler>
        ))}
      </TableBody>
    );
    function App() {
      const [picked, setPicked] = useState(["Ayr"]);
      return (
        <Table
          role="grid"
          aria-label="Cities"
          selected={picked}
          onSelectedChange={setPicked}
          selectionFollowsFocus
        >
          {rows}
        </Table>
      );
    }
    render(<App />);
    focus(screen.getAllByRole("row")[0] as HTMLElement);
    seen.length = 0;
    await user.keyboard("{ArrowDown}");

    expect(seen.toSorted()).toEqual(["Ayr", "Bath"]);
  });

  it("counts a row's summary as one of its controls", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Table role="grid" selected={[]} onSelectedChange={onChange} selectionFollowsFocus>
        <TableBody>
          <TableRow value="Ayr">
            <TableCell>
              <details>
                <summary>More</summary>A harbour
              </details>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const more = screen.getByText("More");

    expect(stops()).toEqual([screen.getByRole("row")]);
    expect(more).toHaveAttribute("tabindex", "-1");
    await user.click(more);
    expect(onChange).not.toHaveBeenCalled();
    focus(screen.getByRole("row"));
    await user.keyboard("{ArrowRight}");
    expect(more).toHaveFocus();
  });

  it("leaves the selection of a grid in one of its rows to that grid", async () => {
    const user = userEvent.setup();
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <Table role="grid" aria-label="Regions" selected={[]} onSelectedChange={outer}>
        <TableBody>
          <TableRow value="West">
            <TableCell>
              <Table role="grid" aria-label="Cities" selected={[]} onSelectedChange={inner}>
                <TableBody>
                  <TableRow value="Ayr">
                    <TableCell>
                      <TableRowCheckbox aria-label="Select Ayr" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    await user.click(tick("Ayr"));
    fireEvent.click(screen.getAllByRole("row")[1] as HTMLElement, { ctrlKey: true });
    expect(inner.mock.calls).toEqual([[["Ayr"]], [["Ayr"]]]);
    expect(outer).not.toHaveBeenCalled();
  });
});
