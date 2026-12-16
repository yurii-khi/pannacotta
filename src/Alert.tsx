import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";
import { IconButton } from "./IconButton";
import type { IconButtonProps } from "./IconButton";
import { Close, firstLine, ToneMark } from "./tone";
import type { DataAttributes, Tone } from "./tone";

export type AlertTone = Tone;

export type AlertProps = ComponentPropsWithRef<"div"> & {
  tone?: AlertTone | undefined;
  band?: boolean | undefined;
  action?: ReactNode;
  dismiss?: (Omit<IconButtonProps, "icon" | "size" | "variant"> & DataAttributes) | undefined;
};

const bands: Record<AlertTone, string> = {
  info: "bg-pc-info/12",
  success: "bg-pc-success/12",
  warning: "bg-pc-warning/20",
  danger: "bg-pc-danger/12",
};

export function Alert({
  tone = "info",
  band = false,
  action,
  dismiss,
  className,
  children,
  ...props
}: AlertProps) {
  const shown = hasContent(children);

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      {...props}
      className={cx(
        "flex items-start gap-2 text-pc-body text-pc-fg",
        band &&
          shown &&
          `rounded-pc-lg px-3 py-2 shadow-pc-raised forced-colors:border ${bands[tone]}`,
        className,
      )}
    >
      {shown && <ToneMark tone={tone} />}
      <div className="min-w-0 flex-1">{children}</div>
      {shown && hasContent(action) && <div className={firstLine}>{action}</div>}
      {shown && dismiss && (
        <div className={firstLine}>
          <IconButton size="sm" {...dismiss} icon={<Close />} />
        </div>
      )}
    </div>
  );
}
