import { useEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";

export type AvatarProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  initials: string;
  src?: string | undefined;
  label?: string | undefined;
  "aria-label"?: undefined;
  "aria-labelledby"?: undefined;
};

export function Avatar({ initials, src, label, className, ...props }: AvatarProps) {
  const image = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string>();

  useEffect(() => {
    const shown = image.current;
    if (shown?.complete && shown.naturalWidth === 0) setFailed(src);
  }, [src]);

  return (
    <span
      {...props}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cx(
        "relative inline-grid pc-avatar shrink-0 place-items-center overflow-hidden rounded-full bg-pc-inset font-medium text-pc-fg-muted shadow-pc-raised forced-color-adjust-auto select-none forced-colors:border",
        className,
      )}
    >
      {initials}
      {src && failed !== src && (
        <img
          ref={image}
          src={src}
          alt=""
          onError={() => setFailed(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
