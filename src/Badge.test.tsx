import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Badge } from "./Badge";

it("passes its ref and other props to the span", () => {
  const ref = createRef<HTMLSpanElement>();
  render(
    <Badge ref={ref} id="unread" data-track="unread">
      12
    </Badge>,
  );

  expect(ref.current).toHaveTextContent("12");
  expect(ref.current).toHaveAttribute("id", "unread");
  expect(ref.current).toHaveAttribute("data-track", "unread");
});

it("keeps its pill edge and opts back into the system colours when they are forced", async () => {
  render(<Badge>12</Badge>);
  const css = readFileSync("src/tokens.css", "utf8");
  const { build } = await compile(`${css}\n@tailwind utilities;`);

  expect(screen.getByText("12")).toHaveClass("forced-color-adjust-auto");
  expect(build(screen.getByText("12").className.split(" ")).replace(/\s+/g, " ")).toMatch(
    /@media \(forced-colors: active\) \{ \.forced-colors\\:border \{ border-style: var\(--tw-border-style\); border-width: 1px; \} \}/,
  );
});
