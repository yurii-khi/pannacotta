// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { compile } from "tailwindcss";
import { declarations, describeContrast } from "../test/contrast";

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");

function block(selector: string): string {
  const open = css.indexOf(`${selector} {`);
  if (open < 0) throw new Error(`No ${selector} block in tokens.css`);
  const start = css.indexOf("{", open) + 1;
  const end = css.indexOf("}", start);
  return css.slice(start, end);
}

const light = declarations(block("@theme") + block(":root"));
const dark = new Map([...light, ...declarations(block(".dark"))]);

describeContrast("light theme", light);
describeContrast("dark theme", dark);

describe("shadows", () => {
  it("take their colours from variables that flip in dark mode", async () => {
    const { build } = await compile(`${css}\n@tailwind utilities;`);
    const rims = {
      "shadow-pc-raised": "--pc-rim",
      "shadow-pc-glass": "--pc-rim",
      "pc-glass": "--pc-rim",
      "shadow-pc-filled": "--pc-rim-on-color",
      "pc-window-dot": "--pc-rim-on-color",
      "pc-toolbar": "--pc-rim",
      "shadow-pc-lip": "--pc-rim",
      "shadow-pc-pane": "--pc-rim",
    };
    const output = build(Object.keys(rims));

    for (const [utility, rim] of Object.entries(rims)) {
      const rule = new RegExp(`\\.${utility} \\{[^}]*\\}`).exec(output)?.[0];
      expect(rule, utility).toContain("var(--pc-shadow)");
      expect(rule, utility).toContain(
        `inset calc(var(--pc-light-x) * -1px) 1px 0 var(--tw-shadow-color, var(${rim}))`,
      );
    }
    expect(build(["shadow-pc-well"]).replace(/\s+/g, " ")).toContain(
      "--tw-shadow: inset calc(var(--pc-light-x) * -1px) 1px 2px var(--tw-shadow-color, var(--pc-shadow));",
    );
    expect(new RegExp(`\\.shadow-pc-lip \\{[^}]*\\}`).exec(output)?.[0]).not.toContain(
      "inset 0 0 0 1px",
    );
    for (const variable of ["--pc-shadow", "--pc-rim", "--pc-rim-on-color"]) {
      const value = (selector: string) =>
        new RegExp(`${variable}:\\s*([^;]+);`).exec(block(selector))?.[1];
      expect(value(":root"), variable).toBeDefined();
      expect(value(".dark"), variable).toBeDefined();
      expect(value(".dark"), variable).not.toBe(value(":root"));
    }
  });
});

describe("a theme's values", () => {
  const flat = css.replace(/\s+/g, " ");

  it("reach a component only through variables that no component sets for itself", () => {
    const shadows = [...css.matchAll(/--shadow-pc-[\w-]+:([^;]+);/g)].map(([, value]) => value);
    const used = new Set(shadows.join().match(/--pc-[\w-]+/g));
    const own = flat.slice(flat.indexOf("@utility")).match(/--pc-[\w-]+(?=:)/g);

    expect(used).toContain("--pc-edge");
    expect(own?.filter((name) => used.has(name))).toEqual([]);
  });

  it("answer to no class of the app's but dark", () => {
    const own = flat.slice(0, flat.indexOf("@utility")).match(/(?<=[\s(,])\.[a-z][\w-]*/g);
    expect(new Set(own)).toEqual(new Set([".dark", ".pc-light"]));
  });

  it("follow the mode on a part of the page, inside a theme or not", () => {
    for (const rule of [
      ":root, .pc-light { --pc-when-light: initial; --pc-when-dark: ; --pc-scheme: light; }",
      ".dark { --pc-when-light: ; --pc-when-dark: initial; --pc-scheme: dark;",
      "[data-pc-theme], :where([data-pc-theme]) .dark, :where(.dark, [data-pc-theme]) .pc-light { --color-pc-canvas:",
      "[data-pc-theme] { --pc-card-radius: var(--radius-pc-xl); font-family: var(--pc-font); }",
      ":root[data-pc-theme] { font-family: var(--pc-font, var(--default-font-family,",
    ])
      expect(flat).toContain(rule);
  });

  it("shape glass, overlines and the rail", async () => {
    const { build } = await compile(`${css}\n@tailwind utilities;`);
    const output = build(["shadow-pc-glass", "pc-overline", "pc-icon-rail-scheme"]);

    expect(output).toContain("calc(var(--pc-depth) * 40px)");
    expect(output).toContain("text-transform: var(--pc-overline-case);");
    expect(output).toContain("--pc-when-light: var(--pc-rail-page, var(--pc-page-when-light));");
  });
});

it("keeps a compact table compact when it carries a theme itself", () => {
  expect(css).toContain('table[data-pc-density="compact"] {');
});

it("lets an app's own row fill win on a selected row", async () => {
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const output = build(["[--pc-row-fill:red]", "pc-table-row-selected"]);

  expect(output.indexOf("--pc-row-fill: red")).toBeGreaterThan(
    output.indexOf(".pc-table-row-selected"),
  );
});

describe("spacing that depends on content", () => {
  it("wraps a segmented control only in a narrow container, and collapses an empty table state", async () => {
    const { build } = await compile(`${css}
@tailwind utilities;`);
    const output = build(["pc-segmented", "pc-table-state"]).replace(/\s+/g, " ");

    expect(output).toMatch(
      /\.pc-segmented \{ display: inline-flex; flex-wrap: wrap; flex-shrink: 0; width: max-content; max-width: 100%;[^}]* \+ 0\.5lh\) \);[^}]* @media \(width < 24rem\) \{ flex-shrink: 1; \}/,
    );
    expect(output).toMatch(/\.pc-table-state \{ [^&]*&:where\(:not\(:empty\)\) \{ padding:/);
  });
});

