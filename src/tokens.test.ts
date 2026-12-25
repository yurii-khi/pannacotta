// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { compile } from "tailwindcss";

const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");

type Rgba = [r: number, g: number, b: number, a: number];

function block(selector: string): string {
  const open = css.indexOf(`${selector} {`);
  if (open < 0) throw new Error(`No ${selector} block in tokens.css`);
  const start = css.indexOf("{", open) + 1;
  const end = css.indexOf("}", start);
  return css.slice(start, end);
}

function declarations(source: string): Map<string, string> {
  return new Map(
    [...source.matchAll(/--(?:color-)?([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name as string,
      (value as string).trim(),
    ]),
  );
}

const light = declarations(block("@theme") + block(":root"));
const dark = new Map([...light, ...declarations(block(".dark"))]);

function resolve(theme: Map<string, string>, name: string): Rgba {
  const value = theme.get(name);
  if (!value) throw new Error(`Unknown token --color-${name}`);
  const ref = /^var\(--color-([\w-]+)\)$/.exec(value);
  if (ref) return resolve(theme, ref[1] as string);
  const oklch = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(value);
  if (!oklch) throw new Error(`Unparsed colour ${value}`);
  const [l, c, h, a = "1"] = oklch.slice(1);
  return [...oklchToSrgb(Number(l), Number(c), Number(h)), Number(a)];
}

function oklchToSrgb(l: number, c: number, hue: number): [number, number, number] {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const lms = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ] as const;
  const linear = [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ];
  const [r, g, bl] = linear.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  });
  return [r as number, g as number, bl as number];
}

function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (i: 0 | 1 | 2) => top[i] * top[3] + bottom[i] * (1 - top[3]);
  return [mix(0), mix(1), mix(2), 1];
}

function luminance([r, g, b]: Rgba): number {
  const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(fg: Rgba, bg: Rgba): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const solidSurfaces = ["canvas", "surface", "inset", "raised"];
const signals = ["primary", "success", "warning", "danger", "info"];
const textOn = (backdrops: string[]) =>
  ["fg", "fg-muted"].flatMap((text) => backdrops.map((backdrop) => [text, backdrop]));

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme meets WCAG AA", (_, theme) => {
  const t = (name: string) => resolve(theme, `pc-${name}`);

  it.each(textOn(solidSurfaces))("%s on %s", (text, bg) => {
    expect(contrast(t(text), t(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(textOn([...solidSurfaces, ...signals]))("%s on glass over %s", (text, bg) => {
    expect(contrast(t(text), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["fg", "fg-muted", "danger"])("%s on a selected table row", (text) => {
    const [red, green, blue] = t("primary");
    expect(contrast(t(text), over([red, green, blue, 0.12], t("surface")))).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each(textOn(solidSurfaces))("%s in a code block on %s", (text, bg) => {
    const [red, green, blue] = t("fg");
    expect(contrast(t(text), over([red, green, blue, 0.05], t(bg)))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(signals.map((signal) => [`on-${signal}`, signal]))("%s on %s", (text, fill) => {
    expect(contrast(t(text), t(fill))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["success", "warning", "danger"])("window dot glyph on %s under the gloss", (fill) => {
    expect(contrast(t(`on-${fill}`), over(t("rim-on-color"), t(fill)))).toBeGreaterThanOrEqual(3);
  });

  it.each(solidSurfaces)("danger text on %s, solid and under glass", (bg) => {
    expect(contrast(t("danger"), t(bg))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t("danger"), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(
    ["fg-muted", "primary", "danger"].flatMap((edge) => solidSurfaces.map((bg) => [edge, bg])),
  )("%s control edge on %s, solid and under glass", (edge, bg) => {
    expect(contrast(t(edge), t(bg))).toBeGreaterThanOrEqual(3);
    expect(contrast(t(edge), over(t("glass"), t(bg)))).toBeGreaterThanOrEqual(3);
  });
});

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

describe("spacing that depends on content", () => {
  it("wraps a segmented control only in a narrow container, and collapses an empty table state", async () => {
    const { build } = await compile(`${css}
@tailwind utilities;`);
    const output = build(["pc-segmented", "pc-table-state"]).replace(/\s+/g, " ");

    expect(output).toMatch(
      /\.pc-segmented \{ display: inline-flex; flex-wrap: wrap; flex-shrink: 0; width: max-content; max-width: 100%;[^}]* \+ 0\.5lh\);[^}]* @media \(width < 24rem\) \{ flex-shrink: 1; \}/,
    );
    expect(output).toMatch(/\.pc-table-state \{ [^&]*&:where\(:not\(:empty\)\) \{ padding:/);
  });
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
      "--pc-pill: calc(var(--pc-py) + 0.5lh); --pc-r: var(--pc-pill);",
      "gap: max(var(--pc-py), var(--pc-px) - (1lh - 1cap) / 2); padding: var(--pc-py) var(--pc-px); border-radius: var(--pc-r);",
      "@supports not (width: 1cap) { gap: max(var(--pc-py), var(--pc-px) - (1lh - 0.7em) / 2); }",
      '& > [data-part="icon"] { --pc-edge: calc(var(--pc-py) - var(--pc-px)); display: inline-flex; flex-shrink: 0; width: 1lh; height: 1lh; }',
      `& > [data-part="label"] { --pc-edge: calc( ${radius} * ${radius} * (1 - pi / 4) / var(--pc-pill) ); }`,
      `@supports not (width: calc(1px * 1px / 1px)) { & > [data-part="label"] { --pc-edge: calc((1 - pi / 4) * ${radius}); } }`,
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
