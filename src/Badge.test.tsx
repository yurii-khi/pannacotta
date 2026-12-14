import { createRef } from "react";
import { render } from "@testing-library/react";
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
