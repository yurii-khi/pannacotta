import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { StatCard } from "./StatCard";
import { losingOverrides } from "../test/overrides";

it("names a stat group by its label and reads its figure and trend in order", () => {
  render(<StatCard label="Revenue" value="$48.2k" trend="+12%" tone="success" />);
  const group = screen.getByRole("group", { name: "Revenue" });

  expect(group).toHaveTextContent("Revenue$48.2k+12%");
  expect(screen.getByText("$48.2k").parentElement).toHaveClass("text-pc-display");
});

it.each([
  ["success", "bg-pc-success", "text-pc-on-success"],
  ["danger", "bg-pc-danger", "text-pc-on-danger"],
  ["warning", "bg-pc-warning", "text-pc-on-warning"],
  ["info", "bg-pc-info", "text-pc-on-info"],
] as const)("paints a %s trend as a lit signal chip", (tone, fill, text) => {
  render(<StatCard label="Revenue" value="$48.2k" trend="+12%" tone={tone} />);

  expect(screen.getByText("+12%")).toHaveClass(fill, text, "shadow-pc-filled");
});

it("aligns the trend chip beside the label so a row of cards stays even regardless of figure width", () => {
  const { rerender } = render(
    <StatCard label="Revenue" value="€48.2k" trend="+8%" tone="success" />,
  );
  const group = screen.getByRole("group", { name: "Revenue" });
  const label = screen.getByText("Revenue");
  const value = screen.getByText("€48.2k").parentElement;
  const chip = screen.getByText("+8%");

  expect(group).toHaveClass("pc-stat-card", "grid-cols-[minmax(0,1fr)_auto]");
  expect(label).toHaveClass("col-start-1", "row-start-1", "self-start", "wrap-break-word");
  expect(label).not.toHaveClass("col-span-full");
  expect(value).toHaveClass("col-span-full");
  expect(chip).toHaveClass("col-start-2", "row-start-1", "self-start", "justify-self-end");

  rerender(<StatCard label="Uptime" value="99.9%" />);
  expect(screen.getByText("Uptime")).toHaveClass("col-span-full");
});

it("shows a footer only when given, and passes its ref and other props to the card", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(
    <StatCard ref={ref} label="Orders" value="1,204" data-track="orders" glass />,
  );

  expect(ref.current).toHaveAttribute("data-track", "orders");
  expect(ref.current).toHaveClass("pc-glass");
  expect(ref.current?.children).toHaveLength(2);

  rerender(
    <StatCard ref={ref} label="Orders" value="1,204" footer={<a href="#orders">View orders</a>} />,
  );

  expect(screen.getByRole("link", { name: "View orders" }).parentElement).toBe(
    ref.current?.lastElementChild,
  );
  expect(ref.current?.lastElementChild).toHaveClass("col-span-full");
});

it("draws a divider above the footer that shows on glass, and edges its chip when colours are forced", async () => {
  render(
    <StatCard
      glass
      label="Visitors"
      value="18.4k"
      trend="+12%"
      tone="success"
      footer={<a href="#visitors">View report</a>}
    />,
  );
  const divider = screen.getByRole("link").parentElement;
  const chip = screen.getByText("+12%");
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);

  expect(divider).toHaveClass("border-t", "border-pc-fg-tint-line");
  expect(divider).not.toHaveClass("border-pc-line");
  expect(chip).toHaveClass("forced-color-adjust-auto");
  expect(build(chip.className.split(" ")).replace(/\s+/g, " ")).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:border \{ border-style: var\(--tw-border-style\); border-width: 1px; \} \}/,
  );
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<StatCard label="Visitors" value="18.4k" />);

  expect(await losingOverrides(screen.getByRole("group"))).toEqual([]);
});

it("reads a figure by its own direction in right-to-left text", () => {
  render(<StatCard label="Revenue" value="1 284 000 €" />);
  expect(screen.getByText("1 284 000 €").tagName).toBe("BDI");
});

describe("a figure wider than its card", () => {
  const observed = new Map<Element, () => void>();
  const fonts = new EventTarget();
  let room = 0;

  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly callback: () => void) {}
        observe(node: Element) {
          observed.set(node, this.callback);
        }
        disconnect() {
          observed.clear();
        }
      },
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, 0, room),
    );
    Object.assign(Range.prototype, {
      getBoundingClientRect(this: Range) {
        const { fontSize } = (this.startContainer as HTMLElement).style;
        const scale = Number(/([\d.]+)\)$/.exec(fontSize)?.[1] ?? 1);
        return new DOMRect(0, 0, 200.4 * scale + 20 * (1 - scale));
      },
    });
    Object.assign(document, { fonts });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
    Reflect.deleteProperty(document, "fonts");
  });

  it("shrinks until it fits, and grows back when there is room", () => {
    room = 150;
    render(<StatCard label="Revenue" value="€1,284,000" />);
    const figure = screen.getByText("€1,284,000").parentElement as HTMLElement;
    const scale = () => Number(/([\d.]+)\)$/.exec(figure.style.fontSize)?.[1] ?? 1);

    expect(200.4 * scale() + 20 * (1 - scale())).toBeLessThan(150);
    expect(scale()).toBeGreaterThan(0.65);
    expect(figure.style.overflowWrap).toBe("normal");
    expect(figure.style.whiteSpace).toBe("nowrap");

    room = 240;
    observed.get(figure)?.();
    expect(figure.style.fontSize).toBe("");

    room = 200;
    fonts.dispatchEvent(new Event("loadingdone"));
    expect(scale()).toBeLessThan(1);
  });

  it("breaks only where even the smallest size is too wide", () => {
    room = 15;
    render(<StatCard label="Revenue" value="€1,284,000" />);

    const { style } = screen.getByText("€1,284,000").parentElement as HTMLElement;
    expect(style.fontSize).toContain("var(--text-pc-title)");
    expect([style.overflowWrap, style.whiteSpace]).toEqual(["", ""]);
  });
});