it.each(["--color-*", "--color-pc-primary"])("builds in an app that resets %s", async (name) => {
  const { build } = await compile(`${css}\n@theme { ${name}: initial; }\n@tailwind utilities;`);
  expect(build(["pc-button"])).toContain(".pc-button");
});

describe("motion", () => {
  it("animates entry only when the user has not asked for reduced motion", async () => {
    const { build } = await compile(`${css}\n@tailwind utilities;`);
    const output = build(["motion-safe:animate-pc-enter"]).replace(/\s+/g, " ");

    expect(output).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{ \.motion-safe\\:animate-pc-enter \{ animation: var\(--animate-pc-enter\); \} \}/,
    );
    expect(output).toMatch(
      /@keyframes pc-enter \{ from \{ opacity: 0; translate: 0 0\.5rem; \} \}/,
    );
  });
});

describe("button geometry", () => {
  it.each(["--pc-py", "--pc-px", "--pc-pill", "--pc-r"])(
    "registers %s as an inherited length",
    (name) => {
      expect(css).toMatch(
        new RegExp(`@property ${name} \\{\\s*syntax: "<length>";\\s*inherits: true;`),
      );
    },
  );

  it("derives the pill from --pc-py and gives each end part its own edge", async () => {
    const { build } = await compile(`${css}\n@tailwind utilities;`);
    const output = build(["pc-button"]).replace(/\s+/g, " ");
    const radius = "min(var(--pc-r), var(--pc-pill))";

    for (const block of [
      "--pc-py: calc(0.5em * var(--pc-density)); --pc-px: 1em; --pc-pill: calc(var(--pc-py) + 0.5lh); --pc-r: var(--pc-control-radius, var(--pc-pill));",
      "gap: max(var(--pc-py), var(--pc-px) - (1lh - 1cap) / 2); padding: var(--pc-py) var(--pc-px); border-radius: var(--pc-r);",
      "@supports not (width: 1cap) { gap: max(var(--pc-py), var(--pc-px) - (1lh - 0.7em) / 2); }",
      '& > [data-part="icon"] { --pc-end: calc(var(--pc-py) - var(--pc-px)); display: inline-flex; flex-shrink: 0; width: 1lh; height: 1lh; }',
      `& > [data-part="label"] { --pc-end: calc( ${radius} * ${radius} * (1 - pi / 4) / var(--pc-pill) ); }`,
      `@supports not (width: calc(1px * 1px / 1px)) { & > [data-part="label"] { --pc-end: calc((1 - pi / 4) * ${radius}); } }`,
    ]) {
      expect(output).toContain(block);
    }
  });
});

describe("forced colours", () => {
  it("gives glass an opaque fill and an edge when the system forces colours", async () => {
    const { build } = await compile(`${css}\n@tailwind utilities;`);
    const output = build(["pc-glass"]).replace(/\s+/g, " ");

    expect(output).toContain(
      "@media (forced-colors: active) { border: 1px solid CanvasText; background-color: Canvas; backdrop-filter: none; }",
    );
  });
});

it("has a rule for every pc class the components put on", async () => {
  const { build } = await compile(`${css}\n@tailwind utilities;`);
  const sources = readdirSync("src").filter((file) => /^(?!.*\.test).*\.tsx$/.test(file));
  const classes = new Set(
    sources.flatMap((file) =>
      readFileSync(`src/${file}`, "utf8").match(/(?<=["\s])pc-[a-z-]+(?=["\s])/g),
    ),
  );
  const missing = [...classes].filter((name) => name && !build([name]).includes(`.${name}`));

  expect(missing).toEqual([]);
});
