export type ReadOut = {
  role: string;
  name: string;
  description: string;
  text: string;
  hidden: boolean;
  states: [name: string, value: string][];
};

const inputRoles: Record<string, string> = {
  checkbox: "checkbox",
  search: "searchbox",
  date: "date field",
  number: "spinbutton",
  text: "textbox",
};

const tagRoles: Record<string, string> = {
  a: "link",
  button: "button",
  caption: "caption",
  dialog: "dialog",
  nav: "navigation",
  section: "region",
  select: "combobox",
  table: "table",
  tbody: "rowgroup",
  td: "cell",
  textarea: "textbox",
  tfoot: "rowgroup",
  thead: "rowgroup",
  tr: "row",
};

const namedByContent = new Set([
  "button",
  "cell",
  "columnheader",
  "link",
  "row",
  "rowheader",
  "tab",
  "treeitem",
]);

const ariaStates = [
  "pressed",
  "selected",
  "current",
  "expanded",
  "sort",
  "busy",
  "disabled",
  "haspopup",
  "orientation",
];

function roleOf(element: Element) {
  const explicit = element.getAttribute("role");
  if (explicit) return explicit;
  if (element instanceof HTMLInputElement) return inputRoles[element.type] ?? "textbox";
  if (element.tagName === "TH")
    return element.getAttribute("scope") === "row" ? "rowheader" : "columnheader";
  return tagRoles[element.tagName.toLowerCase()] ?? "";
}

function spoken(node: Node): string {
  if (node instanceof Text) return node.data;
  if (!(node instanceof HTMLElement)) return "";
  if (node.hidden || node.getAttribute("aria-hidden") === "true") return "";
  if (node instanceof HTMLSelectElement) return "";
  const label = node.getAttribute("aria-label");
  if (label) return ` ${label} `;
  const inside = [...node.childNodes].map(spoken).join("");
  return /^(SPAN|B|A)$/.test(node.tagName) ? inside : ` ${inside} `;
}

const tidy = (text: string) => text.replace(/\s+/g, " ").trim();

const textOf = (element: Element) => tidy([...element.childNodes].map(spoken).join(""));

function textOfIds(element: Element, attribute: string) {
  const ids = element.getAttribute(attribute)?.split(" ") ?? [];
  const found = ids.flatMap((id) => document.getElementById(id) ?? []);
  return tidy(found.map((target) => tidy(spoken(target)) || textOf(target)).join(" "));
}

function labelsOf(element: Element) {
  const labelled =
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement;
  if (!labelled) return "";
  return tidy([...(element.labels ?? [])].map((label) => textOf(label)).join(" "));
}

function nameOf(element: Element, role: string) {
  const caption = element instanceof HTMLTableElement ? element.caption : null;
  return (
    textOfIds(element, "aria-labelledby") ||
    element.getAttribute("aria-label") ||
    labelsOf(element) ||
    (caption && textOf(caption)) ||
    (namedByContent.has(role) ? textOf(element) : "")
  );
}

function fieldStates(element: Element): ReadOut["states"] {
  if (element instanceof HTMLInputElement && element.type === "checkbox")
    return [["checked", element.indeterminate ? "mixed" : String(element.checked)]];
  if (element instanceof HTMLDialogElement) return [["open", String(element.open)]];
  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  )
    return [
      ["value", element.value || "empty"],
      ...(element.required ? [["required", "true"] as [string, string]] : []),
      ...(element.getAttribute("aria-invalid") === "true"
        ? [["invalid", "true"] as [string, string]]
        : []),
    ];
  return [];
}

function progress(element: Element): ReadOut["states"] {
  const now = element.getAttribute("aria-valuenow");
  if (now === null) return [];
  const text = element.getAttribute("aria-valuetext");
  return [["value", text ?? `${now} of ${element.getAttribute("aria-valuemax")}`]];
}

export function readOut(element: Element): ReadOut {
  const role = roleOf(element);
  const name = nameOf(element, role);
  const text = textOf(element);
  const aria = ariaStates.flatMap((state): ReadOut["states"] => {
    const value = element.getAttribute(`aria-${state}`);
    return value === null ? [] : [[state, value]];
  });
  return {
    role,
    name,
    description: textOfIds(element, "aria-describedby"),
    text: name ? "" : text,
    hidden: element.closest("[aria-hidden=true]") !== null || !(role || text),
    states: [...fieldStates(element), ...progress(element), ...aria],
  };
}
