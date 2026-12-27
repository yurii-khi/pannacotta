import { createElement } from "react";
import type { ComponentType } from "react";
import { entryOf, isComponent } from "./catalogue";
import type { ComponentName } from "./catalogue";

const texts = import.meta.glob<string>(["./app/*.tsx", "./examples/*.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
});

const examples = import.meta.glob<ComponentType>("./examples/*.tsx", {
  import: "default",
  eager: true,
});

const attribute = (mark: string) => `data-inspect="${mark}"`;

const holds = (text: string, name: string) =>
  text.includes(attribute(name)) || text.includes(`data-inspect="${name}/`);

const withoutMarks = (text: string) => text.replace(/\s+data-inspect="[^"]+"/g, "");

export function markOf(element: Element) {
  return element.getAttribute("data-inspect") ?? "";
}

export function nameOf(element: Element): ComponentName | undefined {
  const [name = ""] = markOf(element).split("/");
  return isComponent(name) ? name : undefined;
}

export function closestPart(node: EventTarget | null) {
  return node instanceof Element ? node.closest<HTMLElement>("[data-inspect]") : null;
}

export function findPart(root: Element | null, name: string) {
  const parts = root?.querySelectorAll<HTMLElement>(
    `[data-inspect="${name}"], [data-inspect^="${name}/"]`,
  );
  return [...(parts ?? [])].find((part) => !part.matches("div:empty")) ?? null;
}

export function subjectOf(part: HTMLElement, name: ComponentName) {
  const { reads } = entryOf(name);
  if (!reads) return part;
  return part.querySelector<HTMLElement>(reads) ?? document.querySelector<HTMLElement>(reads);
}

export function exampleOf(name: string) {
  const path = Object.keys(examples).find((file) => holds(texts[file] ?? "", name));
  const example = path && examples[path];
  return example ? createElement(example, { key: path }) : null;
}

function endOnLine(line: string, closer: string) {
  if (closer !== "/>") return line.lastIndexOf(closer);
  let depth = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === "{") depth++;
    else if (line[i] === "}") depth = Math.max(0, depth - 1);
    else if (depth === 0 && line.startsWith("/>", i)) return i;
  }
  return -1;
}

function endOf(text: string, start: number, name: string) {
  const line = text.slice(text.lastIndexOf("\n", start) + 1);
  const indent = /^ */.exec(line)?.[0] ?? "";
  const [first = ""] = text.slice(start).split("\n");
  const closers = name === "toast" ? ["})"] : [`</${name}>`, "/>"];
  for (const closer of closers) {
    const at = endOnLine(first, closer);
    if (at >= 0) return start + at + closer.length;
  }
  const ends = closers
    .map((closer) => ({ closer, at: text.indexOf(`\n${indent}${closer}`, start) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at);
  const [end] = ends;
  return end ? end.at + 1 + indent.length + end.closer.length : text.length;
}

export function cutPart(text: string, mark: string) {
  const [name = ""] = mark.split("/");
  const at = text.indexOf(attribute(mark));
  const opening = name === "toast" ? "toast({" : `<${name}`;
  const before = text.lastIndexOf("<", at);
  const carriesMark = new RegExp(`^<${name}\\b`).test(text.slice(before));
  const after = text.indexOf(opening, at);
  const start = carriesMark ? before : after >= 0 ? after : text.indexOf(opening);
  const indent = start - (text.lastIndexOf("\n", start) + 1);
  const part = text.slice(start, endOf(text, start, name));
  return withoutMarks(part).replaceAll(`\n${" ".repeat(indent)}`, "\n");
}

export function codeOf(mark: string) {
  const [name = ""] = mark.split("/");
  const [path, text] = Object.entries(texts).find(([, body]) => body.includes(attribute(mark))) ?? [
    "",
    "",
  ];
  return {
    file: path.split("/").at(-1) ?? "",
    whole: withoutMarks(text).trimEnd(),
    part: `import { ${name} } from "pannacotta";\n\n${cutPart(text, mark)}`,
  };
}
