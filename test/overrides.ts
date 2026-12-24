import { readFileSync } from "node:fs";
import { compile } from "tailwindcss";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

const probes = [
  ...["rounded-none", "rounded-[3px]", "rounded-pc-xl", "rounded-full"],
  ...["rounded-s-none", "rounded-e-none", "rounded-t-[3px]", "rounded-b-[3px]"],
  ...["m-0", "m-20", "mx-0", "my-0", "ms-0", "me-0", "mt-0", "mb-0", "-mb-20"],
  ...[
    "p-0",
    "p-[3px]",
    "px-0",
    "px-20",
    "py-0",
    "py-20",
    "ps-0",
    "pe-20",
    "pt-0",
    "pb-20",
    "pl-0",
    "pr-20",
  ],
  ...["gap-0", "gap-20", "gap-x-0", "gap-y-20"],
  ...["size-0", "size-20", "w-0", "w-20", "w-full", "h-0", "h-20"],
  ...["min-w-0", "min-w-20", "max-w-0", "max-w-xs", "min-h-0", "min-h-20", "max-h-0", "max-h-20"],
  ...["text-[3px]", "text-xs", "text-lg", "text-pc-label", "text-pc-title"],
];

const sides: Record<string, string[]> = {
  "": ["top", "end", "bottom", "start"],
  "-inline": ["start", "end"],
  "-block": ["top", "bottom"],
  "-inline-start": ["start"],
  "-inline-end": ["end"],
  "-left": ["start"],
  "-right": ["end"],
  "-top": ["top"],
  "-bottom": ["bottom"],
};

const corners: Record<string, string[]> = {
  "": ["top-start", "top-end", "bottom-end", "bottom-start"],
  "-start-start": ["top-start"],
  "-start-end": ["top-end"],
  "-end-end": ["bottom-end"],
  "-end-start": ["bottom-start"],
  "-top-left": ["top-start"],
  "-top-right": ["top-end"],
  "-bottom-right": ["bottom-end"],
  "-bottom-left": ["bottom-start"],
};

function targets(property: string) {
  const [, box, side = ""] = /^(padding|margin)(-.+)?$/.exec(property) ?? [];
  if (box) return (sides[side] ?? []).map((name) => `${box}-${name}`);
  const [radius, corner = ""] = /^border(-.+)?-radius$/.exec(property) ?? [];
  if (radius) return (corners[corner] ?? []).map((name) => `radius-${name}`);
  if (property === "gap") return ["row-gap", "column-gap"];
  return /^((min|max)-)?(width|height)$|^(row|column)-gap$|^font-size$/.test(property)
    ? [property]
    : [];
}

type Rule = { name: string; raised: boolean; sets: Set<string> };

function parse(css: string): Rule[] {
  const rules: Rule[] = [];
  const open: string[] = [];
  let text = "";
  for (const char of css) {
    if (char === "{") {
      open.push(text.trim());
      text = "";
    } else if (char === ";" || char === "}") {
      const [property = ""] = text.trim().split(":");
      const selector = open.join(" ");
      const sets = targets(property);
      if (sets.length && selector.startsWith(".") && !/@|::|[^\\]>/.test(selector)) {
        const raised = open.length > 1 && !/^\S+ &:where\(/.test(selector);
        const name = (/^\.((?:\\.|[^\s:\\])+)/.exec(selector)?.[1] ?? "").replaceAll("\\", "");
        const last = rules.at(-1);
        if (last?.name === name && last.raised === raised)
          sets.forEach((set) => last.sets.add(set));
        else rules.push({ name, raised, sets: new Set(sets) });
      }
      text = "";
      if (char === "}") open.pop();
    } else text += char;
  }
  return rules;
}

export async function losingOverrides(element: Element | null | undefined) {
  if (!element) throw new Error("No element to override");
  const own = new Set(element.classList);
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  const rules = parse(build([...own, ...probes]));
  return probes.filter((probe) => {
    if (own.has(probe)) return false;
    const at = rules.findIndex(({ name }) => name === probe);
    const sets = rules[at]?.sets;
    if (!sets) throw new Error(`Tailwind did not build ${probe}`);
    return rules.some(
      (rule, index) =>
        own.has(rule.name) &&
        (rule.raised || index > at) &&
        [...rule.sets].some((s) => sets.has(s)),
    );
  });
}
