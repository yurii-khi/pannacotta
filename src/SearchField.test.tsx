import { createRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import { Popover } from "./Popover";
import { SearchField } from "./SearchField";
import { TextField } from "./TextField";
import { Toolbar } from "./Toolbar";

const button = (name: string) => screen.getByRole("button", { name });

it("is a search box with a hidden glyph and a clear button out of the tab order", () => {
  render(<SearchField aria-label="Search" />);
  const field = screen.getByRole("searchbox", { name: "Search" });

  expect(field).toHaveAttribute("type", "search");
  expect(field.previousSibling).toHaveAttribute("aria-hidden", "true");
  expect(button("Clear")).toHaveAttribute("tabindex", "-1");
});

it("takes a localised clear label", () => {
  render(<SearchField aria-label="Suche" clearLabel="Löschen" />);

  expect(button("Löschen")).toBeInTheDocument();
});

it("clears an uncontrolled field from the button, reporting the change without a blur", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const onBlur = vi.fn();
  render(
    <SearchField aria-label="Search" defaultValue="lamps" onChange={onChange} onBlur={onBlur} />,
  );
  const field = screen.getByRole("searchbox");
  act(() => field.focus());

  await user.click(button("Clear"));

  expect(field).toHaveValue("");
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ target: field }));
  expect(field).toHaveFocus();
  expect(onBlur).not.toHaveBeenCalled();
});

it("forwards its ref and other props to the input, running the consumer's onKeyDown first", async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLInputElement>();
  const onKeyDown = vi.fn((event: KeyboardEvent<HTMLInputElement>) => event.preventDefault());
  render(
    <SearchField
      ref={ref}
      aria-label="Search"
      defaultValue="lamps"
      data-track="search"
      onKeyDown={onKeyDown}
    />,
  );
  const field = screen.getByRole("searchbox");

  expect(ref.current).toBe(field);
  expect(field).toHaveAttribute("data-track", "search");
  act(() => field.focus());
  await user.keyboard("{Escape}");
  expect(onKeyDown).toHaveBeenCalled();
  expect(field).toHaveValue("lamps");
});

it("shows its clear button through CSS only while the editable field holds text", () => {
  render(<SearchField aria-label="Search" />);
  const field = screen.getByRole("searchbox");

  expect(field).toHaveClass("peer");
  expect(field).toHaveAttribute("placeholder", " ");
  expect(field.nextElementSibling).toBe(button("Clear"));
  expect(button("Clear")).toHaveClass(
    "peer-placeholder-shown:hidden",
    "peer-read-only:hidden",
    "peer-disabled:hidden",
  );
});

it("leaves Escape to an input method that is composing", () => {
  render(<SearchField aria-label="Search" defaultValue="lamps" />);
  const field = screen.getByRole("searchbox");

  fireEvent.keyDown(field, { key: "Escape", isComposing: true });
  fireEvent.keyDown(field, { key: "Escape", keyCode: 229 });

  expect(field).toHaveValue("lamps");
});

it("clears a controlled field through its onChange", async () => {
  const user = userEvent.setup();
  function Controlled() {
    const [query, setQuery] = useState("lamps");
    return (
      <>
        <SearchField
          aria-label="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <output>{query || "empty"}</output>
      </>
    );
  }
  render(<Controlled />);

  await user.click(button("Clear"));

  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByRole("status")).toHaveTextContent("empty");
});

it("clears on Escape inside a Popover, and lets the next Escape close it", async () => {
  const user = userEvent.setup();
  render(
    <Popover label="Find" trigger={<Button>Find</Button>}>
      <SearchField aria-label="Search" defaultValue="lamps" />
    </Popover>,
  );

  await user.click(button("Find"));
  const field = await screen.findByRole("searchbox");
  act(() => field.focus());

  await user.keyboard("{Escape}");
  expect(field).toHaveValue("");
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("focuses its input when its glyph is pressed inside a Popover", async () => {
  const user = userEvent.setup();
  render(
    <Popover label="Find" trigger={<Button>Find</Button>}>
      <SearchField aria-label="Search" />
    </Popover>,
  );

  await user.click(button("Find"));
  const field = await screen.findByRole("searchbox");
  await waitFor(() => expect(field).toHaveFocus());
  act(() => screen.getByRole("dialog").focus());

  await user.click(field.previousElementSibling as Element);

  expect(field).toHaveFocus();
});

it("keeps a glyph press for itself when nested in another field's slot", async () => {
  const user = userEvent.setup();
  render(
    <TextField
      label="Rows"
      end={
        <Toolbar aria-label="Tools">
          <SearchField aria-label="Search" />
        </Toolbar>
      }
    />,
  );
  const field = screen.getByRole("searchbox");

  await user.click(field.previousElementSibling as Element);

  expect(field).toHaveFocus();
});

it("leaves a read-only field alone on Escape", async () => {
  const user = userEvent.setup();
  render(<SearchField aria-label="Search" defaultValue="lamps" readOnly />);
  const field = screen.getByRole("searchbox");

  act(() => field.focus());
  await user.keyboard("{Escape}");

  expect(field).toHaveValue("lamps");
});

it("works as an editable item in a Toolbar, keeping its clear button out of the roving", async () => {
  const user = userEvent.setup();
  render(
    <Toolbar aria-label="Table">
      <Button>Filter</Button>
      <SearchField aria-label="Search" defaultValue="lamps" />
      <Button>Export</Button>
    </Toolbar>,
  );
  const field = screen.getByRole("searchbox");

  await user.tab();
  expect(button("Filter")).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(button("Export")).toHaveFocus();
  expect(button("Clear")).toHaveAttribute("tabindex", "-1");

  await user.tab({ shift: true });
  expect(field).toHaveFocus();
  await user.keyboard("{ArrowLeft}{ArrowRight}{Home}{End}");
  expect(field).toHaveFocus();
  await user.tab();
  expect(button("Export")).toHaveFocus();
  expect(button("Clear")).toHaveAttribute("tabindex", "-1");
});
