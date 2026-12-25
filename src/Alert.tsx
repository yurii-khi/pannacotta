import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts.js";
import { cx } from "./cx.js";
import { IconButton } from "./IconButton.js";
import type { IconButtonProps } from "./IconButton.js";
import { Close, firstLine, ToneMark } from "./tone.js";
import type { DataAttributes, Tone } from "./tone.js";

export type AlertTone = Tone;

export type AlertProps = ComponentPropsWithRef<"div"> & {
  tone?: AlertTone | undefined;
  toneLabel?: string | undefined;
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
  toneLabel,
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
        "pc-alert items-start text-pc-fg",
        band && shown && `pc-alert-band shadow-pc-raised forced-colors:border ${bands[tone]}`,
        className,
      )}
    >
      {shown && <ToneMark tone={tone} label={toneLabel} />}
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
