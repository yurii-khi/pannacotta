import { CodeBlock, Kbd } from "../src";
import { Section } from "./Section";

const example = `import { Badge, Button } from "pannacotta";

export function Inbox({ unread }: { unread: number }) {
  return (
    <Button iconEnd={<Badge tone="info">{unread}</Badge>} href="/inbox">Inbox</Button>
  );
}
`;

const copy = { label: "Copy", copied: "Copied", failed: "Not copied: select the code instead" };

const keys = [
  { caps: ["↑", "↓"], does: "Move by row" },
  { caps: ["Shift", "↓"], does: "Extend the selection" },
  { caps: ["Esc"], does: "Clear the selection" },
];

export function CodeSection() {
  return (
    <Section title="Code and keys">
      <CodeBlock label="Install" className="wrap-anywhere whitespace-pre-wrap" copy={copy}>
        npm install
        https://github.com/yurii-khi/pannacotta/releases/download/v0.1.0/pannacotta-0.1.0.tgz
      </CodeBlock>
      <CodeBlock label="Inbox.tsx" copy={copy}>
        {example}
      </CodeBlock>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {keys.map(({ caps, does }) => (
          <div key={does} className="contents">
            <dt dir="ltr" className="flex gap-1">
              {caps.map((cap) => (
                <Kbd key={cap}>{cap}</Kbd>
              ))}
            </dt>
            <dd className="text-pc-fg-muted">{does}</dd>
          </div>
        ))}
      </dl>
      <p>
        Press <Kbd>F6</Kbd> to move to the next pane, or <Kbd>Shift</Kbd> <Kbd>F6</Kbd> to go back.
      </p>
    </Section>
  );
}
