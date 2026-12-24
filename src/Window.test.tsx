import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { WindowDots, WindowFrame } from "./Window";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("draws three decorative dots, hidden from assistive tech, when given no dots", () => {
  const ref = createRef<HTMLDivElement>();
  const { container } = render(<WindowDots ref={ref} data-testid="dots" className="mx-2" />);
  const dots = [...container.querySelectorAll("span")];

  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(ref.current).toBe(screen.getByTestId("dots"));
  expect(ref.current).toHaveClass("group/dots", "pc-window-dots", "mx-2");
  expect(dots).toHaveLength(3);
  for (const dot of dots) {
    expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(dot).toHaveClass("pc-window-dot", "forced-colors:border");
  }
  expect(dots.map((dot) => dot.className)).toEqual([
    expect.stringContaining("bg-pc-danger"),
    expect.stringContaining("bg-pc-warning"),
    expect.stringContaining("bg-pc-success"),
  ]);
});

it("makes each given dot a button named by its label that passes its props on", async () => {
  const onClose = vi.fn();
  const onZoom = vi.fn();
  const ref = createRef<HTMLButtonElement>();
  render(
    <WindowDots
      close={{ label: "Close window", onClick: onClose, ref, "data-role": "close" }}
      minimize={{ label: "Minimise window", disabled: true }}
      zoom={{ label: "Zoom window", onClick: onZoom, className: "size-4", type: "submit" }}
    />,
  );
  const [close, minimize, zoom] = screen.getAllByRole("button") as [
    HTMLButtonElement,
    HTMLButtonElement,
    HTMLButtonElement,
  ];

  expect(close).toHaveAccessibleName("Close window");
  expect(minimize).toHaveAccessibleName("Minimise window");
  expect(zoom).toHaveAccessibleName("Zoom window");
  expect(ref.current).toBe(close);
  expect(close).toHaveAttribute("type", "button");
  expect(close).toHaveAttribute("data-role", "close");
  expect(close).toHaveClass(
    "bg-pc-danger",
    "text-pc-on-danger",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-2",
    "focus-visible:outline-pc-primary",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
    "forced-colors:border",
  );
  expect(minimize).toHaveClass("bg-pc-warning", "text-pc-on-warning");
  expect(zoom).toHaveClass("bg-pc-success", "text-pc-on-success");
  expect(
    [close, minimize, zoom].map((dot) => dot.querySelector("path")?.getAttribute("d")),
  ).toEqual(["M5 5l4 4M9 5l-4 4", "M4.5 7h5", "M4.5 7h5M7 4.5v5"]);
  expect(minimize).toBeDisabled();
  expect(zoom).toHaveAttribute("type", "submit");
  expect(zoom.className.endsWith("size-4")).toBe(true);

  await userEvent.click(close);
  await userEvent.click(zoom);

  expect(onClose).toHaveBeenCalledOnce();
  expect(onZoom).toHaveBeenCalledOnce();
});

it("keeps the dots it is not given as decorative ones in their place", () => {
  const { container } = render(<WindowDots close={{ label: "Close window" }} />);
  const [first, ...rest] = [...(container.firstElementChild as HTMLElement).children];

  expect(first).toBe(screen.getByRole("button", { name: "Close window" }));
  expect(rest.map((dot) => [dot.tagName, dot.getAttribute("aria-hidden")])).toEqual([
    ["SPAN", "true"],
    ["SPAN", "true"],
  ]);
  expect(rest[0]).toHaveClass("bg-pc-warning");
  expect(rest[1]).toHaveClass("bg-pc-success");
});

it("shows a button's glyph on hover or focus, always on touch screens and when colours are forced", async () => {
  render(<WindowDots close={{ label: "Close window" }} />);
  const glyph = screen.getByRole("button").querySelector("svg") as SVGElement;
  const css = await rules(String(glyph.getAttribute("class")).split(" "));

  expect(glyph).toHaveAttribute("aria-hidden", "true");
  expect(glyph).toHaveAttribute("stroke-width", "1.5");
  expect(glyph).toHaveClass("size-full", "transition-opacity", "motion-reduce:transition-none");
  expect(css).toContain(".opacity-0 { opacity: 0%; }");
  expect(css).toContain(
    "@media (hover: hover) { :is(:where(.group\\/dots):hover .group-hover\\/dots\\:opacity-100) { opacity: 100%; } }",
  );
  expect(css).toContain(
    ":is(:where(.group\\/dots):focus-within .group-focus-within\\/dots\\:opacity-100) { opacity: 100%; }",
  );
  expect(css).toContain(
    "@media (hover:none) { .\\[\\@media\\(hover\\:none\\)\\]\\:opacity-100 { opacity: 100%; } }",
  );
  expect(css).toContain(
    "@media (forced-colors: active) { .forced-colors\\:opacity-100 { opacity: 100%; } }",
  );
});

