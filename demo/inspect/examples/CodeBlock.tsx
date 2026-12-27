import { CodeBlock } from "pannacotta";

export default function CodeBlockExample() {
  return (
    <CodeBlock
      data-inspect="CodeBlock"
      label="Install"
      copy={{ label: "Copy", copied: "Copied", failed: "Not copied" }}
    >
      npm install react@19 tailwindcss@4
    </CodeBlock>
  );
}
