import { readFileSync } from "node:fs";
import { compile } from "tailwindcss";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

const probes = [
  ...["rounded-none", "rounded-[3px]", "rounded-pc-xl", "rounded-full"],
  ...["p-0", "p-[3px]", "px-0", "px-20", "py-0", "py-20", "ps-0", "pe-20", "pt-0", "pb-20"],
  ...["gap-0", "gap-20", "gap-x-0", "gap-y-20"],
  ...["size-0", "size-20", "w-0", "w-20", "w-full", "h-0", "h-20"],
  ...["min-w-0", "min-w-20", "max-w-0", "max-w-xs"],
  ...["text-[3px]", "text-xs", "text-lg", "text-pc-label", "text-pc-title"],
];

const sides: Record<string, string[]> = {
  padding: ["top", "end", "bottom", "start"],
  "padding-inline": ["start", "end"],
  "padding-block": ["top", "bottom"],
  "padding-inline-start": ["start"],
  "padding-inline-end": ["end"],
  "padding-top": ["top"],
  "padding-bottom": ["bottom"],
};

function targets(property: string) {
  if (property in sides) return (sides[property] as string[]).map((side) => `padding-${side}`);
  if (property === "gap") return ["row-gap", "column-gap"];
  if (property === "border-radius") return [property];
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
      if (sets.length && selector.startsWith(".") && !/@|::|[^\\]>|:focus/.test(selector)) {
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

/** The size, spacing, radius and text classes that would not beat the element's own when added to it. */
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
