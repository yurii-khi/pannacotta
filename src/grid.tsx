import { useMergeRefs } from "@floating-ui/react";
import { createContext, use, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentPropsWithRef, KeyboardEvent, MouseEvent } from "react";
import { Checkbox } from "./Checkbox.js";
import type { CheckboxProps } from "./Checkbox.js";
import { cx } from "./cx.js";
import { inlineArrows } from "./direction.js";
import { canFocus } from "./focus.js";
import { editable, focusable } from "./Toolbar.js";

export type GridProps = {
  selected?: string[] | undefined;
  onSelectedChange?: ((selected: string[]) => void) | undefined;
  selectionFollowsFocus?: boolean | undefined;
};

type Row = HTMLTableRowElement;
type Selection = ReturnType<typeof createSelection>;

const pageStep = 10;
const dragDistance = 4;
const valueRow = "tr[data-pc-row]";

const canFocusIn = (root: HTMLElement) =>
  canFocus(root) ? canFocus : (item: HTMLElement) => !item.matches(":disabled");

const valueOf = (row: Row) => row.dataset.pcRow ?? "";
const isValueRow = (row: Element | undefined): row is Row => Boolean(row?.matches(valueRow));
const valueRowsOf = (table: HTMLTableElement) =>
  [...table.rows].filter(isValueRow).filter(canFocusIn(table));

const canSelect = (row: Row) =>
  !row.matches('[aria-disabled="true"]') &&
  ![...row.querySelectorAll("[data-pc-row-checkbox]:disabled")].some(
    (checkbox) => checkbox.closest(valueRow) === row,
  );

const stopsOf = (row: Row): HTMLElement[] =>
  canFocusIn(row.parentElement as HTMLElement)(row)
    ? [
        ...(isValueRow(row) ? [row] : []),
        ...[...row.querySelectorAll<HTMLElement>(focusable)].filter(canFocusIn(row)),
      ]
    : [];

const rowIn = (table: HTMLTableElement, target: Element) => {
  if (table.contains(target.closest("dialog"))) return null;
  let row = target.closest("tr");
  while (row && row.closest("table") !== table) row = row.parentElement?.closest("tr") ?? null;
  return row;
};

function clickedRow(table: HTMLTableElement, target: Element) {
  const hit = target.closest(`${valueRow}, dialog, label, ${editable}, ${focusable}`) ?? undefined;
  return isValueRow(hit) && rowIn(table, hit) === hit ? hit : null;
}

function endsTextSelection(row: Row) {
  const text = getSelection();
  return text?.type === "Range" && row.contains(text.anchorNode);
}

