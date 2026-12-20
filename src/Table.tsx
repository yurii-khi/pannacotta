import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import { Skeleton } from "./Skeleton";

export type TableDensity = "comfortable" | "compact";
export type TableAlign = "start" | "center" | "end";

export type TableProps = ComponentPropsWithRef<"table"> & {
  density?: TableDensity | undefined;
  striped?: boolean | undefined;
};

export function Table({
  density = "comfortable",
  striped = false,
  className,
  ...props
}: TableProps) {
  return (
    <div className="relative isolate rounded-pc-xl bg-pc-surface text-pc-fg after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:shadow-pc-pane forced-colors:border">
      <div className="max-h-(--pc-table-max-height) scroll-pt-[calc(1rem+2*var(--pc-table-head-py)+1px)] overflow-auto rounded-[inherit]">
        <table
          {...props}
          data-pc-density={density}
          data-pc-striped={striped || undefined}
          className={cx("w-full border-separate border-spacing-0 text-pc-body", className)}
        />
      </div>
    </div>
  );
}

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
};

export function TableRow({ selected, className, ...props }: TableRowProps) {
  return (
    <tr
      {...props}
      aria-selected={selected}
      className={cx(
        "bg-(--pc-row-fill) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pc-primary",
        selected
          ? "bg-pc-raised text-pc-fg shadow-pc-raised forced-color-adjust-none [--pc-row-fill:var(--color-pc-raised)] forced-colors:bg-transparent forced-colors:text-[HighlightText] forced-colors:shadow-[inset_0_0_0_9999px_Highlight] forced-colors:focus-visible:outline-[HighlightText] forced-colors:[&_:focus-visible]:outline-[HighlightText] forced-colors:[&_:is(a,button)]:bg-[ButtonFace]! forced-colors:[&_a]:text-[LinkText]! forced-colors:[&_button]:text-[ButtonText]! forced-colors:[&>.sticky]:[background:linear-gradient(Highlight,Highlight)_Canvas]"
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
};

const stickyEnd = "sticky end-0 border-s border-pc-fg/10";

type CellOptions = { align?: TableAlign | undefined; sticky?: "end" | undefined };

export type TableHeadProps = Omit<ComponentPropsWithRef<"th">, "align"> & CellOptions;

export function TableHead({ align = "start", sticky, className, ...props }: TableHeadProps) {
  return (
    <th
      scope="col"
      {...props}
      className={cx(
        "sticky top-0 z-10 border-b border-pc-fg/10 bg-pc-surface px-3 py-(--pc-table-head-py) text-pc-label font-medium text-pc-fg-muted [&>label]:align-top",
        aligns[align],
        sticky && stickyEnd,
        className,
      )}
    />
  );
}

export type TableCellProps = Omit<ComponentPropsWithRef<"td">, "align"> & CellOptions;

export function TableCell({ align = "start", sticky, className, ...props }: TableCellProps) {
  return (
    <td
      {...props}
      className={cx(
        "border-t border-pc-fg/10 px-3 py-(--pc-table-cell-py) [&>label]:align-top [tbody>tr:first-child>&]:border-t-0",
        aligns[align],
        sticky && `${stickyEnd} bg-(--pc-row-fill,var(--color-pc-surface))`,
        className,
      )}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentPropsWithRef<"caption">) {
  return (
    <caption
      {...props}
      className={cx("px-3 py-2 text-start text-pc-label text-pc-fg-muted", className)}
    />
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
        "inline-flex items-center gap-1 rounded-pc-sm align-top hover:text-pc-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary [.text-end>&]:flex-row-reverse",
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
        className="invisible size-3 shrink-0 [th[aria-sort=ascending]_&]:visible [th[aria-sort=descending]_&]:visible [th[aria-sort=descending]_&]:rotate-180"
      >
        <path d="M8 13V3M4 7l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function TableSelectionBar({ className, ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      role="status"
      className={cx(
        "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-pc-lg text-pc-body text-pc-fg not-empty:border not-empty:border-pc-fg/10 not-empty:bg-pc-inset not-empty:px-3 not-empty:py-1.5 not-empty:shadow-pc-well",
        className,
      )}
    />
  );
}

export type TableStateProps = ComponentPropsWithRef<"div"> & { error?: boolean | undefined };

export function TableState({ error, className, ...props }: TableStateProps) {
  return (
    <div
      {...props}
      role={error ? "alert" : "status"}
      className={cx(
        "px-3 py-6 text-center text-pc-body",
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
