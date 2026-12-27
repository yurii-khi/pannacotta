import { useId, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Badge } from "./Badge.js";
import { hasContent } from "./buttonParts.js";
import { Card } from "./Card.js";
import type { CardProps } from "./Card.js";
import { cx } from "./cx.js";
import type { Tone } from "./tone.js";

export type StatCardTone = Tone;

type Trend = { trend: ReactNode; tone: StatCardTone } | { trend?: undefined; tone?: undefined };

export type StatCardProps = Omit<CardProps, "children"> &
  Trend & {
    label: ReactNode;
    value: ReactNode;
    footer?: ReactNode;
  };

function useFittingText(content: ReactNode) {
  const text = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = text.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const line = document.createRange();
    if (!("getBoundingClientRect" in line)) return;
    line.selectNodeContents(node);
    const room = () => node.getBoundingClientRect().width / line.getBoundingClientRect().width;
    const fit = () => {
      let scale = 1;
      const setScale = (next: number) => {
        scale = next;
        node.style.fontSize = `max(min(var(--text-pc-title), var(--text-pc-display)), var(--text-pc-display) * ${scale.toFixed(3)})`;
      };
      node.style.fontSize = "";
      node.style.overflowWrap = "normal";
      node.style.whiteSpace = "nowrap";
      for (let pass = 0; pass < 3 && room() < 1; pass++) setScale(scale * room());
      if (scale < 1) setScale(scale * 0.98);
      if (room() < 1) node.style.overflowWrap = node.style.whiteSpace = "";
    };
    fit();
    const size = new ResizeObserver(fit);
    size.observe(node);
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      size.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [content]);

  return text;
}

export function StatCard({
  label,
  value,
  trend,
  tone,
  footer,
  className,
  ...props
}: StatCardProps) {
  const labelId = useId();
  const figure = useFittingText(value);
  const hasTrend = tone !== undefined && hasContent(trend);

  return (
    <Card
      {...props}
      role="group"
      aria-labelledby={labelId}
      className={cx("pc-stat-card grid-cols-[minmax(0,1fr)_auto] content-start", className)}
    >
      <div
        id={labelId}
        className={cx(
          "col-start-1 row-start-1 self-start text-pc-label font-medium pc-overline wrap-break-word text-pc-fg-muted",
          !hasTrend && "col-span-full",
        )}
      >
        {label}
      </div>
      <div
        ref={figure}
        className="col-span-full min-h-(--text-pc-display) text-pc-display wrap-break-word tabular-nums"
      >
        <bdi>{value}</bdi>
      </div>
      {hasTrend && (
        <Badge tone={tone} className="col-start-2 row-start-1 self-start justify-self-end">
          {trend}
        </Badge>
      )}
      {hasContent(footer) && (
        <div className="col-span-full border-t border-pc-fg-tint-line pt-3 text-pc-body text-pc-fg-muted">
          {footer}
        </div>
      )}
    </Card>
  );
}
