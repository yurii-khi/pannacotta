import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "pannacotta";

function Lit({ code }: { code: string }) {
  return code.split(/("[^"\n]*")/).map((piece, index) => (
    <span key={index} className={index % 2 ? "text-pc-info" : undefined}>
      {piece}
    </span>
  ));
}

export function CodeBlock({
  title,
  label,
  code,
  children,
}: {
  title: ReactNode;
  label: string;
  code: string;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState<{ code: string; message: string }>();
  const message = copied?.code === code ? copied.message : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied({ code, message: "Copied" });
    } catch {
      setCopied({ code, message: "Copying is blocked here" });
    }
  };

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
      <div className="flex items-center gap-1">
        {title}
        <span role="status" className="ms-auto me-1 text-pc-label text-pc-fg-muted">
          {message}
        </span>
        {children}
        <Button size="sm" aria-label={`Copy: ${label}`} onClick={copy}>
          Copy
        </Button>
      </div>
      <pre
        role="group"
        tabIndex={0}
        aria-label={`Code: ${label}`}
        className="max-h-80 overflow-auto rounded-pc-lg bg-pc-inset p-3 font-mono text-[0.75rem] leading-5 shadow-pc-well focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pc-primary forced-colors:border"
      >
        <code>
          <Lit code={code} />
        </code>
      </pre>
    </div>
  );
}
