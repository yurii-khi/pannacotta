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
  expect(screen.getByText("$48.2k")).toHaveClass("text-pc-display");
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
  const value = screen.getByText("€48.2k");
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

  expect(divider).toHaveClass("border-t", "border-pc-fg/10");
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

describe("a figure wider than its card", () => {
  let resize: () => void;

  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shrinks to fit, and grows back when there is room", () => {
    render(<StatCard label="Revenue" value="€1,284,000" />);
    const figure = screen.getByText("€1,284,000");
    const measure = (room: number) => {
      const wide = () => {
        if (figure.style.overflowWrap !== "normal") return 0;
        const scale = Number(/([\d.]+)\)$/.exec(figure.style.fontSize)?.[1] ?? 1);
        return scale === 1 ? 200 : 200 * scale + 10;
      };
      Object.defineProperty(figure, "clientWidth", { configurable: true, value: room });
      Object.defineProperty(figure, "scrollWidth", {
        configurable: true,
        get: () => Math.max(room, wide()),
      });
      resize();
    };

    measure(150);
    expect(figure.style.fontSize).toMatch(
      /^max\(var\(--text-pc-title\), var\(--text-pc-display\) \* 0\.[67]\d+\)$/,
    );
    expect(figure.style.overflowWrap).toBe("");
    measure(240);
    expect(figure.style.fontSize).toBe("");
  });
});
