import { useEffect, useState } from "react";
import { Button } from "pannacotta";
import { useScroller } from "../../src/scroller";

const accents = /("[^"\n]*"|`[^`]*`)|(<\/?)([A-Z]\w*)/g;

function paint(source: string) {
  const pieces = [];
  let from = 0;
  for (const match of source.matchAll(accents)) {
    const [text, quoted, open, tag] = match;
    pieces.push(source.slice(from, match.index), open);
    pieces.push(
      <span key={match.index} className={quoted ? "text-pc-fg-muted" : "text-pc-primary"}>
        {quoted ?? tag}
      </span>,
    );
    from = match.index + text.length;
  }
  return [...pieces, source.slice(from)];
}

type CodeProps = { name: string; label?: string; wrap?: boolean; source: string };

export function Code({ name, label = "Code", wrap = false, source }: CodeProps) {
  const { scroller, tabIndex } = useScroller();
  const [outcome, setOutcome] = useState("");

  useEffect(() => {
    if (!outcome) return;
    const timer = setTimeout(() => setOutcome(""), 2500);
    return () => clearTimeout(timer);
  }, [outcome]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setOutcome("Copied");
    } catch {
      setOutcome("Not copied: select the code instead");
    }
  };

  return (
    <div dir="ltr" className="min-w-0 rounded-pc-lg bg-pc-surface forced-colors:border">
      <div className="flex items-center gap-3 p-1.5 ps-3.5 text-pc-label text-pc-fg-muted">
        <span className="flex-1">{label}</span>
        <span role="status">{outcome}</span>
        <Button size="sm" variant="ghost" aria-label={`Copy ${name} code`} onClick={copy}>
          Copy
        </Button>
      </div>
      <div
        ref={scroller}
        tabIndex={tabIndex}
        role="group"
        aria-label={`${name} code`}
        className="overflow-x-auto rounded-[inherit] focus-visible:outline-2 focus-visible:outline-pc-primary"
      >
        <pre
          className={`px-3.5 pb-3.5 font-mono text-pc-label tracking-normal ${wrap ? "break-all whitespace-pre-wrap" : "w-max min-w-full"}`}
        >
          <code>{paint(source)}</code>
        </pre>
      </div>
    </div>
  );
}
