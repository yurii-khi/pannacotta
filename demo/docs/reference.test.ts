// @vitest-environment node
import { readReference } from "./reference";
import type { Reference } from "./reference";

let reference: Reference;

beforeAll(() => {
  reference = readReference(process.cwd());
}, 60_000);

function props(part: string) {
  return Object.fromEntries(
    reference.parts.find(({ name }) => name === part)?.props.map((prop) => [prop.name, prop]) ?? [],
  );
}

it("lists only the props a component adds to its element", () => {
  expect(Object.keys(props("Button"))).toEqual([
    "children",
    "variant",
    "size",
    "iconStart",
    "iconEnd",
    "loading",
    "href",
    "render",
  ]);
  expect(Object.keys(props("Table"))).toContain("selectionFollowsFocus");
  expect(props("TableBody")).toEqual({});
});

it("spells out the choices behind a named type, with the default", () => {
  expect(props("Button").variant).toEqual({
    name: "variant",
    type: '"primary" | "secondary" | "ghost" | "danger"',
    need: "optional",
    fallback: '"secondary"',
  });
});

it("finds defaults behind the floating wrapper", () => {
  expect(props("Tooltip").delay?.fallback).toBe("400");
});

it("tells required props from alternatives", () => {
  expect(props("IconButton").label?.need).toBe("required");
  expect(props("Dialog").open?.need).toBe("required");
  for (const name of ["label", "aria-label", "aria-labelledby"])
    expect(props("TextField")[name]?.need).toBe("one of");
  expect(props("NavItem").href?.need).toBe("optional");
});

it("takes the install steps from the README", () => {
  expect(reference.install).toMatch(/^npm install .+\.tgz$/);
  expect(reference.stylesheet).toContain('@import "pannacotta/tokens.css";');
});
