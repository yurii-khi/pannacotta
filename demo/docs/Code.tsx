import { CodeBlock } from "pannacotta";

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

const copy = {
  label: "Copy",
  copied: "Copied",
  failed: "Not copied: select the code instead",
};

export function Code({ name, label = "Code", wrap = false, source }: CodeProps) {
  return (
    <CodeBlock
      label={label}
      aria-label={`${name} code`}
      copy={copy}
      className={wrap ? "break-all whitespace-pre-wrap" : undefined}
    >
      {paint(source)}
    </CodeBlock>
  );
}
