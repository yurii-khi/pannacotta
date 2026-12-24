import { readFileSync } from "node:fs";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { compile } from "tailwindcss";
import { Avatar } from "./Avatar";
import { losingOverrides } from "../test/overrides";

const theme = readFileSync("node_modules/tailwindcss/theme.css", "utf8");
const tokens = readFileSync("src/tokens.css", "utf8");

async function rules(classes: string[]) {
  const { build } = await compile(`${theme}\n${tokens}\n@tailwind utilities;`);
  return build(classes).replace(/\s+/g, " ");
}

afterEach(() => {
  vi.restoreAllMocks();
});

it("is an image named by its label, passing its ref and props to the root", () => {
  const ref = createRef<HTMLSpanElement>();
  render(
    <Avatar
      ref={ref}
      label="Ada Lovelace"
      initials="AL"
      src="/ada.png"
      data-track="avatar"
      className="size-12"
    />,
  );
  const avatar = screen.getByRole("img", { name: "Ada Lovelace" });
  const photo = avatar.querySelector("img") as HTMLImageElement;

  expect(ref.current).toBe(avatar);
  expect(avatar).not.toHaveAttribute("aria-hidden");
  expect(avatar).toHaveAttribute("data-track", "avatar");
  expect(avatar.className.endsWith("size-12")).toBe(true);
  expect(avatar).toHaveClass("pc-avatar", "overflow-hidden", "forced-colors:border");
  expect(avatar).toHaveClass("forced-color-adjust-auto");
  expect(avatar).toHaveTextContent("AL");
  expect(photo).toHaveAttribute("src", "/ada.png");
  expect(photo).toHaveAttribute("alt", "");
  expect(photo).toHaveClass("absolute", "inset-0", "size-full", "object-cover");
});

it("stays out of the accessibility tree without a label, for an avatar beside its name", () => {
  render(
    <p>
      <Avatar initials="AL" /> Ada Lovelace
      <Avatar initials="CB" label="" />
    </p>,
  );
  const [plain, empty] = [...document.querySelectorAll("p > span")];

  expect(plain).toHaveAttribute("aria-hidden", "true");
  expect(plain).not.toHaveAttribute("role");
  expect(empty).toHaveAttribute("aria-hidden", "true");
  expect(empty).not.toHaveAttribute("aria-label");
  expect(plain?.querySelector("img")).toBeNull();
});

it("falls back to the initials when the image fails, and tries again for a new src", () => {
  const { rerender } = render(<Avatar label="Ada" initials="AL" src="/gone.png" />);
  const avatar = screen.getByRole("img", { name: "Ada" });

  fireEvent.error(avatar.querySelector("img") as HTMLImageElement);
  expect(avatar.querySelector("img")).toBeNull();
  expect(avatar).toHaveTextContent("AL");

  rerender(<Avatar label="Ada" initials="AL" src="/ada.png" />);
  expect(avatar.querySelector("img")).toHaveAttribute("src", "/ada.png");
});

it("drops an image that failed before it mounted, and keeps one that loaded", () => {
  const width = vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(0);
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  const { unmount } = render(<Avatar label="Ada" initials="AL" src="/gone.png" />);

  expect(screen.getByRole("img", { name: "Ada" }).querySelector("img")).toBeNull();
  unmount();

  width.mockReturnValue(64);
  render(<Avatar label="Ada" initials="AL" src="/ada.png" />);
  expect(screen.getByRole("img", { name: "Ada" }).querySelector("img")).not.toBeNull();
});

it("is small with label-sized initials by default, giving way to a consumer's size and text", async () => {
  render(<Avatar initials="AL" />);

  expect(document.querySelector("span")).toHaveClass("pc-avatar");
  expect(await rules(["pc-avatar", "size-6", "text-pc-title"])).toMatch(
    /\.pc-avatar \{ width: 2rem; height: 2rem; border-radius: calc\(infinity ?\* 1px\); font-size: var\(--text-pc-label\);.*\}.*\.size-6 \{.*\.text-pc-title \{/,
  );
});

it("gives way to a consumer's size, spacing, radius and text classes", async () => {
  render(<Avatar label="Ada" initials="AL" />);

  expect(await losingOverrides(screen.getByRole("img"))).toEqual([]);
});
