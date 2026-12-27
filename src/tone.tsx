import { cx } from "./cx.js";

export type Tone = "info" | "success" | "warning" | "danger";

export const firstLine = "flex h-lh shrink-0 items-center";

export type DataAttributes = { [key: `data-${string}`]: string | number | boolean | undefined };

const marks: Record<Tone, { disc: string; path: string }> = {
  info: { disc: "bg-pc-info text-pc-on-info", path: "M8 7.5v3.5M8 5v.01" },
  success: { disc: "bg-pc-success text-pc-on-success", path: "M5.5 8.25l1.75 1.75 3.25-3.75" },
  warning: { disc: "bg-pc-warning text-pc-on-warning", path: "M8 4.75v3.75M8 11v.01" },
  danger: { disc: "bg-pc-danger text-pc-on-danger", path: "M6 6l4 4M10 6l-4 4" },
};

export function ToneMark({ tone, label }: { tone: Tone; label?: string | undefined }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cx(
          "mt-[calc((1lh-1rem)/2)] grid size-4 shrink-0 place-items-center rounded-pc-pill shadow-pc-filled forced-colors:border",
          marks[tone].disc,
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={marks[tone].path} />
        </svg>
      </span>
      {label && <span className="sr-only">{label}</span>}
    </>
  );
}

export function Close() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </svg>
  );
}
