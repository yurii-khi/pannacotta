export type Focused = { role: string; name: string; states: string[] };

export type Reading = {
  keys: string[];
  effect: string;
  focused: Focused | null;
  live: string;
};

const implicitRoles = [
  ["button", "button"],
  ["a[href]", "link"],
  ["input[type=checkbox]", "checkbox"],
  ["input[type=search]", "searchbox"],
  ["select:not([multiple])", "combobox"],
  ["dialog", "dialog"],
  ["tr", "row"],
] as const;

const namedByContent = new Set(["button", "link", "row", "treeitem"]);

function roleOf(element: Element) {
  return (
    element.getAttribute("role") ??
    implicitRoles.find(([selector]) => element.matches(selector))?.[1] ??
    null
  );
}

function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (
    !(node instanceof Element) ||
    node.matches("[aria-hidden=true], [hidden], svg, input, select")
  )
    return "";
  const text = node.getAttribute("aria-label") ?? [...node.childNodes].map(textOf).join("");
  return getComputedStyle(node).display === "inline" ? text : ` ${text} `;
}

const tidy = (text: string) => text.replace(/\s+/g, " ").trim();

function referenced(element: Element, attribute: string) {
  const ids = element.getAttribute(attribute)?.split(/\s+/) ?? [];
  return tidy(
    ids
      .map((id) => document.getElementById(id))
      .map((target) => (target ? textOf(target) : ""))
      .join(" "),
  );
}

export function nameOf(element: Element) {
  const labels =
    element instanceof HTMLInputElement || element instanceof HTMLSelectElement
      ? [...(element.labels ?? [])]
      : [];
  return (
    referenced(element, "aria-labelledby") ||
    tidy(element.getAttribute("aria-label") ?? "") ||
    tidy(labels.map(textOf).join(" ")) ||
    (namedByContent.has(roleOf(element) ?? "") ? tidy(textOf(element)) : "") ||
    tidy(element.getAttribute("title") ?? "")
  );
}

const quoted = (element: Element) => {
  const name = nameOf(element);
  return name ? `“${name}”` : `an unnamed ${roleOf(element) ?? "element"}`;
};

function checkedState(element: Element) {
  if (!(element instanceof HTMLInputElement) || element.type !== "checkbox") return null;
  if (element.indeterminate) return "partly checked";
  return element.checked ? "checked" : "not checked";
}

function valueState(element: Element) {
  if (element instanceof HTMLSelectElement) return element.selectedOptions[0]?.text ?? "";
  if (element instanceof HTMLInputElement && element.type !== "checkbox") return element.value;
  return null;
}

function pickerState(element: Element) {
  if (!(element instanceof HTMLSelectElement)) return [];
  if (!globalThis.CSS?.supports?.("selector(:open)")) return ["open or closed unknown"];
  return [element.matches(":open") ? "expanded" : "collapsed"];
}

const booleanStates = [
  ["aria-expanded", "expanded", "collapsed"],
  ["aria-selected", "selected", "not selected"],
  ["aria-pressed", "pressed", "not pressed"],
  ["aria-disabled", "unavailable", null],
  ["aria-busy", "busy", null],
] as const;

function treePlace(element: Element) {
  let level = 1;
  for (
    let parent = element.parentElement?.closest("[role=treeitem], [role=tree]");
    parent?.matches("[role=treeitem]");
    parent = parent.parentElement?.closest("[role=treeitem], [role=tree]")
  )
    level += 1;
  const siblings = [...(element.parentElement?.children ?? [])].filter((other) =>
    other.matches("[role=treeitem]:not([hidden])"),
  );
  return [`level ${level}`, `${siblings.indexOf(element) + 1} of ${siblings.length}`];
}

function rowPlace(element: Element) {
  const index = element.getAttribute("aria-rowindex");
  const count = element.closest("[aria-rowcount]")?.getAttribute("aria-rowcount");
  return index && count ? [`row ${index} of ${count}`] : [];
}

