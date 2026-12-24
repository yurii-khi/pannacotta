import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { watchPage } from "./pageReader";
import type { Reading } from "./pageReader";

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 gap-3 md:grid md:gap-0.5 md:border-s md:border-pc-fg/15 md:ps-4 md:first:border-s-0 md:first:ps-0">
      <dt className="w-10 shrink-0 text-pc-fg-muted md:w-auto">{label}</dt>
      <dd className="min-w-0 flex-1 md:text-pc-body">{children}</dd>
    </div>
  );
}

function Key({ children }: { children: string }) {
  return (
    <kbd className="shrink-0 rounded-pc-sm bg-pc-raised px-1.5 font-sans text-pc-label font-medium shadow-pc-raised forced-colors:border">
      {children}
    </kbd>
  );
}

const row = "flex min-w-0 items-baseline gap-2";

export function Readout() {
  const [reading, setReading] = useState<Reading | null>(null);
  const strip = useRef<HTMLElement>(null);

  useEffect(() => (strip.current ? watchPage(strip.current, setReading) : undefined), []);

  const { keys = [], effect, focused, live } = reading ?? {};

  return (
    <section
      ref={strip}
      aria-label="What the page tells assistive technology"
      className="dark bg-pc-surface px-4 py-2 text-pc-label text-pc-fg shadow-pc-pane md:px-6 md:py-2.5 forced-colors:border-t"
    >
      <dl className="grid gap-x-4 gap-y-1 md:grid-cols-[minmax(0,6fr)_minmax(0,8fr)_minmax(0,4fr)]">
        <Line label="Key">
          {keys.length > 0 ? (
            <div className={row}>
              <span className="flex shrink-0 gap-1" dir="ltr">
                {keys.map((key) => (
                  <Key key={key}>{key}</Key>
                ))}
              </span>
              <bdi className="truncate">{effect}</bdi>
            </div>
          ) : (
            "None pressed yet"
          )}
        </Line>
        <Line label="Focus">
          {focused ? (
            <div className={`${row} max-md:flex-wrap max-md:gap-y-0`}>
              <span className="shrink-0 text-pc-info">{focused.role}</span>
              <bdi className="min-w-0 truncate font-medium max-md:max-w-[70%]">
                {focused.name || "no name found"}
              </bdi>
              <bdi className="min-w-0 truncate text-pc-fg-muted md:max-w-[60%] md:shrink-0">
                {focused.states.join(", ")}
              </bdi>
            </div>
          ) : (
            "Nothing on the page"
          )}
        </Line>
        <Line label="Live">
          <bdi className="block truncate">{live || "No live message yet"}</bdi>
        </Line>
      </dl>
    </section>
  );
}
