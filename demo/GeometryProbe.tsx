import { useLayoutEffect, useRef, useState } from "react";
import type { ReactElement, RefObject } from "react";

type Segment = { x: number; width: number };
type Geometry = { segments: Segment[]; concentric?: boolean; opticalSpace?: number; px: number };

function meanCurveInset(radius: number, height: number) {
  const rows = 400;
  let total = 0;
  for (let row = 0; row < rows; row++) {
    const fromEdge = Math.min(row + 0.5, rows - row - 0.5) * (height / rows);
    if (fromEdge < radius) total += radius - Math.sqrt(radius ** 2 - (radius - fromEdge) ** 2);
  }
  return total / rows;
}

function measure(button: HTMLElement): Geometry {
  const box = button.getBoundingClientRect();
  const parts = [...button.children] as HTMLElement[];
  const rects = parts.map((part) => part.getBoundingClientRect());
  const first = rects[0] as DOMRect;
  const last = rects.at(-1) as DOMRect;
  const style = getComputedStyle(button);
  const px = parseFloat(style.getPropertyValue("--pc-px"));
  const radius = Math.min(parseFloat(style.borderTopLeftRadius), box.height / 2);
  const centerY = box.top + box.height / 2;

  const segments = [{ x: 0, width: first.left - box.left }];
  if (rects.length > 1)
    segments.push({ x: first.right - box.left, width: (rects[1] as DOMRect).left - first.right });
  segments.push({ x: last.right - box.left, width: box.right - last.right });

  const ends = [
    { part: parts[0], rect: first, capX: box.left + radius, pad: first.left - box.left },
    { part: parts.at(-1), rect: last, capX: box.right - radius, pad: box.right - last.right },
  ];
  const iconEnds = ends.filter((end) => end.part?.dataset.part === "icon");
  const labelEnds = ends.filter((end) => end.part?.dataset.part === "label");

  return {
    px,
    segments,
    concentric: iconEnds.length
      ? iconEnds.every(
          ({ rect, capX }) =>
            Math.abs(rect.left + rect.width / 2 - capX) < 0.5 &&
            Math.abs(rect.top + rect.height / 2 - centerY) < 0.5,
        )
      : undefined,
    opticalSpace: labelEnds.length
      ? Math.min(...labelEnds.map(({ pad }) => pad - meanCurveInset(radius, box.height)))
      : undefined,
  };
}

function Chip({ pass, children }: { pass: boolean; children: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-pc-label shadow-pc-filled ${pass ? "bg-pc-success text-pc-on-success" : "bg-pc-danger text-pc-on-danger"}`}
    >
      {pass ? "✓" : "✗"} {children}
    </span>
  );
}

export function GeometryProbe({
  render,
}: {
  render: (ref: RefObject<HTMLButtonElement | null>) => ReactElement;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [geometry, setGeometry] = useState<Geometry>();

  useLayoutEffect(() => {
    const button = ref.current;
    if (!button) return;
    const update = () => setGeometry(measure(button));
    const observer = new ResizeObserver(update);
    observer.observe(button);
    void document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, []);

  const round = (value: number) => Math.round(value * 10) / 10;

  return (
    <figure className="space-y-2">
      <div className="relative inline-block pb-5">
        {render(ref)}
        {geometry?.segments.map(({ x, width }, index) => (
          <span
            key={index}
            className="absolute bottom-0 h-4 border-x border-b border-pc-info text-center text-[0.625rem] leading-3 text-pc-fg-muted"
            style={{ left: x, width }}
          >
            {round(width)}
          </span>
        ))}
      </div>
      <figcaption className="flex flex-wrap gap-1">
        {geometry?.concentric !== undefined && <Chip pass={geometry.concentric}>Concentric</Chip>}
        {geometry?.opticalSpace !== undefined && (
          <Chip pass={Math.abs(geometry.opticalSpace - geometry.px) < 0.5}>Optical space = px</Chip>
        )}
      </figcaption>
    </figure>
  );
}