function statesOf(element: Element, role: string | null) {
  const states: string[] = [];
  const checked = checkedState(element);
  if (checked) states.push(checked);
  for (const [attribute, on, off] of booleanStates) {
    const value = element.getAttribute(attribute);
    if (value === "true") states.push(on);
    if (value === "false" && off) states.push(off);
  }
  states.push(...pickerState(element));
  const value = valueState(element);
  if (value !== null) states.push(value ? `value “${value}”` : "empty");
  if (element.getAttribute("aria-haspopup") === "dialog") states.push("opens a dialog");
  const sort = element.closest("[aria-sort]")?.getAttribute("aria-sort");
  if (sort) states.push(`column sorted ${sort}`);
  if (role === "treeitem") states.push(...treePlace(element));
  if (role === "row") states.push(...rowPlace(element));
  const description =
    element.getAttribute("aria-description") || referenced(element, "aria-describedby");
  if (description) states.push(`described as “${description}”`);
  return states;
}

export function describe(element: Element | null): Focused | null {
  if (!element || element === document.body || element === document.documentElement) return null;
  const role = roleOf(element);
  return {
    role: role ?? `unknown role (${element.localName})`,
    name: nameOf(element),
    states: statesOf(element, role),
  };
}

function spoken(element: Element | null) {
  const focused = describe(element);
  return focused ? [`“${focused.name}”`, ...focused.states].join(", ") : "";
}

const watched =
  "[aria-expanded], [aria-selected], [aria-sort], [aria-pressed], [aria-busy], input, select, th, [role=dialog]";

type Mark = Record<"expanded" | "selected" | "sort" | "pressed" | "busy" | "value", string | null>;

type Snapshot = {
  focus: Element | null;
  focusText: string;
  marks: Map<Element, Mark>;
  dialogs: Map<Element, string>;
};

function snapshot(): Snapshot {
  const marks = new Map<Element, Mark>();
  const dialogs = new Map<Element, string>();
  for (const element of document.querySelectorAll(watched)) {
    if (element.matches("[role=dialog]")) dialogs.set(element, quoted(element));
    marks.set(element, {
      expanded: element.getAttribute("aria-expanded"),
      selected: element.getAttribute("aria-selected"),
      sort: element.getAttribute("aria-sort"),
      pressed: element.getAttribute("aria-pressed"),
      busy: element.getAttribute("aria-busy"),
      value: checkedState(element) ?? valueState(element),
    });
  }
  const focus = document.activeElement;
  return { focus, focusText: spoken(focus), marks, dialogs };
}

const isRow = (element: Element) => roleOf(element) === "row";

type Effect = { verb: string; element?: Element | null; rest?: string };

function rowEffects(verb: string, rows: Element[]): Effect[] {
  if (rows.length > 1) return [{ verb, rest: `${rows.length} rows` }];
  return rows.map((element) => ({ verb, element }));
}

function focusEffects(before: Element | null, after: Element | null): Effect[] {
  if (before === after) return [];
  return [
    describe(after) ? { verb: "moved to", element: after } : { verb: "left nothing focused" },
  ];
}

function effectsBetween(before: Snapshot, after: Snapshot): Effect[] {
  const changed = (key: keyof Mark) =>
    [...after.marks]
      .filter(([element, mark]) => {
        const old = before.marks.get(element);
        return old && old[key] !== mark[key];
      })
      .map(([element, mark]) => ({ element, now: mark[key] }));

  const selections = changed("selected");
  const rows = selections.filter(({ element }) => isRow(element));
  const rowsNow = (now: string) =>
    rows.filter((row) => row.now === now).map(({ element }) => element);

  const effects: Effect[] = [
    ...changed("expanded")
      .filter(({ element }) => !element.matches("[aria-haspopup]"))
      .map(({ element, now }) => ({ verb: now === "true" ? "opened" : "closed", element })),
    ...selections
      .filter(({ element, now }) => !isRow(element) && now === "true")
      .map(({ element }) => ({ verb: "selected", element })),
    ...rowEffects("selected", rowsNow("true")),
    ...rowEffects("unselected", rowsNow("false")),
    ...changed("busy")
      .filter(({ now }) => now === "true")
      .map(({ element }) => ({ verb: "marked busy", element })),
    ...changed("sort")
      .filter(({ now }) => now)
      .map(({ element, now }) => ({
        verb: "sorted by",
        rest: `“${tidy(textOf(element))}”, ${now}`,
      })),
    ...changed("pressed")
      .filter(({ now }) => now === "true")
      .map(({ element }) => ({ verb: "switched to", element })),
    ...changed("value")
      .filter(({ element }) => rows.length === 0 || !element.closest("[role=grid]"))
      .map(({ element, now }) => ({ verb: `set ${quoted(element)} to`, rest: now || "empty" })),
    ...[...after.dialogs]
      .filter(([dialog]) => !before.dialogs.has(dialog))
      .map(([, name]) => ({ verb: "opened the dialog", rest: name })),
    ...[...before.dialogs]
      .filter(([dialog]) => !after.dialogs.has(dialog))
      .map(([, name]) => ({ verb: "closed the dialog", rest: name })),
    ...focusEffects(before.focus, after.focus),
  ];
  const renamed = effects.length === 0 && before.focusText !== after.focusText;
  return renamed ? [{ verb: "focused element is now", rest: after.focusText }] : effects;
}

