import { useId } from "react";
import type { ReactNode } from "react";
import { Badge } from "./Badge";
import { hasContent } from "./buttonParts";
import { Card } from "./Card";
import type { CardProps } from "./Card";
import { cx } from "./cx";
import type { Tone } from "./tone";

export type StatCardTone = Tone;

type Trend = { trend: ReactNode; tone: StatCardTone } | { trend?: undefined; tone?: undefined };

export type StatCardProps = Omit<CardProps, "children"> &
  Trend & {
    label: ReactNode;
    value: ReactNode;
    footer?: ReactNode;
  };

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
      <div className="col-span-full text-pc-display tabular-nums">{value}</div>
      {hasTrend && (
        <Badge tone={tone} className="col-start-2 row-start-1 self-start justify-self-end">
          {trend}
        </Badge>
      )}
      {hasContent(footer) && (
        <div className="col-span-full border-t border-pc-divider pt-3 text-pc-body text-pc-fg-muted">
          {footer}
        </div>
      )}
    </Card>
  );
}
