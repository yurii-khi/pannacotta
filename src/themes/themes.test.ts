// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { compile } from "tailwindcss";
import { declarations, describeContrast } from "../../test/contrast";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = read("../tokens.css");
const files = readdirSync(new URL(".", import.meta.url)).filter((file) => file.endsWith(".css"));

const names = (css: string, pattern: RegExp) =>
  new Set([...css.matchAll(pattern)].map(([, name]) => name as string));

const block = (css: string, opening: string) => {
  const start = css.indexOf(opening) + opening.length;
  return css.slice(start, css.indexOf("}", start));
};

const declared = names(tokens, /(--[\w-]+):/g);
const root = names(block(tokens, "  :root {"), /(--[\w-]+):/g);
const derived = ["--pc-card-radius", "--pc-shadow", "--pc-rim", "--pc-rim-on-color"];
const required = [
  ...names(tokens, /(--(?:radius|blur|text)-pc-[\w-]+):/g),
  ...[...root].filter((name) => !derived.includes(name)),
  ...[...names(tokens, /var\((--pc-[\w-]+)/g)].filter(
    (name) => !declared.has(name) && name !== "--pc-table-pinned",
  ),
].sort();

function palette(css: string, mode: "light" | "dark") {
  const colours = [...declarations(css)].flatMap(([name, value]) =>
    name.endsWith(`-${mode}`) ? [[name.slice(0, -mode.length - 1), value] as const] : [],
  );
  return new Map([...declarations(block(tokens, "@theme {")), ...colours]);
}

describe.each(files)("%s", (file) => {
  const css = read(file);
  const name = file.replace(".css", "");

  it("sets every token and nothing else, on its own data-pc-theme", () => {
    expect([...names(css, /(--[\w-]+):/g)].sort()).toEqual(required);
    expect(names(css, /^ {2}(\S.*) \{$/gm)).toEqual(new Set([`[data-pc-theme="${name}"]`]));
  });

  describeContrast(`${name} light`, palette(css, "light"));
  describeContrast(`${name} dark`, palette(css, "dark"));
});

describe("default.css", () => {
  const css = declarations(read("default.css"));
  const base = declarations(block(tokens, "@theme {") + block(tokens, "  :root {"));
  const dark = new Map([...base, ...declarations(block(tokens, "  .dark {"))]);
  const mapping = tokens.slice(tokens.indexOf("  [data-pc-theme],"));

  it("repeats the library's own values", () => {
    for (const [name, value] of css) {
      const [, token = name, mode] = /^(.+)-(light|dark)$/.exec(name) ?? [];
      const own = (mode === "dark" ? dark : base).get(token);
      if (own !== undefined) expect(value, name).toBe(own);
      else if (mode) expect(value, name).toBe("initial");
    }
  });

  it("matches what a partial theme falls back to in dark mode", () => {
    for (const [, name, value] of mapping.matchAll(
      /var\(--pc-(?!when-)([\w-]+)-dark, (.+)\)\);/g,
    )) {
      const expected =
        name === "scrim" ? "theme(--color-pc-scrim, initial)" : dark.get(`pc-${name}`);
      expect(value, name).toBe(expected);
    }
  });
});

it("gives a theme's light mode the app's own @theme colours where the theme sets none", async () => {
  const { build } = await compile(
    `${tokens}\n@theme { --color-pc-primary: rebeccapurple; }\n@tailwind utilities;`,
  );
  const css = build(["bg-pc-primary"]);

  expect(css).toContain("--color-pc-primary: rebeccapurple;");
  expect(css).toContain("var(--pc-primary-light, rebeccapurple)");
});

it("publishes every theme", () => {
  const { exports, files: published } = JSON.parse(read("../../package.json")) as {
    exports: Record<string, unknown>;
    files: string[];
  };

  for (const file of files) expect(exports[`./themes/${file}`]).toBe(`./src/themes/${file}`);
  expect(published).toContain("src/themes/*.css");
});
