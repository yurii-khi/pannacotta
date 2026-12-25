import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cx } from "./cx.js";
import { GridTable, RowSelectedContext, useGridRow } from "./grid.js";
import type { GridProps } from "./grid.js";
import { useScroller } from "./scroller.js";
import { Skeleton } from "./Skeleton.js";

export type TableDensity = "comfortable" | "compact";
export type TableAlign = "start" | "center" | "end" | "number";

export type TableProps = ComponentPropsWithRef<"table"> & {
  density?: TableDensity | undefined;
  striped?: boolean | undefined;
  fill?: boolean | undefined;
};

export type TableGridProps = TableProps & GridProps & { role: "grid" };

function measurePinned(pane: HTMLElement) {
  const pinned = pane.querySelector<HTMLElement>("[data-pc-pinned]");
  pane.style.setProperty("--pc-table-pinned", pinned && `${pinned.offsetWidth}px`);
}

export const Table: ((props: TableGridProps) => ReactElement) &
  ((props: TableProps) => ReactElement) = ({
  density = "comfortable",
  striped = false,
  fill = false,
  selected,
  onSelectedChange,
  selectionFollowsFocus,
  className,
  ...props
}: TableProps & GridProps) => {
  const { scroller, tabIndex } = useScroller(measurePinned);
  const table = {
    tabIndex,
    ...props,
    "data-pc-density": density,
    "data-pc-striped": striped || undefined,
    className: cx("pc-table border-separate border-spacing-0 outline-none", className),
  };

  return (
    <div
      className={cx(
        "relative isolate rounded-pc-xl bg-pc-surface text-pc-fg after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:shadow-pc-pane has-[>div>table:focus-visible]:after:outline-2 has-[>div>table:focus-visible]:after:-outline-offset-2 has-[>div>table:focus-visible]:after:outline-pc-primary forced-colors:border",
        fill && "flex h-full min-h-0 flex-col",
      )}
    >
      <div
        ref={scroller}
        className={cx(
          "max-h-(--pc-table-max-height) scroll-pe-(--pc-table-pinned) scroll-pt-[calc(1rem+2*var(--pc-table-head-py)+1px)] overflow-auto rounded-[inherit] [&_[data-pc-pinned]_*]:-scroll-me-(--pc-table-pinned)",
          fill && "min-h-0 flex-1",
        )}
      >
        {props.role === "grid" ? (
          <GridTable
            {...table}
            selected={selected}
            onSelectedChange={onSelectedChange}
            selectionFollowsFocus={selectionFollowsFocus}
          />
        ) : (
          <table {...table} />
        )}
      </div>
    </div>
  );
};

export function TableHeader(props: ComponentPropsWithRef<"thead">) {
  return <thead {...props} />;
}

export function TableBody(props: ComponentPropsWithRef<"tbody">) {
  return <tbody {...props} />;
}

export function TableFooter({ className, ...props }: ComponentPropsWithRef<"tfoot">) {
  return <tfoot {...props} className={cx("font-medium", className)} />;
}

export type TableRowProps = Omit<ComponentPropsWithRef<"tr">, "aria-selected"> & {
  selected?: boolean | undefined;
  value?: string | undefined;
};

export function TableRow({ value, ...props }: TableRowProps) {
  return value === undefined ? plainRow(props) : <GridRow {...props} value={value} />;
}

function GridRow({ value, selected, ...props }: TableRowProps & { value: string }) {
  const { inGrid, row } = useGridRow(value);
  const current = selected ?? row.selected;
  return (
    <RowSelectedContext value={inGrid ? Boolean(current) : null}>
      {plainRow({ ...row, ...props, selected: current })}
    </RowSelectedContext>
  );
}

function plainRow({ selected, className, ...props }: Omit<TableRowProps, "value">) {
  return (
    <tr
      {...props}
      aria-selected={selected}
      className={cx(
        "bg-(--pc-row-fill) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pc-primary",
        selected
          ? "text-pc-fg forced-color-adjust-none [--pc-row-fill:color-mix(in_oklab,var(--color-pc-primary)_12%,var(--color-pc-surface))] forced-colors:bg-transparent forced-colors:text-[HighlightText] forced-colors:shadow-[inset_0_0_0_9999px_Highlight] forced-colors:focus-visible:outline-[HighlightText] forced-colors:[&_:focus-visible]:outline-[HighlightText] forced-colors:[&_:is(a,button)]:bg-[ButtonFace]! forced-colors:[&_a]:text-[LinkText]! forced-colors:[&_button]:text-[ButtonText]! forced-colors:[&>.sticky]:[background:linear-gradient(Highlight,Highlight)_Canvas]"
          : "forced-colors:focus-visible:outline-[CanvasText] [tbody>&]:hover:[--pc-row-fill:var(--color-pc-inset)]",
        className,
      )}
    />
  );
}

const aligns: Record<TableAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end tabular-nums",
  number: "text-right tabular-nums",
};

