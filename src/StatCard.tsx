import { useId } from "react";
import type { ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { Card } from "./Card";
import type { CardProps } from "./Card";
import { cx } from "./cx";

export type StatCardTone = "info" | "success" | "warning" | "danger";

type Trend = { trend: ReactNode; tone: StatCardTone } | { trend?: undefined; tone?: undefined };

export type StatCardProps = Omit<CardProps, "children"> &
  Trend & {
    label: ReactNode;
    value: ReactNode;
    footer?: ReactNode;
  };

const tones: Record<StatCardTone, string> = {
  info: "bg-pc-info text-pc-on-info",
  success: "bg-pc-success text-pc-on-success",
  warning: "bg-pc-warning text-pc-on-warning",
  danger: "bg-pc-danger text-pc-on-danger",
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

  return (
    <Card
      {...props}
      role="group"
      aria-labelledby={labelId}
      className={cx("grid content-start gap-3", className)}
    >
      <div id={labelId} className="text-pc-label font-medium text-pc-fg-muted uppercase">
        {label}
      </div>
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-pc-display tabular-nums">{value}</span>
        {tone !== undefined && hasContent(trend) && (
          <span
            className={cx(
              "rounded-full px-2 text-pc-label font-medium tabular-nums shadow-pc-filled forced-colors:border",
              tones[tone],
            )}
          >
            {trend}
          </span>
        )}
      </div>
      {hasContent(footer) && (
        <div className="border-t border-pc-fg/10 pt-3 text-pc-body text-pc-fg-muted">{footer}</div>
      )}
    </Card>
  );
}
