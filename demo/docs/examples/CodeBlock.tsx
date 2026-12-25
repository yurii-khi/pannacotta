import { CodeBlock } from "pannacotta";

const schedule = `{
  "kiln": "North",
  "steps": [120, 600, 1060]
}`;

export function Example() {
  return (
    <CodeBlock
      label="firing.json"
      copy={{
        label: "Copy",
        copied: "Copied",
        failed: "Not copied",
      }}
    >
      {schedule}
    </CodeBlock>
  );
}