it("gives a button dot a 24px hit area and the dots a 24px pitch, with a gloss that follows the light", async () => {
  render(<WindowDots close={{ label: "Close window" }} />);
  const dot = screen.getByRole("button");
  const css = await rules([...dot.className.split(" "), "pc-window-dots", "size-4", "gap-1"]);

  expect(dot).toHaveClass("relative", "after:absolute");
  expect(css).toContain(".pc-window-dots { display: flex; align-items: center; gap: 0.625rem; }");
  expect(css).toMatch(
    /\.pc-window-dot \{ flex-shrink: 0; width: 0\.875rem; height: 0\.875rem; border-radius: var\(--radius-pc-pill\); background-image: radial-gradient\( circle at calc\(50% \+ var\(--pc-light-x\) \* 30%\) 25%, var\(--pc-rim-on-color\), transparent 60% \); --tw-shadow: [^}]*var\(--pc-rim-on-color\)/,
  );
  expect(css).toContain(
    ".after\\:-inset-\\[5px\\]::after { content: var(--tw-content); inset: calc(5px * -1); }",
  );
  expect(css).toMatch(/\.pc-window-dot \{.*\.size-4 \{/);
  expect(css).toMatch(/\.pc-window-dots \{.*\.gap-1 \{/);
});

it("frames its body in a glass pane named by its title, with the controls and actions around the title", () => {
  const ref = createRef<HTMLElement>();
  render(
    <WindowFrame
      ref={ref}
      title="Weekly report"
      controls={<WindowDots close={{ label: "Close window" }} />}
      actions={<button type="button">Share</button>}
      data-testid="frame"
      className="w-96"
    >
      <p>Body</p>
    </WindowFrame>,
  );
  const frame = screen.getByRole("region", { name: "Weekly report" });
  const [bar, body] = [...frame.children] as [HTMLElement, HTMLElement];

  expect(ref.current).toBe(frame);
  expect(frame.tagName).toBe("SECTION");
  expect(frame).toHaveAttribute("data-testid", "frame");
  expect(frame).toHaveClass("pc-window", "pc-glass", "text-pc-fg");
  expect(frame.className.endsWith("w-96")).toBe(true);
  expect([...bar.children].map((slot) => slot.textContent)).toEqual(["", "Weekly report", "Share"]);
  expect(bar).toHaveClass("grid", "grid-cols-[1fr_auto_1fr]", "items-center", "gap-3");
  expect(bar.children[0]).toHaveClass("flex", "items-center");
  expect(bar.children[1]).toHaveClass("truncate", "*:truncate", "text-pc-body", "font-medium");
  expect(bar.children[2]).toHaveClass("flex", "items-center", "justify-self-end");
  expect(bar.children[0]).toContainElement(screen.getByRole("button", { name: "Close window" }));
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(body).toHaveTextContent("Body");
});

it("takes a consumer's name over its title, and keeps the title against an explicit undefined", () => {
  render(
    <>
      <WindowFrame title="Weekly report" aria-label="Report window">
        Body
      </WindowFrame>
      <WindowFrame title="Monthly report" aria-labelledby={undefined}>
        Body
      </WindowFrame>
      <WindowFrame title={<h1>Dashboard</h1>}>Body</WindowFrame>
    </>,
  );

  expect(screen.getByRole("region", { name: "Report window" })).not.toHaveAttribute(
    "aria-labelledby",
  );
  expect(screen.getByRole("region", { name: "Monthly report" })).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Dashboard" })).toContainElement(
    screen.getByRole("heading", { level: 1, name: "Dashboard" }),
  );
});

it("leaves an untitled frame unnamed", () => {
  const { container } = render(<WindowFrame>Body</WindowFrame>);

  expect(container.querySelector("section")).not.toHaveAttribute("aria-labelledby");
  expect(screen.queryByRole("region")).not.toBeInTheDocument();
});

it("lays out the frame as a rounded grid that gives way to a consumer's padding and radius", async () => {
  const css = await rules(["pc-window", "p-0", "rounded-none"]);

  expect(css).toMatch(
    /\.pc-window \{ display: grid; grid-template-rows: auto minmax\(0, 1fr\); gap: 0\.75rem; padding: 0\.75rem 1rem 1rem; border-radius: var\(--pc-card-radius\); \}.*\.rounded-none \{.*\.p-0 \{/,
  );
});
