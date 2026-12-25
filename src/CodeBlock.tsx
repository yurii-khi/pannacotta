import { useEffect, useId, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode, RefObject } from "react";
import { Button } from "./Button.js";
import { cx } from "./cx.js";
import { useScroller } from "./scroller.js";

export type CodeBlockCopy = {
  label: string;
  copied: string;
  failed: string;
};

export type CodeBlockProps = ComponentPropsWithRef<"div"> & {
  label: ReactNode;
  copy?: CodeBlockCopy | undefined;
};

const messageMs = 2500;

function textIn(node: HTMLElement) {
  const selection = getSelection();
  if (!selection) return node.textContent;
  const selected = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  selection.selectAllChildren(node);
  const text = selection.toString() || node.textContent;
  selection.removeAllRanges();
  if (selected) selection.addRange(selected);
  return text;
}

type CopyButtonProps = {
  copy: CodeBlockCopy;
  code: RefObject<HTMLElement | null>;
  nameId: string;
};

function CopyButton({ copy, code, nameId }: CopyButtonProps) {
  const id = useId();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), messageMs);
    return () => clearTimeout(timer);
  }, [message]);

  const write = async () => {
    setMessage("");
    try {
      await navigator.clipboard.writeText(code.current ? textIn(code.current).trimEnd() : "");
      setMessage(copy.copied);
    } catch {
      setMessage(copy.failed);
    }
  };

  return (
    <>
      <span role="status" className="text-end">
        {message}
      </span>
      <Button
        id={id}
        aria-labelledby={`${id} ${nameId}`}
        size="sm"
        variant="ghost"
        onClick={() => void write()}
      >
        {copy.label}
      </Button>
    </>
  );
}

export function CodeBlock({
  label,
  copy,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  className,
  children,
  ...props
}: CodeBlockProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const codeId = `${id}-code`;
  const nameId = labelledBy ?? (ariaLabel ? codeId : labelId);
  const code = useRef<HTMLElement>(null);
  const { scroller, tabIndex } = useScroller();

  return (
    <div
      {...props}
      className={cx(
        "pc-code-block min-w-0 flex-col bg-pc-fg/5 text-pc-fg shadow-pc-well has-[>[data-part=code]:focus-visible]:outline-2 has-[>[data-part=code]:focus-visible]:outline-offset-2 has-[>[data-part=code]:focus-visible]:outline-pc-primary forced-colors:border",
        className,
      )}
    >
      <div className="flex min-h-7 shrink-0 items-center gap-2 ps-3.5 pe-1.5 pt-1.5 text-pc-label whitespace-normal text-pc-fg-muted">
        <div id={labelId} className="min-w-0 flex-1 truncate">
          {label}
        </div>
        {copy && <CopyButton copy={copy} code={code} nameId={nameId} />}
      </div>
      <div
        ref={scroller}
        data-part="code"
        id={codeId}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ?? (ariaLabel ? undefined : labelId)}
        dir="ltr"
        tabIndex={tabIndex}
        className="min-h-0 flex-1 overflow-auto rounded-[inherit] outline-none"
      >
        <pre className="min-w-min px-3.5 pt-1 pb-3.5 font-mono [white-space:inherit]">
          <code ref={code}>{children}</code>
        </pre>
      </div>
    </div>
  );
}
