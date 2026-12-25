import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CodeBlock } from "./CodeBlock";
import { losingOverrides } from "../test/overrides";

const copy = { label: "Copy", copied: "Copied", failed: "Not copied: select the code instead" };

let measure: () => void;

function stubSizes() {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        measure = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
}

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal("navigator", { clipboard: { writeText } });
}

const settle = () => act(async () => {});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("shows its code in a group named by its label, passing its ref and other props to the block", () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(
    <CodeBlock ref={ref} label="Install" data-track="install" className="mt-4">
      npm install
    </CodeBlock>,
  );
  const block = container.firstElementChild;
  const code = screen.getByRole("group", { name: "Install" });

  expect(code.querySelector("pre > code")).toHaveTextContent("npm install");
  expect(code).toHaveAttribute("dir", "ltr");
  expect(ref.current).toBe(block);
  expect(block).toHaveAttribute("data-track", "install");
  expect(block?.className.endsWith("mt-4")).toBe(true);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByRole("status")).toBeNull();
});

it("copies the text of its children, whatever they are marked up with, and says so", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn(async () => {});
  stubClipboard(writeText);
  render(
    <CodeBlock label="Code" aria-label="Badge example" copy={copy}>
      <span>{"<Badge>"}</span>12{"\n"}
      <span>{"</Badge>"}</span>
      {"\n"}
    </CodeBlock>,
  );
  const button = screen.getByRole("button", { name: "Copy Badge example" });
  const status = screen.getByRole("status");
  expect(status).toBeEmptyDOMElement();

  fireEvent.click(button);
  await settle();
  expect(writeText).toHaveBeenCalledExactlyOnceWith("<Badge>12\n</Badge>");
  expect(status).toHaveTextContent("Copied");

  act(() => vi.advanceTimersByTime(2000));
  fireEvent.click(button);
  expect(status).toBeEmptyDOMElement();
  await settle();
  act(() => vi.advanceTimersByTime(1000));
  expect(status).toHaveTextContent("Copied");

  act(() => vi.advanceTimersByTime(2000));
  expect(status).toBeEmptyDOMElement();
});

it("copies what selecting the code would, line by line, and leaves the reader's own selection", async () => {
  const writeText = vi.fn(async () => {});
  stubClipboard(writeText);
  render(
    <>
      <p>Then run it.</p>
      <CodeBlock label="Install" copy={copy}>
        <div>npm ci</div>
        <div>npm test</div>
      </CodeBlock>
    </>,
  );
  const selection = getSelection() as Selection;
  selection.selectAllChildren(screen.getByText("Then run it."));
  const code = screen.getByText("npm ci").parentElement;
  const selected = vi.spyOn(Selection.prototype, "toString").mockImplementation(function (
    this: Selection,
  ) {
    return this.anchorNode === code ? "npm ci\nnpm test\n" : "";
  });

  fireEvent.click(screen.getByRole("button", { name: "Copy Install" }));
  await settle();
  expect(writeText).toHaveBeenCalledExactlyOnceWith("npm ci\nnpm test");
  selected.mockRestore();
  expect(selection.toString()).toBe("Then run it.");
});

it("copies where the page lets no text be selected", async () => {
  const writeText = vi.fn(async () => {});
  stubClipboard(writeText);
  vi.spyOn(Selection.prototype, "toString").mockReturnValue("");
  render(
    <CodeBlock label="Install" copy={copy}>
      npm install
    </CodeBlock>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Copy Install" }));
  await settle();
  expect(writeText).toHaveBeenCalledExactlyOnceWith("npm install");
});

it("says when the browser refuses to copy", async () => {
  stubClipboard(() => Promise.reject(new Error("Denied")));
  render(
    <CodeBlock label="Install" copy={copy}>
      npm install
    </CodeBlock>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Copy Install" }));
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Not copied: select the code instead");
});

it("names the code and its button from another element", () => {
  render(
    <>
      <h2 id="setup">Set up</h2>
      <CodeBlock label="Code" aria-label="Example" aria-labelledby="setup" copy={copy}>
        npm install
      </CodeBlock>
    </>,
  );

  expect(screen.getByRole("group", { name: "Set up" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Copy Set up" })).toBeInTheDocument();
});

it("is a tab stop only while the code scrolls", async () => {
  stubSizes();
  const user = userEvent.setup();
  render(<CodeBlock label="Install">npm install</CodeBlock>);
  const code = screen.getByRole("group", { name: "Install" });
  await user.tab();
  expect(document.body).toHaveFocus();

  Object.defineProperty(code, "clientWidth", { value: 100 });
  Object.defineProperty(code, "scrollWidth", { value: 300 });
  act(() => measure());
  await user.tab();
  expect(code).toHaveFocus();
  expect(code.matches('[data-part="code"]')).toBe(true);
  expect(code.parentElement).toHaveClass("has-[>[data-part=code]:focus-visible]:outline-2");
});

it("needs a label", () => {
  // @ts-expect-error a code block shows what its code is
  render(<CodeBlock>npm install</CodeBlock>);
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  const { container } = render(<CodeBlock label="Install">npm install</CodeBlock>);

  expect(await losingOverrides(container.firstElementChild)).toEqual([]);
});
