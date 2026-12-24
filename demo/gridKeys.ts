import { useLayoutEffect } from "react";
import type { KeyboardEvent, RefObject } from "react";

const controls = "input, button";

const rowsOf = (table: HTMLTableElement) =>
  [...table.rows].filter((row) => row.querySelector(controls));

const bodyRowsOf = (table: HTMLTableElement) =>
  rowsOf(table).filter((row) => row.parentElement?.localName === "tbody");

const stopsOf = (row: HTMLTableRowElement): HTMLElement[] => [
  ...(row.parentElement?.localName === "tbody" ? [row] : []),
  ...row.querySelectorAll<HTMLElement>(controls),
];

export function setStop(table: HTMLTableElement, target: HTMLElement) {
  for (const stop of rowsOf(table).flatMap(stopsOf)) stop.tabIndex = stop === target ? 0 : -1;
}

export function focusStop(table: HTMLTableElement | null) {
  table?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

export function focusFirstRow(table: HTMLTableElement | null) {
  if (table) bodyRowsOf(table)[0]?.focus();
}

export function useGridStop(ref: RefObject<HTMLTableElement | null>, busy: boolean) {
  useLayoutEffect(() => {
    const table = ref.current;
    if (!table || table.contains(document.activeElement)) return;
    const [first] = bodyRowsOf(table);
    if (first) setStop(table, first);
  }, [ref, busy]);

  useLayoutEffect(() => {
    const table = ref.current;
    if (!table || table.querySelector('[tabindex="0"]')) return;
    const first = bodyRowsOf(table)[0] ?? rowsOf(table).flatMap(stopsOf)[0];
    if (first) setStop(table, first);
  });
}

export function gridTarget(event: KeyboardEvent<HTMLTableElement>): HTMLElement | null {
  const table = event.currentTarget;
  const focused = event.target as HTMLElement;
  const row = focused.closest("tr");
  if (!row) return null;

  const rows = rowsOf(table);
  const stops = stopsOf(row);
  const inBody = stops[0] === row;
  const place = stops.indexOf(focused);
  const column = inBody ? place : place + 1;
  const forward = getComputedStyle(table).direction === "rtl" ? "ArrowLeft" : "ArrowRight";

  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp": {
      const next = rows[rows.indexOf(row) + (event.key === "ArrowDown" ? 1 : -1)];
      if (!next) return null;
      const nextStops = stopsOf(next);
      const nextPlace = nextStops[0] === next ? (inBody ? column : 0) : Math.max(column - 1, 0);
      return nextStops[Math.min(nextPlace, nextStops.length - 1)] ?? null;
    }
    case "ArrowLeft":
    case "ArrowRight":
      return stops[place + (event.key === forward ? 1 : -1)] ?? null;
    case "Home":
      return focused === row ? (bodyRowsOf(table)[0] ?? null) : (stops[0] ?? null);
    case "End":
      return (focused === row ? bodyRowsOf(table) : stops).at(-1) ?? null;
    default:
      return null;
  }
}