function sentence(effects: Effect[]) {
  if (effects.length === 0) return "No change in focus or state";
  const named = effects.filter(({ element }) => element);
  const phrases = effects
    .filter(
      (effect) =>
        named.find(({ element }) => element === effect.element) === effect || !effect.element,
    )
    .map(({ verb, element, rest }) => {
      if (!element) return [verb, rest].filter(Boolean).join(" ");
      const verbs = named.filter((other) => other.element === element).map((other) => other.verb);
      return `${verbs.join(" and ")} ${quoted(element)}`;
    });
  const text = phrases.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const keyNames: Record<string, string> = {
  " ": "Space",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Escape: "Esc",
};

const modifiers = [
  ["Control", "ctrlKey", "Ctrl"],
  ["Meta", "metaKey", "Cmd"],
  ["Alt", "altKey", "Alt"],
  ["Shift", "shiftKey", "Shift"],
] as const;

function keysOf(event: KeyboardEvent) {
  const held = modifiers.filter(([key, flag]) => event[flag] && event.key !== key);
  const own = modifiers.find(([key]) => key === event.key)?.[2];
  const key = own ?? keyNames[event.key] ?? event.key;
  return [...held.map(([, , label]) => label), key.length === 1 ? key.toUpperCase() : key];
}

function liveText({ target, addedNodes }: MutationRecord) {
  const from = target instanceof Element ? target : target.parentElement;
  const region = from?.closest("[role=status], [role=alert], [aria-live]");
  if (!region || region.getAttribute("aria-live") === "off") return "";
  const parts = region.getAttribute("aria-atomic") === "false" ? [...addedNodes] : [region];
  return tidy(parts.map(textOf).join(" "));
}

const settleMs = 250;

export function watchPage(ignored: Element, onRead: (reading: Reading) => void) {
  let last: { key: string; keys: string[]; at: number; before: Snapshot } | null = null;
  let reading: Reading = { keys: [], effect: "", focused: null, live: "" };
  let frame = 0;

  const read = () => {
    frame = 0;
    if (last && performance.now() - last.at < settleMs)
      reading = {
        ...reading,
        keys: last.keys,
        effect: sentence(effectsBetween(last.before, snapshot())),
      };
    reading = { ...reading, focused: describe(document.activeElement) };
    onRead(reading);
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(read);
  };

  const observer = new MutationObserver((records) => {
    const outside = records.filter(({ target }) => !ignored.contains(target));
    if (outside.length === 0) return;
    const live = outside.map(liveText).findLast(Boolean);
    if (live) reading = { ...reading, live };
    schedule();
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  });

  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const now = () => performance.now();
  document.addEventListener(
    "keydown",
    (event) => {
      last = { key: event.key, keys: keysOf(event), at: now(), before: snapshot() };
      schedule();
    },
    options,
  );
  document.addEventListener(
    "keyup",
    (event) => {
      if (event.key !== last?.key) return;
      last.at = now();
      schedule();
    },
    options,
  );
  document.addEventListener("pointerdown", () => (last = null), options);
  for (const type of ["focusin", "focusout", "input", "change"])
    document.addEventListener(type, schedule, options);
  schedule();

  return () => {
    observer.disconnect();
    controller.abort();
    cancelAnimationFrame(frame);
  };
}