function createSelection(initial: string[] | undefined) {
  let values = initial && new Set(initial);
  const listeners = new Set<() => void>();
  return {
    get: () => values,
    set: (next: string[] | undefined) => {
      values = next && new Set(next);
      for (const listener of listeners) listener();
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

const SelectionContext = createContext<Selection | null>(null);
export const RowSelectedContext = createContext<boolean | null>(null);

const never = () => () => undefined;

export function useGridRow(value: string) {
  const selection = use(SelectionContext);
  const isSelected = () => selection?.get()?.has(value);
  const selected = useSyncExternalStore(selection?.subscribe ?? never, isSelected, isSelected);
  return selection
    ? { inGrid: true, row: { selected, tabIndex: -1, "data-pc-row": value } }
    : { inGrid: false, row: { selected } };
}

export type TableRowCheckboxProps = CheckboxProps & {
  checked?: undefined;
  defaultChecked?: undefined;
  onChange?: undefined;
};

export function TableRowCheckbox({ className, ...props }: TableRowCheckboxProps) {
  const selected = use(RowSelectedContext);
  if (selected === null)
    throw new Error("TableRowCheckbox needs a TableRow with a value, in a Table with role grid");
  return (
    <Checkbox
      {...props}
      className={cx("transition-none", className)}
      data-pc-row-checkbox=""
      checked={selected}
      onChange={() => undefined}
    />
  );
}

function createTabStop(selection: Selection) {
  let table: HTMLTableElement | null = null;
  let changes: MutationObserver | null = null;
  let stop: HTMLElement | null = null;
  let last: { item: HTMLElement; row: Row } | null = null;
  let order: Row[] = [];
  let hasFocus = false;
  let parked: HTMLElement | null = null;

  const setStop = (next: HTMLElement | null) => {
    if (stop && stop !== next) stop.tabIndex = -1;
    if (next) next.tabIndex = 0;
    stop = next;
  };

  const heir = (node: HTMLTableElement, rows: Row[]) => {
    if (!last) return rows.find((row) => selection.get()?.has(valueOf(row))) ?? rows[0];
    const { item, row } = last;
    const usable = canFocusIn(node);
    if (node.contains(item) && usable(item)) return item;
    const inRow = node.contains(row) && usable(row) && stopsOf(row)[0];
    if (inRow) return inRow;
    const same = isValueRow(row) && rows.find((other) => valueOf(other) === valueOf(row));
    if (same) return same;
    const index = order.indexOf(row);
    const near = [...order.slice(index + 1), ...order.slice(0, Math.max(0, index)).reverse()];
    return near.find((other) => rows.includes(other)) ?? rows[0];
  };

  const settle = () => {
    if (!table) return;
    const rows = valueRowsOf(table);
    if (!rows.length && !stop && !selection.get()) return;
    const next = heir(table, rows) ?? [...table.rows].flatMap(stopsOf)[0] ?? null;
    const row = next?.closest("tr");
    if (last && next && row && isValueRow(row)) last = { item: next, row };
    order = [...table.rows];
    setStop(next);
    for (const item of table.querySelectorAll<HTMLElement>(focusable)) {
      if (item !== next && item.tabIndex !== -1) item.tabIndex = -1;
    }
    const { activeElement, body } = table.ownerDocument;
    const back = rows.length > 0 && parked !== null && activeElement === parked;
    if (hasFocus && (back || activeElement === body || activeElement?.matches(":disabled"))) {
      const left = last;
      next?.focus({ preventScroll: true });
      if (rows.length === 0 && left) [last, parked] = [left, next];
    }
  };

  return {
    current: () => stop,
    settle: () => {
      if (changes?.takeRecords().length || !last) settle();
    },
    watch: (node: HTMLTableElement | null) => {
      if (!node) return;
      table = node;
      settle();
      changes = new MutationObserver(settle);
      changes.observe(node, {
        childList: true,
        subtree: true,
        attributeFilter: ["disabled", "hidden"],
      });
      return () => changes?.disconnect();
    },
    focused: (node: HTMLTableElement, target: HTMLElement) => {
      const row = rowIn(node, target);
      const stops = row ? stopsOf(row) : [];
      const item = stops.includes(target) ? target : stops[0];
      hasFocus ||= !row;
      if (!stop || !row || !item) return;
      hasFocus = true;
      last = { item, row };
      parked = null;
      setStop(item);
    },
    blurred: (target: HTMLElement) => {
      if (target.ownerDocument.activeElement !== target && canFocus(target)) hasFocus = false;
      if (target === stop && !canFocus(target)) settle();
    },
  };
}

const isLetterA = ({ key, code }: KeyboardEvent) =>
  /^[a-z]$/i.test(key) ? key.toLowerCase() === "a" : code === "KeyA";

type Range = {
  anchor: string;
  base: Set<string>;
  result: Set<string>;
  end: string;
  unticks: boolean;
  out: Set<string>;
};

const sameValues = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every((value) => b.has(value));

function destination(
  event: KeyboardEvent<HTMLTableElement>,
  row: Row,
): { item: HTMLElement | undefined; sideways?: boolean } | null {
  const table = event.currentTarget;
  const target = event.target as HTMLElement;
  const [back, forward] = inlineArrows(table);
  const place = stopsOf(row).indexOf(target);

  const inRow = (next: Row | undefined) => {
    if (!next) return undefined;
    const stops = stopsOf(next);
    const sameKind = isValueRow(next) === isValueRow(row);
    return stops[sameKind ? Math.max(0, Math.min(place, stops.length - 1)) : 0];
  };
  const step = (by: 1 | -1) => {
    for (let index = row.rowIndex + by; table.rows[index]; index += by) {
      const next = table.rows[index];
      if (next && stopsOf(next).length) return inRow(next);
    }
    return target;
  };
  const jump = (by: number) => {
    const rows = valueRowsOf(table);
    return inRow(rows[Math.max(0, Math.min(rows.indexOf(row) + by, rows.length - 1))]);
  };
  const end = (index: number) =>
    (target === row || event.ctrlKey || event.metaKey ? valueRowsOf(table) : stopsOf(row)).at(
      index,
    );

  switch (event.key) {
    case back:
      return { item: stopsOf(row)[place - 1], sideways: true };
    case forward:
      return { item: stopsOf(row)[place + 1], sideways: true };
    case "ArrowUp":
      return { item: step(-1) };
    case "ArrowDown":
      return { item: step(1) };
    case "PageUp":
      return { item: jump(-pageStep) };
    case "PageDown":
      return { item: jump(pageStep) };
    case "Home":
      return { item: end(0) };
    case "End":
      return { item: end(-1) };
    default:
      return null;
  }
}

export function GridTable({
  selected,
  onSelectedChange,
  selectionFollowsFocus = false,
  ref,
  onFocus,
  onBlur,
  onKeyDown,
  onMouseDown,
  onClick,
  onChange,
  ...props
}: ComponentPropsWithRef<"table"> & GridProps) {
  const table = useRef<HTMLTableElement>(null);
  const tableRef = useMergeRefs([table, ref]);
  const [selection] = useState(() => createSelection(selected));
  const range = useRef<Range | null>(null);
  const picked = useRef<string | null>(null);
  const unticked = useRef({ values: new Set<string>(), left: 0 });
  const pressedAt = useRef([0, 0]);
  const [tabStop] = useState(() => createTabStop(selection));

  useLayoutEffect(() => selection.set(selected), [selection, selected]);
  useLayoutEffect(() => tabStop.watch(table.current), [tabStop]);
  useLayoutEffect(() => tabStop.settle());

  const choose = (values: Iterable<string>) => onSelectedChange?.([...values]);

  const forgetUnticked = () => {
    unticked.current = { values: new Set(), left: 0 };
  };

  const untickedIn = (now: Set<string>) => {
    if (now.size === 0 && unticked.current.left > 0) forgetUnticked();
    return new Set([...unticked.current.values].filter((value) => !now.has(value)));
  };

  const pick = (row: Row) => {
    if (!canSelect(row)) return;
    const value = valueOf(row);
    range.current = null;
    picked.current = value;
    forgetUnticked();
    if (selection.get()?.size !== 1 || !selection.get()?.has(value)) choose([value]);
  };

  const toggle = (row: Row) => {
    if (!canSelect(row)) return;
    const next = new Set(selection.get());
    const value = valueOf(row);
    const values = untickedIn(next);
    range.current = null;
    picked.current = value;
    if (next.delete(value)) values.add(value);
    else {
      next.add(value);
      values.delete(value);
    }
    unticked.current = { values, left: next.size };
    choose(next);
  };

  const extend = (node: HTMLTableElement, to: Row, from: string) => {
    const rows = valueRowsOf(node);
    const values = rows.map(valueOf);
    const now = selection.get() ?? new Set();
    const going =
      range.current &&
      values.includes(range.current.anchor) &&
      [range.current.anchor, range.current.end].includes(from) &&
      sameValues(range.current.result, now) &&
      range.current;
    const start = values.includes(from) ? from : valueOf(to);
    const { anchor, base, unticks, out } = going || {
      anchor: start,
      base: new Set(now),
      unticks: untickedIn(now).has(start),
      out: untickedIn(now),
    };
    const ends = [values.indexOf(anchor), values.indexOf(valueOf(to))];
    const span = new Set(
      rows
        .slice(Math.min(...ends), Math.max(...ends) + 1)
        .filter(canSelect)
        .map(valueOf),
    );
    const result = unticks
      ? new Set([...base].filter((value) => !span.has(value)))
      : new Set([...base, ...[...span].filter((value) => !out.has(value))]);
    range.current = { anchor, base, result, end: valueOf(to), unticks, out };
    if (unticks) unticked.current = { values: new Set([...out, ...span]), left: result.size };
    choose(result);
  };

  const extendFromPicked = (node: HTMLTableElement, to: Row) => {
    const stop = tabStop.current()?.closest("tr");
    extend(node, to, range.current?.anchor ?? picked.current ?? (stop ? valueOf(stop) : ""));
  };

  const wasDragged = ({ clientX, clientY }: MouseEvent) => {
    const [x = 0, y = 0] = pressedAt.current;
    return Math.hypot(clientX - x, clientY - y) > dragDistance;
  };

  const selectByKey = (event: KeyboardEvent<HTMLTableElement>, row: Row) => {
    const values = selection.get();
    if (!values) return false;
    const node = event.currentTarget;
    if (event.key === " " && event.target === row) {
      if (event.shiftKey) extendFromPicked(node, row);
      else toggle(row);
    } else if (event.ctrlKey || event.metaKey) {
      if (!isLetterA(event)) return false;
      forgetUnticked();
      choose(new Set([...values, ...valueRowsOf(node).filter(canSelect).map(valueOf)]));
    } else if (event.key === "Escape" && !selectionFollowsFocus && values.size > 0) {
      forgetUnticked();
      choose([]);
    } else return false;
    return true;
  };

  const handlers: ComponentPropsWithRef<"table"> = {
    onFocus: (event) => {
      onFocus?.(event);
      tabStop.focused(event.currentTarget, event.target);
    },
    onBlur: (event) => {
      onBlur?.(event);
      tabStop.blurred(event.target);
    },
    onKeyDown: (event) => {
      onKeyDown?.(event);
      const node = event.currentTarget;
      const target = event.target as HTMLElement;
      const row = rowIn(node, target);
      if (event.defaultPrevented || event.altKey || !tabStop.current() || !row) return;
      if (target.matches(editable)) return;
      if (selectByKey(event, row)) return event.preventDefault();

      const command = event.ctrlKey || event.metaKey;
      const to = destination(event, row);
      if (!to || (to.sideways && (command || !to.item))) return;
      event.preventDefault();
      const toRow = to.item?.closest("tr") ?? undefined;
      const extending = event.shiftKey && !to.sideways && selection.get() && isValueRow(row);
      if (extending && !isValueRow(toRow)) return;
      to.item?.focus();
      if (to.sideways || !isValueRow(toRow)) return;
      if (extending) return extend(node, toRow, valueOf(row));
      range.current = null;
      if (selectionFollowsFocus && !command && selection.get()) pick(toRow);
    },
    onMouseDown: (event) => {
      onMouseDown?.(event);
      pressedAt.current = [event.clientX, event.clientY];
      if (event.defaultPrevented || !event.shiftKey || !selection.get()) return;
      if (clickedRow(event.currentTarget, event.target as Element)) event.preventDefault();
    },
    onClick: (event) => {
      onClick?.(event);
      const row = clickedRow(event.currentTarget, event.target as Element);
      if (event.defaultPrevented || !row || !selection.get()) return;
      if (event.shiftKey) {
        extendFromPicked(event.currentTarget, row);
        row.focus();
      } else if (event.ctrlKey || event.metaKey) toggle(row);
      else if (selectionFollowsFocus && !(wasDragged(event) && endsTextSelection(row))) pick(row);
    },
    onChange: (event) => {
      onChange?.(event);
      const target = event.target as Element;
      const row = rowIn(event.currentTarget, target);
      if (!row || !selection.get() || !target.matches("[data-pc-row-checkbox]")) return;
      if (target.closest(valueRow) !== row) return;
      if ((event.nativeEvent as globalThis.MouseEvent).shiftKey) {
        extendFromPicked(event.currentTarget, row);
      } else toggle(row);
    },
  };

  return (
    <SelectionContext value={selection}>
      <table aria-multiselectable={selected && true} {...props} {...handlers} ref={tableRef} />
    </SelectionContext>
  );
}