const stickyEnd = "sticky end-0 border-s border-pc-fg/10";
const rowRing =
  "after:pointer-events-none after:absolute after:inset-0 after:-start-px after:-top-px after:hidden after:border-2 after:border-s-0 after:border-pc-primary [tr:focus-visible>&]:after:block [tbody>tr:first-child>&]:after:top-0 forced-colors:after:border-[CanvasText] forced-colors:[tr[aria-selected=true]>&]:after:border-[HighlightText]";

type CellOptions = { align?: TableAlign | undefined; sticky?: "end" | undefined };

function cellLook({ align = "start", sticky }: CellOptions) {
  return cx(
    "pc-table-cell border-t border-pc-fg/10 [&>label]:align-top [tbody>tr:first-child>&]:border-t-0",
    aligns[align],
    sticky && `${stickyEnd} ${rowRing} bg-(--pc-row-fill,var(--color-pc-surface))`,
  );
}

export type TableHeadProps = Omit<ComponentPropsWithRef<"th">, "align"> & CellOptions;

export function TableHead({ align = "start", sticky, className, ...props }: TableHeadProps) {
  const look =
    props.scope === "row"
      ? cx(cellLook({ align, sticky }), "font-medium")
      : cx(
          "sticky top-0 z-10 border-b border-pc-fg/10 bg-pc-surface pc-table-head font-medium text-pc-fg-muted [&>label]:align-top",
          aligns[align],
          sticky && stickyEnd,
        );
  return (
    <th scope="col" {...props} data-pc-pinned={sticky && ""} className={cx(look, className)} />
  );
}

export type TableCellProps = Omit<ComponentPropsWithRef<"td">, "align"> & CellOptions;

export function TableCell({ align, sticky, className, children, ...props }: TableCellProps) {
  return (
    <td
      {...props}
      data-pc-pinned={sticky && ""}
      className={cx(cellLook({ align, sticky }), className)}
    >
      {align === "number" ? <bdi dir="ltr">{children}</bdi> : children}
    </td>
  );
}

export function TableCaption({ className, ...props }: ComponentPropsWithRef<"caption">) {
  return (
    <caption {...props} className={cx("pc-table-caption text-start text-pc-fg-muted", className)} />
  );
}

export function TableSortButton({
  children,
  className,
  ...props
}: ComponentPropsWithRef<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        "pc-table-sort items-center align-top hover:text-pc-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary [.text-end>&]:flex-row-reverse [.text-right>&]:relative [.text-right>&]:pl-4",
        className,
      )}
    >
      {children}
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className="invisible size-3 shrink-0 [.text-right>*>&]:absolute [.text-right>*>&]:inset-y-0 [.text-right>*>&]:left-0 [.text-right>*>&]:my-auto [th[aria-sort=ascending]_&]:visible [th[aria-sort=descending]_&]:visible [th[aria-sort=descending]_&]:rotate-180"
      >
        <path d="M8 13V3M4 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export type TableSelectionBarProps = ComponentPropsWithRef<"div"> & { actions?: ReactNode };

export function TableSelectionBar({
  actions,
  className,
  children,
  ...props
}: TableSelectionBarProps) {
  return (
    <div
      {...props}
      className={cx(
        "pc-table-selection-bar flex-wrap items-center text-pc-fg has-[>:not(:empty)]:border has-[>:not(:empty)]:border-pc-fg/10 has-[>:not(:empty)]:bg-pc-inset has-[>:not(:empty)]:shadow-pc-well",
        className,
      )}
    >
      <div role="status">{children}</div>
      {actions}
    </div>
  );
}

export type TableStateProps = ComponentPropsWithRef<"div"> & { error?: boolean | undefined };

export function TableState({ error, className, ...props }: TableStateProps) {
  return (
    <div
      {...props}
      role={error ? "alert" : "status"}
      className={cx(
        "pc-table-state text-center",
        error ? "text-pc-danger" : "text-pc-fg-muted",
        className,
      )}
    />
  );
}

export type TableStateRowProps = Omit<ComponentPropsWithRef<"tr">, "children"> & {
  colSpan: number;
  error?: boolean | undefined;
  children: ReactNode;
};

export function TableStateRow({ colSpan, error, children, ...props }: TableStateRowProps) {
  return (
    <tr {...props}>
      <td colSpan={colSpan} className="p-0">
        <TableState error={error}>{children}</TableState>
      </td>
    </tr>
  );
}

export type TableSkeletonRowsProps = { rows: number; columns: number };

export function TableSkeletonRows({ rows, columns }: TableSkeletonRowsProps) {
  return Array.from({ length: rows }, (_, row) => (
    <tr key={row} aria-hidden="true">
      {Array.from({ length: columns }, (_, column) => (
        <TableCell key={column}>
          <Skeleton className="w-3/4" />
        </TableCell>
      ))}
    </tr>
  ));
}
