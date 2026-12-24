import { readFileSync } from "node:fs";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { compile } from "tailwindcss";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { losingOverrides } from "../test/overrides";

const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

it("speaks up as an alert for errors and as a status otherwise, and passes its ref and props on", () => {
  const ref = createRef<HTMLDivElement>();
  const { rerender } = render(
    <Alert ref={ref} tone="danger" data-track="price-error" className="mt-2">
      Enter a price above zero.
    </Alert>,
  );
  const alert = screen.getByRole("alert");

  expect(ref.current).toBe(alert);
  expect(alert).toHaveTextContent("Enter a price above zero.");
  expect(alert).toHaveAttribute("data-track", "price-error");
  expect(alert.className.endsWith("mt-2")).toBe(true);

  for (const tone of ["info", "success", "warning"] as const) {
    rerender(
      <Alert ref={ref} tone={tone}>
        Saved.
      </Alert>,
    );
    expect(screen.getByRole("status")).toBe(ref.current);
    expect(screen.queryByRole("alert")).toBeNull();
  }
  rerender(<Alert>Saved.</Alert>);
  expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  expect(screen.getByRole("status").firstElementChild).toHaveClass("bg-pc-info");
});

it("lets the consumer choose the role, or none for a notice already on the page", () => {
  render(
    <>
      <Alert tone="danger" role="status">
        Two fields need attention.
      </Alert>
      <Alert tone="info" role={undefined}>
        Prices include VAT.
      </Alert>
    </>,
  );

  expect(screen.getByRole("status")).toHaveTextContent("Two fields need attention.");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("Prices include VAT.").parentElement).not.toHaveAttribute("role");
});

it("marks its tone with a hidden disc in the tone's fill", () => {
  const { container } = render(
    <>
      <Alert tone="warning">In review.</Alert>
      <Alert tone="danger">Failed.</Alert>
    </>,
  );
  const [warning, danger] = [...container.querySelectorAll('[aria-hidden="true"]')];

  expect(warning).toHaveClass(
    "bg-pc-warning",
    "text-pc-on-warning",
    "rounded-pc-pill",
    "forced-colors:border",
  );
  expect(danger).toHaveClass("bg-pc-danger", "text-pc-on-danger");
  expect(screen.getByRole("alert")).toHaveClass("text-pc-fg");
});

it("draws a band as a tinted, rimmed surface that keeps an edge when colours are forced", async () => {
  render(
    <>
      <Alert tone="warning" band>
        In review.
      </Alert>
      <Alert tone="info">Plain line.</Alert>
    </>,
  );
  const [band, line] = screen.getAllByRole("status");

  expect(band).toHaveClass(
    "bg-pc-warning/20",
    "shadow-pc-raised",
    "pc-alert-band",
    "forced-colors:border",
  );
  expect(line).not.toHaveClass("shadow-pc-raised");
  expect(line?.className).not.toMatch(/\bbg-|pc-alert-band|forced-colors/);
  const css = await rules((band as HTMLElement).className.split(" "));
  expect(css).toMatch(/@media \(forced-colors: active\) \{ \.forced-colors\\:border \{/);
  expect(css).toContain("var(--color-pc-warning) 20%");
});

it("tints each tone's band with its own colour", () => {
  render(
    <>
      {(["info", "success", "warning", "danger"] as const).map((tone) => (
        <Alert key={tone} tone={tone} band role="note">
          {tone}
        </Alert>
      ))}
    </>,
  );
  const [info, success, warning, danger] = screen.getAllByRole("note");

  expect(info).toHaveClass("bg-pc-info/12");
  expect(success).toHaveClass("bg-pc-success/12");
  expect(warning).toHaveClass("bg-pc-warning/20");
  expect(danger).toHaveClass("bg-pc-danger/12");
});

it("holds the consumer's action and a named dismiss button that carries its props", async () => {
  const user = userEvent.setup();
  const onDismiss = vi.fn();
  render(
    <Alert
      band
      action={<Button size="sm">Review</Button>}
      dismiss={{ label: "Hide notice", onClick: onDismiss, "data-track": "notice-hide" }}
    >
      Maintenance on Sunday.
    </Alert>,
  );
  const dismiss = screen.getByRole("button", { name: "Hide notice" });

  expect(screen.getByRole("button", { name: "Review" })).toBeInTheDocument();
  expect(dismiss).toHaveAttribute("data-track", "notice-hide");
  expect(dismiss.querySelector("svg")).not.toBeNull();
  await user.click(dismiss);
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

it("centres its action and dismiss on the first line of the message", async () => {
  render(
    <Alert band action={<Button size="sm">Review</Button>} dismiss={{ label: "Hide notice" }}>
      Maintenance on Sunday.
    </Alert>,
  );
  const slots = [
    screen.getByRole("button", { name: "Review" }).parentElement as HTMLElement,
    screen.getByRole("button", { name: "Hide notice" }).parentElement as HTMLElement,
  ];

  for (const slot of slots) {
    expect(slot).toHaveClass("flex", "h-lh", "shrink-0", "items-center");
  }
  expect(await rules(["h-lh"])).toContain(".h-lh { height: 1lh; }");
});

it("shows no action or dismiss slot unless given one", () => {
  render(<Alert action={false}>Saved.</Alert>);

  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("status").children).toHaveLength(2);
});

it("paints nothing while mounted with no message, then its tone once the text arrives", () => {
  const { rerender } = render(
    <Alert tone="warning" band action={<Button>Review</Button>} dismiss={{ label: "Dismiss" }}>
      {""}
    </Alert>,
  );
  const region = screen.getByRole("status");

  expect(region.children).toHaveLength(1);
  expect(screen.queryByRole("button")).toBeNull();
  expect(region.className).not.toMatch(/\bbg-|shadow|rounded|px-/);
  rerender(
    <Alert tone="warning" band>
      In review.
    </Alert>,
  );
  expect(region.firstElementChild).toHaveClass("bg-pc-warning");
  expect(region).toHaveClass("bg-pc-warning/20", "shadow-pc-raised");
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(
    <>
      <Alert band>Band</Alert>
      <Alert tone="danger">Line</Alert>
    </>,
  );

  expect(await losingOverrides(screen.getByRole("status"))).toEqual([]);
  expect(await losingOverrides(screen.getByRole("alert"))).toEqual([]);
});

it("says its tone to screen readers when given a label for it, before its message", () => {
  render(
    <>
      <Alert tone="danger" toneLabel="Error">
        Upload failed.
      </Alert>
      <Alert toneLabel="Note" />
      <Alert tone="success">Saved.</Alert>
    </>,
  );
  const [empty, plain] = screen.getAllByRole("status");

  expect(screen.getByRole("alert")).toHaveTextContent("ErrorUpload failed.");
  expect(screen.getByText("Error")).toHaveClass("sr-only");
  expect(screen.getByRole("alert")).not.toHaveAttribute("tonelabel");
  expect(empty).toHaveTextContent("");
  expect(plain).toHaveTextContent(/^Saved\.$/);
});

it("holds its tone label, so it adds no scrolling to a pane around it", async () => {
  expect(await rules(["pc-alert", "absolute"])).toMatch(
    /\.pc-alert \{ position: relative;.*\.absolute \{/,
  );
});
